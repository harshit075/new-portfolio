# SEO, Feeds, and Performance Specification

## Purpose
Ensure strong search engine discoverability, rich social sharing metadata, syndication, and Core Web Vitals performance.

## Requirements

### Requirement: Metadata, Structured Data, and Feeds
The application SHALL provide dynamic page metadata, Open Graph & Twitter/X cards, canonical URLs, `/sitemap.xml`, `/rss.xml`, `/robots.txt`, JSON-LD Article structured data, and JSON-LD Breadcrumb structured data.

#### Scenario: Article structured data and RSS
- **WHEN** search crawlers or feed readers request `/articles/[slug]`, `/sitemap.xml`, or `/rss.xml`
- **THEN** valid JSON-LD, XML sitemap, and RSS 2.0 feeds containing only `published` articles are returned

### Requirement: Core Web Vitals and Minimal Client JS
The application SHALL prioritize Core Web Vitals using semantic HTML, descriptive image alt text, optimized image delivery, appropriate caching/revalidation, server-side rendering/static generation, and minimal client-side JavaScript.

#### Scenario: Server-rendered public pages
- **WHEN** a visitor requests public article listings or detail pages
- **THEN** HTML content is rendered on the server without shipping unnecessary editor or admin JavaScript bundles

