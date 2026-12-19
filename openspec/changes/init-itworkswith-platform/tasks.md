# Implementation Tasks (Phases 1–11)

## Phase 1: Project initialization, dependencies and design system
- [ ] 1.1 Initialize independent Next.js App Router + strict TypeScript + Tailwind CSS project in `./itworkswith`
- [ ] 1.2 Configure shadcn/ui, Radix UI, Lucide icons, Inter, Newsreader, and JetBrains Mono fonts
- [ ] 1.3 Implement light/charcoal theme provider, system preference detection, persistence, and WCAG 2.2 AA focus/contrast tokens

## Phase 2: Public layout, navigation and homepage
- [ ] 2.1 Implement responsive minimal navigation (`Home`, `Articles`, `Security`, `Infrastructure`, `Projects`, `About`, `Search`, `Theme toggle`) and footer
- [ ] 2.2 Build `/` homepage with all 10 sections (hero, tagline, featured article, latest, security, infrastructure, projects, exploring, footer)
- [ ] 2.3 Build `/about`, `/now`, `/uses`, `/projects`

## Phase 3: Article content system and article pages
- [ ] 3.1 Build safe Markdown/MDX rendering pipeline (no arbitrary untrusted MDX execution) with syntax highlighting (Bash, Python, YAML, JSON, HCL, Dockerfile, TS), copy-code button, callouts, tables, and TOC
- [ ] 3.2 Implement `/articles`, `/articles/[slug]`, `/security`, `/infrastructure`, and optional CVE/CVSS/remediation security advisory metadata

## Phase 4: Database schema and content services
- [ ] 4.1 Define normalized Prisma schema (`User`, `Article`, `Category`, `Tag`, `Project`, `Media`, `SiteSettings`, `AdminActivityLog`)
- [ ] 4.2 Create initial migrations and seed 6 initial categories (`Security`, `Infrastructure`, `DevOps & Engineering`, `Thoughts & Opinions`, `Experiments & Projects`, `Everything Else`)

## Phase 5: Authentication and admin dashboard
- [ ] 5.1 Implement Auth.js / secure session authentication, login rate limiting, CSRF protection, and server-side route/API guards
- [ ] 5.2 Build `/admin`, `/admin/categories`, `/admin/tags`, `/admin/media`, `/admin/projects`, `/admin/settings`, and `AdminActivityLog` recording

## Phase 6: Article editor and publishing workflow
- [ ] 6.1 Build `/admin/articles`, `/admin/articles/new`, `/admin/articles/[id]` with Markdown editor, live preview, shortcuts, and draft autosave
- [ ] 6.2 Implement draft/publish/archive/delete workflows ensuring drafts are never exposed publicly

## Phase 7: Search, categories, tags and projects
- [ ] 7.1 Implement `/search` with server-side keyword search, category/tag filtering, pagination, highlighting, and Zod validation
- [ ] 7.2 Implement `/categories` and `/category/[slug]`

## Phase 8: SEO, accessibility, performance, and THE INCIDENT intro
- [ ] 8.1 Implement dynamic metadata, OG/Twitter, JSON-LD (Article & Breadcrumb), `/sitemap.xml`, `/rss.xml`, `/robots.txt`
- [ ] 8.2 Implement 30-second 5-scene "THE INCIDENT" (`CinematicIntro.tsx`, `IntroAudio.tsx`, `IntroScene.tsx`, `IntroControls.tsx`) with Skip, Replay, `localStorage`, and `prefers-reduced-motion` fallback

## Phase 9: Security hardening
- [ ] 9.1 Configure CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, upload MIME/size validation, and `.env.example`

## Phase 10: Unit, integration and E2E testing
- [ ] 10.1 Write Vitest + RTL unit tests (utilities, validation, UI, security, cinematic intro)
- [ ] 10.2 Write Vitest integration tests against isolated test PostgreSQL database
- [ ] 10.3 Write Playwright E2E tests (public flows, admin auth/CRUD, and THE INCIDENT intro flows)

## Phase 11: Docker, CI/CD and documentation
- [ ] 11.1 Create `Dockerfile`, `docker-compose.yml`, NGINX proxy config, and backup/restore scripts
- [ ] 11.2 Create GitHub Actions CI/CD workflow (lint, tsc, unit, integration, build, security scan, Playwright E2E, gated deploy)
- [ ] 11.3 Write comprehensive `README.md` with setup, migrations, Docker, deployment, backup/restore, rollback, and troubleshooting

