# DevSecOps Passport — Detailed Design & Implementation Prompt

> **Reference Assets**: Saved in [`public/passport/reference/`](../public/passport/reference/) (`01-portfolio-hero.jpg` through `08-passport-spread-marathon.jpg`).

---

## 1. Objective & Placement

Build an interactive **DevSecOps Passport (`2026` Edition)** for **Harshit Borana's** portfolio.

- **Top-Corner Trigger (`fixed top-6 left-6 z-50`)**:
  - Place a compact, tactile passport badge in the **top-left corner** of the viewport so it symmetrically balances the existing top-right controls (`AudioManager` at `top-6 right-20` and `ThemeToggle` at `top-6 right-6`) without overlapping the left-center vertical `Navbar` (`md:top-1/2 md:left-8`) or mobile bottom dock.
  - The trigger looks like a miniature passport/credential badge: sharp or slightly rounded-right book silhouette, `border border-border bg-background`, subtle spine accent in `--cyan` (`#09692a` in Light / `#00ffff` in Dark), a small stamped dot indicator, and `PASSPORT // 26` in `Share Tech Mono`.
  - Hovering subtly tilts/opens the mini-cover; clicking opens the full-screen **Interactive 3D Passport Modal** (`Escape` or backdrop/close button dismisses it).

---

## 2. Theme Alignment & Dark-Mode Immunity

Use the portfolio's signature **Hacker House Light Paper** palette exclusively for the Passport section, and **do not apply dark mode** to the passport trigger or booklet so it always reads as a physical cream-paper & forest-leather passport:

- **Cover**: Deep textured forest-leather (`#16291e` -> `#0f1d15`) with `#7ee787` dot-matrix emblem.
- **Inner Pages**: `#f1f1e6` cream paper & `#e5e5d8` secondary paper, `#1c2b21` deep forest ink, `#4c5b51` muted ink, `#09692a` forest-green accent.
- **Portrait**: Uses Harshit's real photo (`/profile.png`) inside a cropped passport-photo frame with corner crop marks.
- **3D Page-Folding Performance**: Left and right leaves hinge from the center spine (`transform-origin: right center` / `left center`) with `perspective(2000px)`, `preserve-3d`, `backface-visibility: hidden`, and GPU-only `transform`/`opacity` animations (lazy-mounted only when open).

---

## 3. Page-by-Page Structure & 3D Book Mechanics

Implement a 4-state book (`cover` -> `spread-1` -> `spread-2` -> `spread-3`) with 3D CSS perspective (`perspective: 1800px`), `transform-style: preserve-3d`, spine shadow, and Framer Motion spring/ease transitions:

### State 0: Closed Cover (`cover`)
- Textured passport cover with spine crease on the left, `HB // DEVOPS` top-left, `2026` top-right.
- Centered uppercase `Antonio` title: **BUILDER PASSPORT**.
- Halftone dot-matrix stylized `"HB"` / infrastructure emblem in the center.
- Bottom embossed holder name: `HARSHIT BORANA`.
- Subtle peeking bookmark tabs & stickers (`HELLO my name is HARSHIT`, `K8S`, `AWS`) extending from the page edges, plus an explicit `"OPEN PASSPORT ->"` action.

### State 1: Spread 1 — `01 YOUR YEAR` & `12 MONTHS, STAMPED`
- **Left Page (`01 YOUR YEAR`)**:
  - Halftone/pixel-grid `HB` avatar frame with corner crop marks.
  - Bold display name `HARSHIT BORANA`.
  - Key annual stats: `DAYS IN PROD`, `PIPELINES SHIPPED`, `HACKATHONS WON`.
  - Authentic 2-line Passport **MRZ (Machine Readable Zone)** in `Share Tech Mono`:
    - `P<DEVOPS<<HARSHIT<BORANA<<<<<<<<<<<<<<<<<<<<<`
    - `HB2026<<AWS<EKS<K8S<TERRAFORM<CICD<<<<<<<<26`
- **Right Page (`12 MONTHS, STAMPED`)**:
  - Bold header: `12 MONTHS, STAMPED` + subtitle summarizing the 2026 DevOps journey.
  - 4×3 grid of 12 circular passport stamps (`JAN` – `DEC`), each stamped or pending, showing real milestones (e.g., `JAN: BFG 2ND`, `FEB: KADEL TRAINEE`, `APR: EKS GITOPS`, `AUG: DEVOPS ENG`, `DEC: PORTFOLIO V2`), with subtle rotation angles for authentic ink-stamp feel.
  - Tilted `"HELLO my name is HARSHIT"` name-tag sticker in the bottom-right corner.

### State 2: Spread 2 — `02 WHAT YOU BUILT` & Fold-Out `"THE WALL"`
- **Left Page (`02 WHAT YOU BUILT`)**:
  - Oversized `Antonio` hero numeral (e.g., `6+` `systems shipped.`) with a concise summary of production CI/CD, GitOps, and Serverless architectures.
  - Quick clickable/highlightable list of core builds (`Jenkins Shared Library`, `Multi-Cluster EKS GitOps`, `AWS Serverless Pipeline`).
- **Right Page (Interactive Fold-Out `"THE WALL"`)**:
  - Starts with a dark textured flap (`THE WALL — Every square is a day of your year. OPEN ME ->`) or toggles open smoothly to reveal the **2026 Contribution & Deployment Heatmap** (`JAN`–`DEC` rows, `LESS ... MORE` legend in theme accent `#09692a` / `#00ffff`, total active build days, and hoverable tooltip/summary).

### State 3: Spread 3 — `03 HOW YOU BUILT IT` & `DEVOPS MARATHON · 2026`
- **Left Page (`03 HOW YOU BUILT IT`)**:
  - Big accent numerals for engineering velocity (e.g., `1,420+` deployments & pipeline runs, `99.9%` uptime SLA / average steps).
  - Dotted marathon track footer (`0 FT` -> `100` -> `200` -> `300 FT DASH` with checkered flag) representing continuous delivery footsteps.
- **Right Page (`DEVOPS MARATHON · 2026` Bib Card)**:
  - Tilted race-bib card with top accent header `DEVOPS BUILD MARATHON · 2026`, oversized step/commit count, and `ZERO-DOWNTIME RELEASES` badge.

---

## 4. Navigation, QA & Testing Requirements

- **Controls**:
  - Left/Right circular navigation buttons flanking the passport (matching the reference layout), page indicator dots/tabs (`COVER`, `01 YEAR`, `02 BUILT`, `03 HOW`), keyboard `ArrowLeft` / `ArrowRight` / `Escape` support, and click-to-open from the cover.
- **Responsiveness**:
  - Desktop: Two-page open spread (`max-w-4xl`) with realistic spine and fold-out wall.
  - Mobile: Single-column / stacked or compact scrollable spread inside the modal so no text or stamps overflow.
- **Unit Testing**:
  - Test passport data integrity (12 months, MRZ formatting, projects/stats).
  - Test page navigation bounds (next/prev clamping, jump-to-page, wall flap toggle).
  - Test component rendering, opening/closing from the top-left corner trigger, and keyboard navigation.

