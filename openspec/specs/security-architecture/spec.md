# Security Architecture Specification

## Purpose
Enforce defense-in-depth authentication, authorization, input validation, upload security, security headers, and audit logging.

## Requirements

### Requirement: Authentication and Session Security
The system SHALL authenticate only trusted administrators (no public registration) using Auth.js or equivalent secure session cookies (`HttpOnly`, `SameSite`, `Secure` in production), secure password hashing, login rate limiting, secure session expiration, and secure logout.

#### Scenario: Brute-force login rate limit
- **WHEN** repeated failed login attempts occur from a client
- **THEN** the login endpoint enforces rate limiting and logs the security event

### Requirement: Server-Side Authorization and Input Validation
Every admin route and state-changing API SHALL enforce server-side authorization, CSRF protection, Zod input validation, Prisma parameterized queries, and safe Markdown rendering without arbitrary untrusted MDX execution.

#### Scenario: Unauthorized API mutation rejected
- **WHEN** a client sends a POST, PATCH, or DELETE request to an admin API without a valid admin session or CSRF token
- **THEN** the server rejects the request with HTTP 401 or 403 and performs no database mutation

### Requirement: Upload Validation and Security Headers
Media uploads SHALL validate file types (MIME/magic bytes) and enforce strict file size limits. All responses SHALL include CSP, HSTS (in production), `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`. Secrets SHALL be loaded only from environment variables, with `.env` excluded from git and `.env.example` containing placeholders only.

#### Scenario: Invalid upload rejected
- **WHEN** an admin uploads a disallowed file type or oversized file
- **THEN** the upload handler rejects the file with a clear validation error before storage

### Requirement: Administrative Audit Logging
All administrative create, update, publish, archive, delete, upload, and settings mutations SHALL be recorded in `AdminActivityLog`.

#### Scenario: Audit trail recorded
- **WHEN** an admin publishes or deletes an article
- **THEN** an immutable `AdminActivityLog` entry records the actor, action, target entity, and timestamp

