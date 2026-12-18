"use client";

import { memo, useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Flag, CheckCircle2, Zap } from "lucide-react";
import { MARATHON_STATS, PASSPORT_HOLDER } from "@/data/passportData";

const FOLD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface PassportSpread3Props {
  direction: 1 | -1;
  onTurnBackward: () => void;
  onTurnForward: () => void;
}

type ChaosState = "idle" | "terminating" | "healed";

export const PassportSpread3 = memo(function PassportSpread3({
  direction,
  onTurnBackward,
  onTurnForward,
}: PassportSpread3Props) {
  const [chaosState, setChaosState] = useState<ChaosState>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerChaosDrill = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (timerRef.current) clearTimeout(timerRef.current);
    setChaosState("terminating");
    timerRef.current = setTimeout(() => {
      setChaosState("healed");
    }, 1200);
  }, []);

  const leftLeafVariants = {
    enter: (dir: number) => ({ opacity: 0.25, rotateY: dir > 0 ? 75 : -25 }),
    center: { opacity: 1, rotateY: 0 },
    exit: (dir: number) => ({ opacity: 0.25, rotateY: dir > 0 ? -25 : 75 }),
  };

  const rightLeafVariants = {
    enter: (dir: number) => ({ opacity: 0.25, rotateY: dir > 0 ? 25 : -75 }),
    center: { opacity: 1, rotateY: 0 },
    exit: (dir: number) => ({ opacity: 0.25, rotateY: dir > 0 ? -75 : 25 }),
  };

  return (
    <div
      data-testid="passport-page-3"
      style={{ transformStyle: "preserve-3d" }}
      className="relative w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-2xl border-2 border-[#16291e] bg-[#f1f1e6] text-[#1c2b21] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden"
    >
      <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 bg-gradient-to-r from-black/20 via-black/35 to-black/10 z-20 pointer-events-none" />

      {/* Left Folding Leaf */}
      <motion.div
        custom={direction}
        variants={leftLeafVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.45, ease: FOLD_EASE }}
        style={{
          transformOrigin: "right center",
          backfaceVisibility: "hidden",
          willChange: "transform, opacity",
        }}
        data-testid="passport-left-page"
        onClick={onTurnBackward}
        title="Click page to turn back"
        className="p-6 sm:p-8 flex flex-col justify-between gap-6 border-b md:border-b-0 md:border-r border-[#1c2b21]/15 bg-[#f1f1e6] cursor-pointer select-none hover:bg-[#ecece0] transition-colors"
      >
        <div className="font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="px-2 py-0.5 bg-[#1c2b21] text-[#f1f1e6] font-bold">
            03 {"//"} HOW YOU BUILT IT
          </span>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <div className="text-5xl sm:text-6xl font-black text-[#09692a] leading-none">
              {MARATHON_STATS.deploymentsCount.toLocaleString()}+
            </div>
            <p className="font-mono text-sm text-[#1c2b21]/85 mt-1">
              CI/CD &amp; security pipeline runs.
            </p>
          </div>

          <div>
            <div className="text-5xl sm:text-6xl font-black text-[#09692a] leading-none">
              {MARATHON_STATS.uptimeSla}
            </div>
            <p className="font-mono text-sm text-[#1c2b21]/85 mt-1">
              production uptime across clusters.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-dashed border-[#1c2b21]/25">
          <div className="flex items-center justify-between font-mono text-[11px] mb-2">
            <span className="text-[#4c5b51]">{MARATHON_STATS.trackSubtitle}</span>
            <Flag className="w-4 h-4 text-[#09692a]" />
          </div>
          <div className="w-full h-2 bg-[#e5e5d8] border border-[#1c2b21]/20 overflow-hidden">
            <div className="h-full w-4/5 bg-[#09692a]" />
          </div>
          <div className="flex justify-between font-mono text-[9px] text-[#4c5b51] mt-1">
            <span>0 FT</span>
            <span>100</span>
            <span>200</span>
            <span>300 FT DASH</span>
          </div>
        </div>
      </motion.div>

      {/* Right Folding Leaf: Marathon Bib + Mini Chaos Engineering Drill */}
      <motion.div
        custom={direction}
        variants={rightLeafVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.45, ease: FOLD_EASE }}
        style={{
          transformOrigin: "left center",
          backfaceVisibility: "hidden",
          willChange: "transform, opacity",
        }}
        data-testid="passport-right-page"
        onClick={onTurnForward}
        title="Click page to close passport"
        className="p-6 sm:p-8 flex flex-col items-center justify-center gap-4 bg-[#e5e5d8] cursor-pointer select-none hover:bg-[#deded0] transition-colors"
      >
        <div className="w-full max-w-xs border-2 border-[#1c2b21]/25 bg-[#f1f1e6] shadow-xl rotate-1 overflow-hidden">
          <div className="px-4 py-2.5 bg-[#09692a] text-[#f1f1e6] font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-center">
            DEVSECOPS BUILD MARATHON · {PASSPORT_HOLDER.year}
          </div>
          <div className="p-5 flex flex-col items-center text-center gap-3">
            <div className="text-6xl font-black leading-none tracking-tight text-[#1c2b21]">
              {MARATHON_STATS.agentStepsTotal.toLocaleString()}
            </div>
            <div className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#4c5b51]">
              AUTOMATED STEPS TOTAL
            </div>
            <div className="w-full border-t border-dashed border-[#1c2b21]/25 pt-3 flex items-center justify-center gap-1.5 font-mono text-xs font-bold text-[#09692a]">
              <CheckCircle2 className="w-4 h-4" />
              <span>{MARATHON_STATS.turnsLabel}</span>
            </div>
          </div>
        </div>

        {/* Mini Chaos Engineering Drill */}
        <div className="w-full max-w-xs border border-[#1c2b21]/20 bg-[#f1f1e6] p-3 flex flex-col gap-2 font-mono">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] uppercase tracking-widest text-[#4c5b51]">
              SRE CHAOS DRILL
            </span>
            <button
              type="button"
              data-testid="chaos-drill-btn"
              onClick={triggerChaosDrill}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1c2b21] text-[#f1f1e6] hover:bg-[#09692a] text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Zap className="w-3 h-3" />
              <span>KILL POD</span>
            </button>
          </div>
          <div
            data-testid="chaos-drill-status"
            className={`text-[10px] font-bold ${
              chaosState === "terminating"
                ? "text-[#b45309]"
                : chaosState === "healed"
                ? "text-[#09692a]"
                : "text-[#4c5b51]"
            }`}
          >
            {chaosState === "idle" && "CLUSTER HEALTHY · 3/3 PODS READY"}
            {chaosState === "terminating" && "POD-01 LOST · RESCHEDULING..."}
            {chaosState === "healed" && "POD-01 K8S AUTO-HEALED · 1.2s"}
          </div>
        </div>

        <p className="font-mono text-[10px] text-[#4c5b51] text-center">
          {MARATHON_STATS.trackStatus}
        </p>
      </motion.div>
    </div>
  );
});

