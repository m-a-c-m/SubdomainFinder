# 🌐 Subdomain Finder — Free Online Tool

**Free subdomain finder.** List the subdomains of any domain from public certificate transparency logs, so you can review them quickly. No sign-up, no ads, no API key.

🌐 **Live demo:** [miguelacm.es/tools/subdomain-finder](https://miguelacm.es/tools/subdomain-finder)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- **🌐 Public records:** Subdomains come from certificate transparency logs (crt.sh, with CertSpotter as fallback), not from guessing names.
- **🧹 Clean results:** Wildcard entries are dropped, duplicates are removed and the list is sorted.
- **📋 Easy review:** The first 100 results are listed; the total count is always shown.
- **🔒 Public domains only:** Loopback, private and link-local addresses are refused, and outgoing requests are pinned to the address that was validated.
- **⚡ Rate limited:** 5 searches per minute per client IP.
- **📦 Embeddable:** Use it as an iframe on any website.
- **📄 Open source:** MIT license, use it freely.

### Limits

- Only names that appear in certificate transparency logs are found. Subdomains that never had a certificate issued are not listed.
- A name in the list may no longer be in use.
- The tool does not brute-force names or probe the subdomains it finds.

---

## 🚀 Quick start

```bash
git clone https://github.com/m-a-c-m/SubdomainFinder.git
cd SubdomainFinder
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), type a domain such as `example.com` and press **Find subdomains**. A pasted URL works too: only the host part is used.

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://miguelacm.es/tools/subdomain-finder
NEXT_PUBLIC_EMBED_URL=https://miguelacm.es/embed/subdomain-finder
```

### API

```
GET /api/subdomains?domain=example.com
```

Returns JSON with `domain`, `subdomains` (up to 100 names), `total` and `ctFailed` when both certificate sources are unreachable. Responses are `400` for an invalid domain and `429` when the rate limit is reached.

---

## 📦 Embed on your website

### Iframe

```html
<iframe
  src="https://miguelacm.es/embed/subdomain-finder"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="Subdomain Finder — miguelacm.es"
  loading="lazy"
></iframe>
```

### Link with attribution

```html
<a href="https://miguelacm.es/tools/subdomain-finder" target="_blank" rel="noopener">
  Subdomain Finder — free tool by MACM
</a>
```

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | React framework + API route |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |
| [Zod](https://zod.dev) | 4 | Input validation |
| [react-icons](https://react-icons.github.io/react-icons/) | 5 | Icons |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built by **[MACM](https://miguelacm.es)**, Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
