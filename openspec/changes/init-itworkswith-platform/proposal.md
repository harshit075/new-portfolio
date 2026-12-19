# Change: Initialize It Works With Platform

## Why
Build an independent, production-ready personal engineering publication (**It Works With**, `https://itworkswith.harshitborana.cloud`, tagline *"Exploring. Securing. Building."*) in `./itworkswith` with no interference with any sibling project.

## What Changes
- Scaffold an independent Next.js (App Router, strict TypeScript, Tailwind CSS, shadcn/ui, Radix UI, Lucide) application in `./itworkswith`.
- Implement all 10 capability specifications under `openspec/specs/`:
  - `design-system`: Off-white/charcoal editorial themes, muted emerald accent, Inter/Newsreader/JetBrains Mono, WCAG 2.2 AA.
  - `public-site`: 14 public routes, 10 homepage sections, 6 categories, syntax-highlighted Markdown/MDX + TOC.
  - `security-articles`: Optional CVE/CVSS/remediation metadata and defensive-only guardrails.
  - `admin-dashboard`: 9 private `/admin` routes with Markdown editor, live preview, and draft autosave.
  - `data-architecture`: Normalized Prisma + PostgreSQL schema (`User`, `Article`, `Category`, `Tag`, `Project`, `Media`, `SiteSettings`, `AdminActivityLog`).
  - `search`: Injection-safe server-side search with category/tag filtering, pagination, and highlighting.
  - `security-architecture`: Secure admin auth, CSRF, rate limiting, upload validation, CSP/HSTS headers, audit logging.
  - `seo-performance`: Dynamic metadata, OG/Twitter, JSON-LD, `/sitemap.xml`, `/rss.xml`, `/robots.txt`.
  - `testing-cicd-infra`: Vitest + RTL unit/integration tests, Playwright E2E, Docker/Compose/NGINX, GitHub Actions, `README.md`.
  - `cinematic-intro`: 30-second 5-scene first-visit experience ("THE INCIDENT") with Skip, Replay, `IntroAudio`, and reduced-motion fallback.

## Impact
- Affected specs: All 10 capabilities in `openspec/specs/`.
- Affected code: Entirely self-contained inside `./itworkswith`.

