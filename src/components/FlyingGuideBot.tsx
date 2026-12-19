"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function FlyingGuideBot({
  ready = true,
  docked = true,
  onToggleDock,
}: {
  ready?: boolean;
  docked?: boolean;
  onToggleDock?: () => void;
}) {
  const [flipCount, setFlipCount] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === "undefined") return { x: 112, y: 540 };
    return {
      x: window.innerWidth < 768 ? 56 : 112,
      y: window.innerHeight - 108,
    };
  });

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  });

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Follow cursor calmly only when undocked (clicked by user)
  useEffect(() => {
    if (!ready || docked || reducedMotion) return;
    const onMouseMove = (e: MouseEvent) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const offsetX = e.clientX > vw * 0.55 ? -220 : 220;
      const offsetY = e.clientY > vh * 0.55 ? -180 : 180;
      const nextX = Math.min(vw - 85, Math.max(85, e.clientX + offsetX));
      const nextY = Math.min(vh - 200, Math.max(85, e.clientY + offsetY));
      setPos({ x: nextX, y: nextY });
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [ready, docked, reducedMotion]);

  // Flip whenever clicking anywhere on the page
  useEffect(() => {
    if (!ready || reducedMotion) return;
    const onAnyClick = () => setFlipCount((c) => c + 1);
    window.addEventListener("click", onAnyClick, { passive: true });
    return () => window.removeEventListener("click", onAnyClick);
  }, [ready, reducedMotion]);

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => {
    if (typeof window === "undefined") return { w: 1200, h: 800 };
    return { w: window.innerWidth, h: window.innerHeight };
  });

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!ready) return null;

  const targetPos = docked
    ? {
        x: viewport.w < 768 ? 36 : 112,
        y: viewport.w < 768 ? viewport.h - 116 : viewport.h - 108,
      }
    : pos;

  return (
    <motion.div
      initial={false}
      animate={{ left: targetPos.x, top: targetPos.y }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 35, damping: 20, mass: 1 }
      }
      style={{ position: "fixed", transform: "translate(-50%, -50%)" }}
      className="z-[60] pointer-events-none"
    >
      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setFlipCount((c) => c + 1);
          onToggleDock?.();
        }}
        aria-label={docked ? "Click OpsBot to follow cursor" : "Click OpsBot to seat by sidebar"}
        data-testid="flying-guide-bot"
        data-flip-count={flipCount}
        animate={
          reducedMotion
            ? undefined
            : {
                y: [0, -8, 0],
                rotate: flipCount * 360,
              }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 0.55, ease: "easeOut" },
              }
        }
        className="pointer-events-auto group relative flex items-center justify-center w-14 h-14 md:w-20 md:h-20 cursor-pointer focus:outline-none"
        title="OpsBot"
      >
        <span
          aria-hidden="true"
          className="absolute bottom-1 w-10 md:w-14 h-3 md:h-4 rounded-full bg-cyan-400/45 blur-md group-hover:bg-cyan-300/70 transition-colors"
        />

        <svg
          viewBox="0 0 120 110"
          className="w-14 h-14 md:w-20 md:h-20 drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="botDomeGrad" cx="38%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#e58a3c" />
              <stop offset="55%" stopColor="#b85d19" />
              <stop offset="100%" stopColor="#6e3208" />
            </radialGradient>
            <linearGradient id="botBezelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d4894a" />
              <stop offset="100%" stopColor="#854516" />
            </linearGradient>
            <linearGradient id="botScreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f1722" />
              <stop offset="100%" stopColor="#05090e" />
            </linearGradient>
            <filter id="cyanEyeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="redBeaconGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="56" cy="86" rx="38" ry="10" fill="#121417" />
          <rect x="20" y="75" width="72" height="11" rx="5" fill="#181a1f" />
          <ellipse cx="56" cy="89" rx="22" ry="4" fill="#38bdf8" fillOpacity="0.35" />

          <path
            d="M16 74 C16 36, 34 22, 56 22 C78 22, 96 36, 96 74 C96 79, 80 82, 56 82 C32 82, 16 79, 16 74 Z"
            fill="url(#botDomeGrad)"
          />
          <path
            d="M28 42 C36 28, 52 25, 66 28"
            stroke="#f5b06c"
            strokeOpacity="0.28"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />

          <line
            x1="101"
            y1="54"
            x2="101"
            y2="16"
            stroke="#18181b"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="101" cy="14" r="3.4" fill="#ff5a5f" filter="url(#redBeaconGlow)" />
          <rect
            x="94"
            y="50"
            width="14"
            height="28"
            rx="7"
            fill="url(#botDomeGrad)"
            stroke="#5c2805"
            strokeWidth="0.8"
          />

          <rect
            x="23"
            y="42"
            width="52"
            height="33"
            rx="9"
            fill="url(#botBezelGrad)"
            stroke="#5c2805"
            strokeWidth="1"
          />
          <rect x="27" y="46" width="44" height="25" rx="6.5" fill="url(#botScreenGrad)" />

          <rect
            x="36.5"
            y="51.5"
            width="7.5"
            height="14.5"
            rx="3.75"
            fill="#7df9ff"
            filter="url(#cyanEyeGlow)"
          />
          <rect
            x="52.5"
            y="51.5"
            width="7.5"
            height="14.5"
            rx="3.75"
            fill="#7df9ff"
            filter="url(#cyanEyeGlow)"
          />
        </svg>
      </motion.button>
    </motion.div>
  );
}
