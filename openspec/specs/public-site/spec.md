# Public Website & Editorial Content Specification

## Purpose
Define all public routes, homepage sections, navigation, categories, and technical Markdown/article rendering for It Works With.

## Requirements

### Requirement: Public Routes
The application SHALL implement the following public routes: `/`, `/articles`, `/articles/[slug]`, `/categories`, `/category/[slug]`, `/security`, `/infrastructure`, `/projects`, `/about`, `/now`, `/uses`, `/search`, `/rss.xml`, and `/sitemap.xml`.

#### Scenario: Visitor navigates public routes
- **WHEN** a visitor opens any of the 14 public routes
- **THEN** the corresponding page or feed renders with HTTP 200 and no dead links or placeholder actions

### Requirement: Homepage Composition and Navigation
The homepage (`/`) SHALL include: minimal navigation with logo, hero introduction, publication tagline ("Exploring. Securing. Building."), featured article, latest articles, security articles section, infrastructure and DevOps section, selected projects, currently exploring section, and footer with contact and social links. Primary navigation SHALL include Home, Articles, Security, Infrastructure, Projects, About, Search, and Theme toggle.

#### Scenario: Homepage communicates editorial identity
- **WHEN** a visitor lands on `/`
- **THEN** all 10 homepage sections and 8 navigation items are accessible and functional

### Requirement: Categories and Article Fields
The system SHALL seed 6 initial categories (`Security`, `Infrastructure`, `DevOps & Engineering`, `Thoughts & Opinions`, `Experiments & Projects`, `Everything Else`) and support full article fields: title, slug, excerpt, cover image, main content, category, multiple tags, author, publication date, updated date, status (`draft`, `published`, `archived`), featured flag, reading time, SEO title, SEO description, Open Graph image, and canonical URL.

#### Scenario: Published vs draft visibility
- **WHEN** an article is in `draft` or `archived` status
- **THEN** it is excluded from all public listings, feeds, sitemaps, and `/articles/[slug]` routes

### Requirement: Technical Content Rendering
Article detail pages SHALL render safe Markdown/MDX with syntax-highlighted code blocks (supporting Bash, Python, YAML, JSON, HCL, Dockerfile, and TypeScript), copy-code buttons, callouts, images, tables, lists, blockquotes, links, and a generated table of contents.

#### Scenario: Code block copy interaction
- **WHEN** a reader clicks the copy button on a highlighted code block
- **THEN** the code content is copied to the clipboard with accessible confirmation feedback

