"use client";

import { RotateCcw } from "lucide-react";
import { REPLAY_INTRO_EVENT } from "./CinematicIntro";

export function ReplayIntroButton() {
  return (
    <button
      type="button"
      data-testid="replay-intro-btn"
      onClick={() => window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT))}
      className="inline-flex items-center gap-2 rounded-md border border-border bg-elevated px-4 py-2 text-sm font-medium text-foreground hover:bg-surface transition-colors cursor-pointer"
    >
      <RotateCcw className="h-4 w-4 text-accent" aria-hidden="true" />
      <span>Replay Experience (THE INCIDENT)</span>
    </button>
  );
}

