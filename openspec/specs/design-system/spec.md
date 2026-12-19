# Design System & Accessibility Specification

## Purpose
Define the minimalist editorial design system, dual theme architecture, typography, and WCAG 2.2 AA accessibility standards for It Works With.

## Requirements

### Requirement: Editorial Visual Direction and Tokens
The system SHALL provide a clean, minimalist editorial interface using an off-white light theme, a charcoal dark theme, and a muted emerald green accent, paired with Inter (UI), Newsreader (editorial headings), and JetBrains Mono (code).

#### Scenario: System and manual theme persistence
- **WHEN** a visitor loads the site or toggles between light and dark themes
- **THEN** the theme respects `prefers-color-scheme` by default and persists manual theme choices across page reloads

### Requirement: Restrained Minimalist Components
The system SHALL avoid excessive gradients, generic AI dashboard layouts, oversized decorative graphics, excessive rounded cards, and cluttered animations, using subtle borders, restrained shadows, and reusable spacing/typography primitives.

#### Scenario: Responsive editorial layout
- **WHEN** a visitor views any public or admin page on mobile, tablet, or desktop viewports
- **THEN** containers, typography, and navigation adapt cleanly without horizontal overflow

### Requirement: WCAG 2.2 AA Accessibility
The system SHALL target WCAG 2.2 AA compliance using semantic HTML, keyboard-accessible navigation, visible focus states, proper form labels, accessible dialogs, high-contrast color tokens, screen-reader labels, accessible code blocks/tables, and `prefers-reduced-motion` support.

#### Scenario: Keyboard and reduced-motion navigation
- **WHEN** a user navigates using only the keyboard or has `prefers-reduced-motion: reduce` enabled
- **THEN** all interactive controls show visible focus indicators and non-essential motion is suppressed

