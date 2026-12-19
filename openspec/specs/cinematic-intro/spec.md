# Signature Cinematic First-Visit Experience — THE INCIDENT (3D Edition)

## Purpose
Deliver a memorable 30-second, 5-scene first-visit 3D documentary opening ("THE INCIDENT") that introduces It Works With while preserving accessibility, performance, and visitor control.

## Requirements

### Requirement: Five-Scene 30-Second 3D Storyboard
The intro SHALL present a 30-second simulated sequence driven by a single master timeline across 5 scenes using dynamically imported Three.js procedural geometry and instancing (starfield, Earth + atmosphere + amber-pulsing satellite, data center corridor + padlocks, 7-node connected systems network + AI threat swarm + defensive shield cage, and brand reveal):
- Scene 1 (0–5s): THE SILENCE — `"Somewhere, something is happening..."`
- Scene 2 (5–10s): THE ANOMALY — `"Every system has a weakness."`
- Scene 3 (10–18s): THE BREACH — fictional simulated alerts (`[ALERT] Unusual activity detected`, `[WARN] Access anomaly identified`, `[INFO] Investigation initiated`), `"When security fails, everything changes."`
- Scene 4 (18–25s): THE RESPONSE — `[OK] Threat contained`, `[OK] Systems monitored`, `[OK] Infrastructure secured`, `"Understand. Build. Secure."`
- Scene 5 (25–30s): THE IDENTITY — `"itworkswith."`, `"Exploring. Securing. Building."`, `"A personal engineering publication by Harshit Borana."`, and `"Enter the Journal"` CTA transitioning smoothly to the homepage.

#### Scenario: First-time visitor completes or skips THE INCIDENT
- **WHEN** a first-time visitor lands on the site
- **THEN** THE INCIDENT plays with an immediate keyboard-focused Skip Intro button, Pause/Resume, visible progress timeline with 5 scene markers, and smooth transition to the homepage upon completion or skip

### Requirement: Persistence, Replay, and User-Controlled Audio
The intro SHALL run only on the visitor's first eligible visit, persist completion/skip state in `localStorage` (wrapped in `try/catch`), never replay automatically on route navigation, provide a Replay Experience control in settings and About, and support explicit user-activated `<audio>` playback (`public/audio/intro-soundtrack.mp3` with `public/audio/LICENSE.md`) synced to the master timeline without forcing autoplay, fading out smoothly on exit.

#### Scenario: Returning visitor and replay control
- **WHEN** a visitor who has completed or skipped the intro returns or navigates routes
- **THEN** the intro does not replay automatically, and the visitor can manually trigger it via Replay Experience

### Requirement: Device Tiers, Accessibility, Disposal, and Fallbacks
The intro SHALL dynamically import Three.js only when eligible, select quality tiers (`high`, `medium`, `low`, `static`) based on WebGL, `prefers-reduced-motion`, `Save-Data`, memory, cores, and viewport, pause when `document.hidden`, dispose all Three.js geometries/materials/renderer on exit, manage focus (`Skip Intro` on open, `<main>` on exit), provide `aria-live="polite"` captions and audio cues, and fall back silently to an accessible static view if WebGL or assets fail without blocking homepage indexing.

#### Scenario: Reduced motion, Save-Data, or WebGL unavailable fallback
- **WHEN** `prefers-reduced-motion: reduce`, `Save-Data`, or missing WebGL is detected
- **THEN** the `static` tier renders an accessible captioned fallback and the main homepage remains fully usable and indexable

### Requirement: Cinematic Intro Automated Testing
The intro SHALL be covered by unit tests (first-visit eligibility, completion/skip persistence including blocked `localStorage`, replay, reduced-motion, Save-Data, audio activation/fade-out, device tier selection, master timeline scene boundaries at 5/10/18/25/30s), integration tests (intro-to-homepage transition, persistence, audio controls, fallbacks, resource disposal, no replay on route navigation), and Playwright E2E tests.

#### Scenario: Intro test coverage passes
- **WHEN** unit, integration, and Playwright E2E tests execute
- **THEN** all timeline, tier, fallback, accessibility, and persistence assertions pass
