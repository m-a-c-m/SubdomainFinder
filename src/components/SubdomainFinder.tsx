"use client";

import { useState, type FormEvent } from "react";
import { FiAlertCircle, FiGlobe, FiSearch } from "react-icons/fi";

interface SubdomainsResponse {
  domain: string;
  subdomains: string[];
  total: number;
  ctFailed?: boolean;
  error?: string;
}

export default function SubdomainFinder() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SubdomainsResponse | null>(null);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Accept a pasted URL too: keep only the host part.
    const domain = input
      .trim()
      .toLowerCase()
      .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
      .split(/[/?#]/)[0];
    if (!domain) {
      setData(null);
      setError("Enter a domain, for example example.com.");
      return;
    }

    const params = new URLSearchParams({ domain });

    setLoading(true);
    setError("");
    setData(null);
    try {
      // The API queries two certificate log sources in sequence: allow up to 30 s.
      const res = await fetch(`/api/subdomains?${params.toString()}`, { signal: AbortSignal.timeout(30_000) });
      const body = (await res.json()) as SubdomainsResponse;
      if (!res.ok) {
        setError(body.error ?? "The search could not be completed.");
      } else {
        setData(body);
      }
    } catch {
      setError("The search could not be completed. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="domain" className="sr-only">Domain</label>
        <input
          id="domain"
          type="text"
          inputMode="url"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="example.com"
          autoComplete="off"
          spellCheck={false}
          maxLength={2000}
          className="flex-1 rounded-xl border border-border/40 bg-surface px-4 py-3 text-text placeholder:text-text-muted/50 focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiSearch aria-hidden="true" />
          {loading ? "Searching…" : "Find subdomains"}
        </button>
      </form>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {data?.ctFailed && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-200">
          <FiAlertCircle className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>The certificate transparency sources could not be reached. Try again in a few minutes.</span>
        </div>
      )}

      {data && !data.ctFailed && (
        <section aria-label="Subdomain results" className="space-y-4">
          <div className="rounded-xl border border-border/20 bg-white/[0.02] p-4">
            <p className="flex items-center gap-2 text-sm text-text">
              <FiGlobe className="shrink-0 text-primary" aria-hidden="true" />
              {data.total === 0
                ? `No subdomains of ${data.domain} found in public certificate records.`
                : `${data.total} subdomain${data.total === 1 ? "" : "s"} of ${data.domain} found in public certificate records.`}
            </p>
            {data.total > data.subdomains.length && (
              <p className="mt-2 text-xs text-text-muted/70">Showing the first {data.subdomains.length} of {data.total}.</p>
            )}
          </div>

          {data.subdomains.length > 0 && (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {data.subdomains.map((name) => (
                <li key={name} className="break-all rounded-lg border border-border/20 bg-white/[0.02] px-3 py-2 font-mono text-sm text-text">
                  {name}
                </li>
              ))}
            </ul>
          )}

          <p className="text-xs text-text-muted/70">
            Names come from public certificate transparency logs. A name listed here may no longer be in use.
          </p>
        </section>
      )}
    </div>
  );
}
