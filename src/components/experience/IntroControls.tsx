"use client";

import { SkipForward, Pause, Play } from "lucide-react";
import { INTRO_DURATION_MS, INTRO_SCENES } from "./introTimeline";

interface IntroControlsProps {
  skipButtonRef: React.RefObject<HTMLButtonElement | null>;
  paused: boolean;
  onTogglePause: () => void;
  onSkip: () => void;
  elapsedMs: number;
}

export function IntroControls({
  skipButtonRef,
  paused,
  onTogglePause,
  onSkip,
  elapsedMs,
}: IntroControlsProps) {
  const progressPercent = Math.min(100, Math.max(0, (elapsedMs / INTRO_DURATION_MS) * 100));

  return (
    <>
      <div className="fixed top-5 right-5 z-20 flex flex-wrap items-center gap-2">

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePause();
          }}
          data-testid="intro-pause-btn"
          aria-pressed={paused}
          aria-label={paused ? "Resume intro" : "Pause intro"}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/60 px-3 py-1.5 font-mono text-xs text-neutral-200 hover:bg-white/10 transition-colors cursor-pointer"
        >
          {paused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{paused ? "Resume" : "Pause"}</span>
        </button>

        <button
          ref={skipButtonRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSkip();
          }}
          data-testid="intro-skip-btn"
          aria-label="Skip Intro"
          className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-black/75 px-3.5 py-1.5 font-mono text-xs text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
        >
          <span>Skip Intro</span>
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Progress Timeline with 5 Scene Markers */}
      <div className="fixed bottom-4 left-6 right-6 z-20 space-y-1.5">
        <div className="hidden sm:flex justify-between font-mono text-[10px] uppercase tracking-wider text-neutral-400">
          {INTRO_SCENES.map((s) => (
            <span
              key={s.id}
              className={
                elapsedMs >= s.startMs ? "text-emerald-400 font-semibold" : ""
              }
            >
              0{s.id}. {s.label}
            </span>
          ))}
        </div>
        <div
          role="progressbar"
          aria-label="Cinematic intro progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPercent)}
          className="relative h-1.5 w-full rounded-full bg-white/10 overflow-hidden"
        >
          <div
            className="h-full bg-emerald-500 transition-[width] duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </>
  );
}
