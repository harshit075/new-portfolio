# Server-Side Search Specification

## Purpose
Provide fast, injection-safe server-side search across published articles, categories, and tags.

## Requirements

### Requirement: Server-Side Search and Filtering
The `/search` route and search API SHALL perform server-side search across published article titles, descriptions/excerpts, body content, tags, and categories, supporting keyword queries, category filtering, tag filtering, pagination, empty states, loading states, and result highlighting.

#### Scenario: Filtered paginated search
- **WHEN** a visitor searches by keyword with category/tag filters on `/search`
- **THEN** only matching `published` articles are returned with pagination metadata and highlighted snippets

### Requirement: Malformed Query and Injection Prevention
Search inputs SHALL be validated with Zod and executed via parameterized Prisma queries to prevent SQL injection or malformed query crashes.

#### Scenario: Malformed or oversized search query
- **WHEN** a request contains SQL metacharacters or invalid pagination parameters
- **THEN** the server safely sanitizes/validates the input or returns a typed 400 validation error without exposing internals

