# Data Architecture Specification

## Purpose
Define the normalized PostgreSQL + Prisma ORM schema, constraints, and migration strategy for It Works With.

## Requirements

### Requirement: Normalized Prisma Entities
The Prisma schema SHALL define normalized entities for `User`, `Article`, `Category`, `Tag`, `Project`, `Media`, `SiteSettings`, and `AdminActivityLog`, with explicit article-to-category and article-to-tag relationships.

#### Scenario: Relational integrity and cascades
- **WHEN** articles, categories, tags, and admin activity logs are persisted
- **THEN** foreign keys, unique slug constraints, indexes, and created/updated timestamps enforce referential integrity

### Requirement: Slug, Status, and Migration Discipline
All slugged entities (`Article`, `Category`, `Tag`, `Project`) SHALL enforce unique valid slugs, explicit publication status enums, and reproducible Prisma database migrations.

#### Scenario: Duplicate slug rejected
- **WHEN** an admin attempts to create an article or category with an existing slug
- **THEN** validation and database unique constraints reject the duplicate cleanly with a typed error response

