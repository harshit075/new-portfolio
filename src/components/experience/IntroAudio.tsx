"use client";

import { useEffect, useRef } from "react";

const SOUNDTRACK_SRC = "/audio/intro-soundtrack.mp3";

interface IntroAudioProps {
  audioRef?: React.RefObject<HTMLAudioElement | null>;
  active: boolean;
  paused: boolean;
  fadingOut: boolean;
  elapsedMs: number;
  onPlaybackBlocked?: () => void;
}

/**
 * User-activated soundtrack player synced to the master timeline.
 * Respects autoplay policies (never plays without explicit user activation),
 * fades out cleanly on skip/completion, and releases resources on unmount.
 */
export function IntroAudio({
  audioRef: externalRef,
  active,
  paused,
  fadingOut,
  elapsedMs,
  onPlaybackBlocked,
}: IntroAudioProps) {
  const internalRef = useRef<HTMLAudioElement | null>(null);
  const audioRef = externalRef ?? internalRef;
  const fadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.getAttribute("src")) {
      audio.setAttribute("src", SOUNDTRACK_SRC);
      audio.load?.();
    }

    if (fadingOut) {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = setInterval(() => {
        if (!audioRef.current) return;
        const nextVol = Math.max(0, audioRef.current.volume - 0.12);
        audioRef.current.volume = nextVol;
        if (nextVol <= 0.01) {
          audioRef.current.pause();
          if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
        }
      }, 35);
      return;
    }

    if (!active || paused) {
      audio.pause();
      return;
    }

    try {
      const seekIfReady = () => {
        if (!audioRef.current) return;
        const dur =
          Number.isFinite(audioRef.current.duration) &&
          audioRef.current.duration > 0
            ? audioRef.current.duration
            : 22.4;
        const targetSec = (elapsedMs / 1000) % dur;
        if (Math.abs(audioRef.current.currentTime - targetSec) > 0.75) {
          audioRef.current.currentTime = targetSec;
        }
      };

      if (audio.readyState >= 1) {
        seekIfReady();
      } else {
        audio.addEventListener("loadedmetadata", seekIfReady, { once: true });
      }
      audio.muted = false;
      audio.volume = 0.75;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          if (
            err &&
            typeof err === "object" &&
            "name" in err &&
            (err as { name?: string }).name === "NotAllowedError"
          ) {
            onPlaybackBlocked?.();
          }
        });
      }
    } catch {
      // Ignore audio errors
    }
    // Intentionally sync on active/paused/fadingOut transitions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, fadingOut]);

  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) audio.pause();
      else if (active && !paused && !fadingOut) {
        void audio.play()?.catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, paused, fadingOut, audioRef]);

  // StrictMode-safe mount/unmount resource lifecycle
  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl && !audioEl.getAttribute("src")) {
      audioEl.setAttribute("src", SOUNDTRACK_SRC);
      audioEl.load?.();
    }
    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      if (audioEl) {
        audioEl.pause();
        audioEl.removeAttribute("src");
        audioEl.load?.();
      }
    };
  }, [audioRef]);

  return (
    <audio
      ref={audioRef}
      src={SOUNDTRACK_SRC}
      preload="auto"
      loop
      muted={!active}
      data-testid="intro-audio-element"
    />
  );
}
