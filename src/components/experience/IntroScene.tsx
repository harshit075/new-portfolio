"use client";

import { useEffect, useRef } from "react";
import { INTRO_SCENES, IntroQualityTier } from "./introTimeline";

interface IntroSceneProps {
  sceneIndex: number;
  elapsedMs: number;
  paused: boolean;
  tier: IntroQualityTier;
  onTierDowngrade?: (next: IntroQualityTier) => void;
  onEnter: () => void;
}

const SCENE_ACCENTS: Record<
  number,
  { badge: string; border: string; glow: string }
> = {
  1: {
    badge: "text-sky-300/90",
    border: "border-sky-400/20",
    glow: "from-sky-950/30 via-black/40 to-black/80",
  },
  2: {
    badge: "text-amber-300/90",
    border: "border-amber-400/20",
    glow: "from-amber-950/25 via-black/45 to-black/85",
  },
  3: {
    badge: "text-red-400",
    border: "border-red-500/30",
    glow: "from-red-950/35 via-black/50 to-black/90",
  },
  4: {
    badge: "text-emerald-400",
    border: "border-emerald-500/25",
    glow: "from-emerald-950/30 via-black/45 to-black/85",
  },
  5: {
    badge: "text-emerald-400",
    border: "border-white/15",
    glow: "from-black/65 via-black/60 to-black/95",
  },
};

export function IntroScene({
  sceneIndex,
  elapsedMs,
  paused,
  tier,
  onEnter,
}: IntroSceneProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sync background 30s video with master timeline & pause state
  useEffect(() => {
    const video = videoRef.current;
    if (!video || tier === "static") return;
    if (paused) {
      video.pause();
    } else {
      const targetSec = Math.min(29.9, Math.max(0, elapsedMs / 1000));
      if (video.readyState >= 1 && Math.abs(video.currentTime - targetSec) > 0.75) {
        video.currentTime = targetSec;
      }
      void video.play()?.catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, tier]);

  // StrictMode-safe video mount/unmount resource lifecycle
  useEffect(() => {
    const videoEl = videoRef.current;
    if (videoEl && !videoEl.getAttribute("src")) {
      videoEl.setAttribute("src", "/experience/intro-bg.mp4");
      videoEl.load?.();
    }
    return () => {
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute("src");
        videoEl.load?.();
      }
    };
  }, []);

  const scene = INTRO_SCENES[sceneIndex] ?? INTRO_SCENES[0];
  const isStaticFallback = tier === "static";
  const isIdentity = scene.id === 5;
  const accent = SCENE_ACCENTS[scene.id] ?? SCENE_ACCENTS[1];

  return (
    <div className="relative flex-1 w-full h-full flex flex-col items-center justify-center overflow-hidden bg-[#050608]">
      {/* Full-bleed 30s Cinematic Video (24s–54s) or Accessible Static Poster */}
      {!isStaticFallback ? (
        <video
          ref={videoRef}
          src="/experience/intro-bg.mp4"
          poster="/experience/intro-poster.jpg"
          muted
          playsInline
          autoPlay
          preload="auto"
          aria-hidden="true"
          data-testid="intro-video-bg"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-1000 ${
            isIdentity ? "opacity-35" : "opacity-80"
          }`}
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/experience/intro-poster.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
        />
      )}

      {/* Cinematic Vignette & Contrast Scrim */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-b ${accent.glow} pointer-events-none transition-colors duration-700`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(5,6,8,0.82)_100%)] pointer-events-none"
      />

      {/* Accessible Typography, Terminal Telemetry & Brand Reveal */}
      <div
        key={scene.id}
        className="relative z-10 mx-auto max-w-3xl px-6 text-center space-y-6 animate-in fade-in duration-700"
      >
        {isStaticFallback && (
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-neutral-400">
            Accessible Static Mode
          </p>
        )}

        {!isIdentity ? (
          <>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-black/50 backdrop-blur-md px-3.5 py-1">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full bg-current ${accent.badge}`}
              />
              <p
                className={`font-mono text-[11px] uppercase tracking-[0.28em] ${accent.badge}`}
              >
                SCENE 0{scene.id} · {scene.label}
              </p>
            </div>

            <h2
              aria-live="polite"
              className="font-editorial text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight text-white leading-[1.12] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
            >
              {scene.caption}
            </h2>

            {scene.logs && (
              <div
                role="status"
                aria-live="polite"
                className={`mx-auto max-w-lg rounded-lg border ${accent.border} bg-black/75 backdrop-blur-md px-5 py-4 text-left font-mono text-xs sm:text-[13px] space-y-2 shadow-2xl`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[10px] uppercase tracking-widest text-neutral-400">
                  <span>telemetry://node-7f3a</span>
                  <span>sim-only</span>
                </div>
                {scene.logs.map((entry, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span
                      className={
                        entry.level === "ALERT"
                          ? "text-red-400 font-semibold shrink-0"
                          : entry.level === "WARN"
                          ? "text-amber-400 font-semibold shrink-0"
                          : entry.level === "OK"
                          ? "text-emerald-400 font-semibold shrink-0"
                          : "text-sky-400 font-semibold shrink-0"
                      }
                    >
                      [{entry.level}]
                    </span>
                    <span className="text-neutral-100">{entry.text}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="sr-only" aria-live="polite">
              Audio cue: {scene.audioCue}
            </p>
          </>
        ) : (
          <div className="space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-neutral-400">
              Engineering · Security · Infrastructure
            </p>
            <h1 className="font-editorial text-5xl sm:text-7xl font-semibold tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.9)]">
              itworkswith.
            </h1>
            <p className="font-mono text-xs sm:text-sm tracking-[0.26em] uppercase text-emerald-400">
              Exploring. Securing. Building.
            </p>
            <p className="text-sm sm:text-base text-neutral-300 max-w-md mx-auto">
              A personal engineering publication by Harshit Borana.
            </p>
            <div className="pt-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEnter();
                }}
                data-testid="intro-enter-btn"
                className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-7 py-3 text-sm font-medium text-white shadow-lg shadow-emerald-950/50 hover:bg-emerald-500 transition-colors cursor-pointer"
              >
                Enter the Journal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
