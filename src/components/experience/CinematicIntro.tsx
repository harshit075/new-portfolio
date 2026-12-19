"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { IntroAudio } from "./IntroAudio";
import { IntroScene } from "./IntroScene";
import { IntroControls } from "./IntroControls";
import {
  INTRO_DURATION_MS,
  INTRO_STORAGE_KEY,
  REPLAY_INTRO_EVENT,
  IntroQualityTier,
  detectDeviceTier,
  getSceneForElapsed,
  readIntroSeen,
  writeIntroSeen,
} from "./introTimeline";

export { INTRO_STORAGE_KEY, REPLAY_INTRO_EVENT, getSceneForElapsed };

export function CinematicIntro() {
  const [visible, setVisible] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [paused, setPaused] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [tier, setTier] = useState<IntroQualityTier>("static");
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const enableAudioSynchronously = useCallback(() => {
    setAudioEnabled(true);
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (!audio.getAttribute("src")) {
        audio.setAttribute("src", "/audio/intro-soundtrack.mp3");
        audio.load?.();
      }
      audio.muted = false;
      audio.volume = 0.75;
      void audio.play()?.catch(() => {});
    } catch {
      // Ignore audio errors
    }
  }, []);

  const finishIntro = useCallback(() => {
    setFadingOut(true);
    setAudioEnabled(false);
    writeIntroSeen();
    setTimeout(() => {
      setVisible(false);
      setFadingOut(false);
      const mainEl = document.querySelector("main");
      if (mainEl instanceof HTMLElement) {
        mainEl.setAttribute("tabindex", "-1");
        mainEl.focus({ preventScroll: true });
      }
    }, 280);
  }, []);

  useEffect(() => {
    const startIfEligible = () => {
      const detected = detectDeviceTier();
      setTier(detected);
      if (!readIntroSeen()) {
        setVisible(true);
        if (detected === "static") {
          setElapsedMs(INTRO_DURATION_MS);
        }
      }
    };

    // Defer after initial homepage paint so LCP is never blocked
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    if (typeof w.requestIdleCallback === "function") {
      idleId = w.requestIdleCallback(startIfEligible, { timeout: 300 });
    } else {
      timerId = setTimeout(startIfEligible, 40);
    }

    const onReplay = () => {
      const detected = detectDeviceTier();
      setTier(detected);
      setFadingOut(false);
      setPaused(false);
      setAudioEnabled(true); // Replay is triggered by a direct user click gesture
      setElapsedMs(detected === "static" ? INTRO_DURATION_MS : 0);
      setVisible(true);
    };
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);

    return () => {
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timerId !== undefined) clearTimeout(timerId);
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
    };
  }, []);

  // Move focus to Skip Intro button when overlay opens
  useEffect(() => {
    if (visible) {
      skipBtnRef.current?.focus({ preventScroll: true });
    }
  }, [visible]);

  // Master timeline clock
  useEffect(() => {
    if (!visible || paused || tier === "static") return;
    const interval = setInterval(() => {
      if (document.hidden) return;
      setElapsedMs((prev) => {
        const next = prev + 100;
        return next >= INTRO_DURATION_MS ? INTRO_DURATION_MS : next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [visible, paused, tier]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishIntro();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, finishIntro]);

  if (!visible) return null;

  const sceneIndex = getSceneForElapsed(elapsedMs);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="THE INCIDENT — Opening Experience"
      data-testid="cinematic-intro"
      onClick={() => {
        if (!audioEnabled) enableAudioSynchronously();
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050608] text-neutral-100 transition-opacity duration-300 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <IntroAudio
        audioRef={audioRef}
        active={audioEnabled}
        paused={paused}
        fadingOut={fadingOut}
        elapsedMs={elapsedMs}
        onPlaybackBlocked={() => setAudioEnabled(false)}
      />
      <IntroControls
        skipButtonRef={skipBtnRef}
        paused={paused}
        onTogglePause={() => setPaused((p) => !p)}
        onSkip={finishIntro}
        elapsedMs={elapsedMs}
      />
      <IntroScene
        sceneIndex={sceneIndex}
        elapsedMs={elapsedMs}
        paused={paused}
        tier={tier}
        onTierDowngrade={setTier}
        onEnter={finishIntro}
      />
    </div>
  );
}
