import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";
import { isBlockedHostname } from "@/lib/ssrfGuard";

export const runtime = "nodejs";

const MAX_REQUESTS = 5;
const WINDOW_MS = 60_000;
const MAX_LISTED = 100;
const SOURCE_TIMEOUT_MS = 8_000;
const USER_AGENT = "SubdomainFinder/1.0";

const checkRateLimit = createRateLimiter(MAX_REQUESTS, WINDOW_MS);

// Hostname labels: letters, digits and inner hyphens, separated by dots.
const DOMAIN_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

const schema = z.object({
  domain: z
    .string()
    .max(253)
    .regex(DOMAIN_PATTERN, "Invalid domain")
    .refine((v) => !isBlockedHostname(v), "Blocked"),
});

interface CrtEntry {
  name_value?: string;
}

interface CertSpotterEntry {
  dns_names?: string[];
}

// Fetches a JSON array from a public source. Returns null on any failure.
async function fetchArray<T>(url: string): Promise<T[] | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    return Array.isArray(data) ? (data as T[]) : null;
  } catch {
    return null;
  }
}

function respond(domain: string, names: string[]) {
  const suffix = `.${domain}`;
  const seen = new Set<string>();
  for (const raw of names) {
    if (typeof raw !== "string") continue;
    const name = raw.trim().toLowerCase();
    if (name && !name.includes("*") && name.endsWith(suffix)) seen.add(name);
  }
  const all = [...seen].sort();
  return NextResponse.json({ domain, subdomains: all.slice(0, MAX_LISTED), total: all.length });
}

export async function GET(req: NextRequest) {
  if (!checkRateLimit(clientIp(req.headers))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = schema.safeParse({ domain: req.nextUrl.searchParams.get("domain") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid domain" }, { status: 400 });
  }
  const domain = parsed.data.domain.toLowerCase();

  // Primary source: crt.sh, with server-side deduplication.
  const crt = await fetchArray<CrtEntry>(
    `https://crt.sh/?q=%25.${encodeURIComponent(domain)}&output=json&deduplicate=Y`
  );
  if (crt) {
    return respond(domain, crt.flatMap((e) => (typeof e?.name_value === "string" ? e.name_value.split("\n") : [])));
  }

  // Fallback: CertSpotter (free tier, no key required).
  const certSpotter = await fetchArray<CertSpotterEntry>(
    `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(domain)}&include_subdomains=true&expand=dns_names`
  );
  if (certSpotter) {
    return respond(domain, certSpotter.flatMap((e) => (Array.isArray(e?.dns_names) ? e.dns_names : [])));
  }

  return NextResponse.json({ domain, subdomains: [], total: 0, ctFailed: true });
}
