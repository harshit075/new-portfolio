import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import {
  CinematicIntro,
  INTRO_STORAGE_KEY,
  REPLAY_INTRO_EVENT,
} from "../CinematicIntro";

describe("CinematicIntro (THE INCIDENT 3D Edition)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows intro on first visit, focuses Skip Intro, toggles sound/pause, skips with Escape, and replays", () => {
    render(
      <>
        <CinematicIntro />
        <main>Homepage Content</main>
      </>
    );

    act(() => {
      vi.advanceTimersByTime(350);
    });

    const dialog = screen.getByTestId("cinematic-intro");
    expect(dialog).toBeInTheDocument();

    const skipBtn = screen.getByTestId("intro-skip-btn");
    expect(document.activeElement).toBe(skipBtn);

    // Audio element is mounted with soundtrack
    expect(screen.getByTestId("intro-audio-element")).toHaveAttribute(
      "src",
      "/audio/intro-soundtrack.mp3"
    );

    // Pause toggle
    const pauseBtn = screen.getByTestId("intro-pause-btn");
    fireEvent.click(pauseBtn);
    expect(pauseBtn).toHaveAttribute("aria-pressed", "true");

    // Escape key skips and persists state
    fireEvent.keyDown(window, { key: "Escape" });
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.queryByTestId("cinematic-intro")).not.toBeInTheDocument();
    expect(window.localStorage.getItem(INTRO_STORAGE_KEY)).toBe("true");

    // Replay restores intro
    act(() => {
      window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT));
    });
    expect(screen.getByTestId("cinematic-intro")).toBeInTheDocument();
  });

  it("renders accessible static fallback immediately when prefers-reduced-motion is enabled", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    render(<CinematicIntro />);
    act(() => {
      vi.advanceTimersByTime(350);
    });

    expect(screen.getByText(/Accessible Static Mode/i)).toBeInTheDocument();
    expect(screen.getByTestId("intro-enter-btn")).toBeInTheDocument();
  });
});
