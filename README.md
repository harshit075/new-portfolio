# It Works With

> **Exploring. Securing. Building.**  
> Production domain: `https://itworkswith.harshitborana.cloud`

An independent personal engineering publication by **Harshit Borana**, focused on cybersecurity, cloud infrastructure, DevOps engineering, and systems experiments.

## Tech Stack
- **Framework**: Next.js (App Router), React, TypeScript (`strict: true`)
- **UI & Styling**: Tailwind CSS v4, Radix UI, Lucide Icons (`Inter`, `Newsreader`, `JetBrains Mono`)
- **Database**: PostgreSQL 16 + Prisma ORM
- **Content Pipeline**: Safe `unified` / `remark` / `rehype` Markdown rendering with `rehype-sanitize` & `rehype-highlight`
- **Security**: Signed `HttpOnly`/`SameSite=Lax` JWT session cookies (`jose`), `bcryptjs`, Zod validation, login rate limiting, CSRF origin checks, CSP/HSTS headers, `AdminActivityLog`
- **Testing**: Vitest + React Testing Library (unit & integration), Playwright (E2E)
- **Infra & CI/CD**: Docker, Docker Compose, NGINX, GitHub Actions

## Prerequisites
- Node.js 20+
- PostgreSQL 16 (or Docker / Docker Compose)

## Local Setup
1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Generate Prisma client, push/migrate schema, and seed initial categories/articles:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Testing Commands
- **Unit & Integration Tests**: `npm test`
- **Typecheck**: `npm run typecheck`
- **Lint**: `npm run lint`
- **Playwright E2E** (after `npm run build`): `npx playwright test`

## Docker Deployment
Architecture: `Internet -> DNS/Cloudflare -> HTTPS -> NGINX -> Next.js Docker (127.0.0.1:3000) -> PostgreSQL (internal network)`
```bash
docker compose up -d --build
```
PostgreSQL is bound strictly to the internal Docker bridge network and never exposed publicly.

## Backup, Restore & Rollback
- **Backup**: `docker compose exec postgres pg_dump -U postgres itworkswith > backup_$(date +%F).sql`
- **Restore**: `cat backup_YYYY-MM-DD.sql | docker compose exec -T postgres psql -U postgres itworkswith`
- **Rollback**: `git checkout <previous-tag> && docker compose up -d --build`

