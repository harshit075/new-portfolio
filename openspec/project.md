# Project Context: It Works With

## Purpose
**It Works With** (`https://itworkswith.harshitborana.cloud`) is a premium, independent personal engineering publication and knowledge platform by Harshit Borana.
- **Brand Tagline**: "Exploring. Securing. Building."
- **Supporting Description**: "A personal space for engineering thoughts, security research, infrastructure experiments and things worth sharing."
- **Editorial Focus**: Cybersecurity knowledge & research, cloud infrastructure tutorials (AWS, GCP), DevOps engineering articles, Linux/networking/automation guides, architecture & deployment docs, engineering projects, opinions, and discoveries.

## Tech Stack
- **Framework**: Next.js (App Router) + React + TypeScript (`strict: true`)
- **Styling & UI**: Tailwind CSS, shadcn/ui, Radix UI, Lucide icons
- **Fonts**: Inter (UI), Newsreader (editorial headings), JetBrains Mono (code)
- **Database & ORM**: PostgreSQL + Prisma ORM
- **Content Pipeline**: Safe Markdown/MDX pipeline (no arbitrary untrusted MDX execution)
- **Auth & Validation**: Auth.js (or equivalent secure session auth) + Zod
- **Testing**: Vitest + React Testing Library (unit & integration), Playwright (E2E)
- **Infrastructure & CI/CD**: Docker, Docker Compose, NGINX reverse proxy, GitHub Actions

## Project Conventions

### Code Style
- Strict TypeScript, ESLint, consistent formatting, separation of concerns.
- Reusable components, server-side validation, centralized error handling, typed API responses, meaningful logging.
- No unnecessary abstractions, no placeholder buttons, no dead routes, no fake functionality. All visible UI controls must work.

### Architecture Patterns
- Independent Next.js application under `./itworkswith` — never modify, reuse, or interfere with any external project.
- Server-first rendering with static/ISR/SSR where appropriate; minimize client-side JS.
- Normalized Prisma schema (`User`, `Article`, `Category`, `Tag`, `Project`, `Media`, `SiteSettings`, `AdminActivityLog`).
- Server-level protection on all `/admin` routes and mutation APIs; never expose drafts publicly.

### Testing Strategy
- **Unit (Vitest + RTL)**: Slug generation, reading time, metadata validation, search/category/tag filtering, date formatting, SEO metadata, status handling, UI components, forms, security utilities, and intro state/controls.
- **Integration (Vitest + isolated test DB)**: DB connection, article CRUD, draft/publish workflow, auth/authz, category/tag relations, search, upload validation, audit logs, API errors, intro transitions.
- **E2E (Playwright)**: Public navigation, article detail, filtering, search, theme toggle, admin auth, article creation/draft/publish, unauthorized access, session expiry/logout, and "THE INCIDENT" cinematic intro flows.

### Git Workflow
- OpenSpec spec-driven development (`openspec/specs/` + `openspec/changes/`).
- CI/CD quality gates on PRs and pushes: lint, typecheck, unit tests, integration tests, production build, dependency security scan, and Playwright E2E before production deploy.

## Domain Context
- **Primary Subject**: Defensive cybersecurity, authorized lab testing, cloud infrastructure, and DevSecOps engineering.
- **Responsible Disclosure**: Security articles support structured CVE/CVSS/remediation metadata without inventing CVEs or distributing exploits.
- **Signature Opening**: 30-second first-visit cinematic experience ("THE INCIDENT") inspired by atmospheric space/cybersecurity documentaries without copyrighted audio.

## Important Constraints
- Target WCAG 2.2 AA accessibility (`prefers-reduced-motion`, keyboard nav, contrast, semantic HTML).
- Never commit `.env` files; provide `.env.example` with placeholders only.
- PostgreSQL must never be exposed publicly in production (`Internet -> DNS/Cloudflare -> HTTPS -> NGINX -> Next.js Docker -> PostgreSQL`).
- Never claim a test passed unless executed; keep the application buildable after each phase.

## External Dependencies
- PostgreSQL database
- Optional external media/storage or SMTP/OAuth credentials (with working local development alternatives)
