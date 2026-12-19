# Private Admin Dashboard Specification

## Purpose
Provide an authenticated, private editorial workspace for managing articles, categories, tags, media, projects, and site settings.

## Requirements

### Requirement: Admin Routes
The application SHALL provide private admin routes at `/admin`, `/admin/articles`, `/admin/articles/new`, `/admin/articles/[id]`, `/admin/categories`, `/admin/tags`, `/admin/media`, `/admin/projects`, and `/admin/settings`.

#### Scenario: Unauthenticated admin access blocked
- **WHEN** an unauthenticated user requests any `/admin` page or admin API endpoint
- **THEN** access is denied at the server level with redirect to login or HTTP 401/403

### Requirement: Editorial Writing and Lifecycle Workflow
The admin article editor SHALL provide Markdown editing with live preview supporting headings, bold/italic, links, images, lists, code blocks, tables, blockquotes, callouts, and Markdown shortcuts, along with safe draft autosave (showing saving and error indicators), publishing, archiving, deletion with confirmation, SEO metadata editing, and featured article management.

#### Scenario: Draft autosave and publish transition
- **WHEN** an admin edits an article draft and clicks Publish
- **THEN** autosave persists draft changes without exposing them publicly until published, and publishing makes the article live on public routes

### Requirement: Taxonomy, Media, Projects, and Settings Management
The admin dashboard SHALL allow managing categories, tags, uploaded media assets, selected engineering projects, and publication `SiteSettings`.

#### Scenario: Managing categories and tags
- **WHEN** an admin creates, updates, or deletes a category or tag
- **THEN** changes are validated with Zod, persisted in PostgreSQL, and recorded in `AdminActivityLog`

