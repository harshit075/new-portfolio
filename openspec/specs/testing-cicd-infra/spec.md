# Testing, Infrastructure, CI/CD, and Documentation Specification

## Purpose
Define mandatory unit, integration, and E2E testing, Docker/NGINX/PostgreSQL deployment, GitHub Actions CI/CD, and project documentation.

## Requirements

### Requirement: Three-Tier Automated Test Suite
The project SHALL include:
1. Vitest + React Testing Library unit tests (slugs, reading time, metadata validation, search/category/tag filters, dates, SEO metadata, statuses, UI components, forms, security utilities).
2. Vitest integration tests against an isolated test PostgreSQL database (DB connection, article CRUD, drafts, publishing, auth/authz, relationships, search, upload validation, audit logs, error handling).
3. Playwright E2E tests covering homepage, navigation, article listing/detail, filtering, search, theme switching, admin auth, article creation/draft/publish, unauthorized access, and session expiry/logout.

#### Scenario: Reproducible test execution
- **WHEN** the test suites run in CI or locally against an isolated test database
- **THEN** all unit, integration, and E2E tests pass deterministically without touching production data

### Requirement: Docker, Reverse Proxy, and CI/CD Pipeline
The repository SHALL include `Dockerfile`, `docker-compose.yml` (with persistent PostgreSQL volume, health checks, and non-public PostgreSQL networking for `Internet -> DNS/Cloudflare -> HTTPS -> NGINX -> Next.js Docker -> PostgreSQL`), staging/production configs, and a GitHub Actions pipeline running lint, TypeScript check, unit tests, integration tests, production build, dependency security scan, Playwright E2E job, and gated production deployment.

#### Scenario: CI quality gate before deployment
- **WHEN** a pull request or push to `main` occurs
- **THEN** lint, typecheck, unit tests, integration tests, build, security scan, and E2E tests must all pass before production deployment

### Requirement: Comprehensive Documentation
The repository SHALL include a detailed `README.md` covering overview, stack, prerequisites, local setup, env vars, DB setup/migrations, dev/test commands, Docker, deployment, backup/restore, rollback instructions, troubleshooting, folder structure, and architectural decisions.

#### Scenario: Developer onboarding from README
- **WHEN** an engineer follows `README.md` from a clean clone
- **THEN** all local setup, database migration, test, and Docker commands are accurately documented

