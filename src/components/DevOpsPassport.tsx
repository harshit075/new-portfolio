"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, ShieldCheck } from "lucide-react";
import {
  PASSPORT_HOLDER,
  PassportPageIndex,
  generateDeterministicHeatmap,
  getNextPassportPage,
  getPrevPassportPage,
} from "@/data/passportData";
import { PassportSpread1 } from "./passport/PassportSpread1";
import { PassportSpread2 } from "./passport/PassportSpread2";
import { PassportSpread3 } from "./passport/PassportSpread3";
import { PassportSpread4 } from "./passport/PassportSpread4";
import { FilmStripCanvas } from "./passport/FilmStripCanvas";
import { playPageFlipSound } from "@/lib/pageFlipSound";

const DOT_MATRIX_HB = [
  "11001100111100",
  "11001100110011",
  "11111100111100",
  "11001100110011",
  "11001100111100",
];

const FOLD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function HalftoneEmblem() {
  return (
    <div
      className="grid gap-1.5 select-none"
      style={{ gridTemplateColumns: `repeat(${DOT_MATRIX_HB[0].length}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {DOT_MATRIX_HB.flatMap((row, rIdx) =>
        row.split("").map((cell, cIdx) => (
          <span
            key={`${rIdx}-${cIdx}`}
            className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full ${
              cell === "1" ? "bg-[#7ee787] opacity-95" : "bg-[#f1f1e6]/15 opacity-35"
            }`}
          />
        ))
      )}
    </div>
  );
}

export function DevOpsPassport() {
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState<PassportPageIndex>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [wallOpen, setWallOpen] = useState(false);

  const heatmap = useMemo(() => generateDeterministicHeatmap(), []);

  const handleTurnForward = useCallback(() => {
    playPageFlipSound("forward");
    setDirection(1);
    if (page === 4) {
      setPage(0);
    } else {
      setPage(getNextPassportPage(page));
    }
  }, [page]);

  const handleTurnBackward = useCallback(() => {
    if (page === 0) return;
    playPageFlipSound("backward");
    setDirection(-1);
    setPage(getPrevPassportPage(page));
  }, [page]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setPage(0);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "ArrowRight") {
        handleTurnForward();
      } else if (e.key === "ArrowLeft") {
        handleTurnBackward();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose, handleTurnForward, handleTurnBackward]);

  const coverFoldVariants = {
    enter: { opacity: 0, rotateY: -75, scale: 0.96 },
    center: { opacity: 1, rotateY: 0, scale: 1 },
    exit: { opacity: 0, rotateY: -95, scale: 0.96 },
  };

  return (
    <>
      {/* Top-Left Corner DevSecOps Passport Trigger (Immune to Dark Mode) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        data-testid="passport-trigger"
        aria-label="Open DevSecOps Passport"
        className="fixed top-6 left-6 z-50 flex items-center gap-2.5 px-3 py-2 border border-[#1c2b21]/25 bg-[#f1f1e6] text-[#1c2b21] hover:bg-[#1c2b21] hover:text-[#f1f1e6] transition-colors duration-200 cursor-pointer rounded-none shadow-md group font-mono"
      >
        <span className="relative flex items-center justify-center w-5 h-6 border border-[#1c2b21]/30 bg-[#e5e5d8] group-hover:bg-[#09692a] overflow-hidden">
          <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#09692a] group-hover:bg-[#7ee787]" />
          <ShieldCheck className="w-3 h-3 ml-0.5 text-[#09692a] group-hover:text-[#f1f1e6] transition-colors" />
        </span>
        <div className="flex flex-col items-start leading-none">
          <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#09692a] group-hover:text-[#7ee787]">
            DEVSECOPS
          </span>
          <span className="text-[9px] tracking-widest text-[#4c5b51] group-hover:text-[#f1f1e6]/80">
            PASSPORT // 26
          </span>
        </div>
        <span
          className="w-1.5 h-1.5 rounded-full bg-[#09692a] group-hover:bg-[#7ee787] animate-pulse"
          aria-hidden="true"
        />
      </button>

      {/* Lazy-Mounted Interactive 3D DevSecOps Passport Modal (Fixed Light Paper Theme) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Harshit Borana DevSecOps Passport"
          data-testid="passport-modal"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-3 sm:p-6 bg-[#132018]/95 overflow-y-auto text-[#1c2b21]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(241,241,230,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(241,241,230,0.06) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          {/* Minimal Top Bar */}
          <div className="w-full max-w-4xl flex items-center justify-between gap-3 mb-4 font-mono text-xs text-[#f1f1e6]">
            <div className="flex items-center gap-2 px-3 py-1.5 border border-[#f1f1e6]/20 bg-[#0d1711]">
              <span className="w-2 h-2 rounded-full bg-[#7ee787]" />
              <span className="tracking-[0.2em] uppercase font-bold">
                {PASSPORT_HOLDER.passportNo}
              </span>
            </div>

            <span className="hidden sm:inline text-[10px] tracking-[0.2em] uppercase text-[#f1f1e6]/65">
              CLICK LEFT OR RIGHT PAGE TO TURN
            </span>

            <button
              type="button"
              onClick={handleClose}
              data-testid="passport-close"
              aria-label="Close Passport"
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[#f1f1e6]/25 bg-[#0d1711] hover:bg-[#f1f1e6] hover:text-[#1c2b21] transition-colors cursor-pointer uppercase tracking-widest text-[10px]"
            >
              <span>CLOSE</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 3D Perspective Book Stage */}
          <div
            className="w-full flex justify-center"
            style={{ perspective: "2000px", transformStyle: "preserve-3d" }}
          >
            <AnimatePresence mode="wait" custom={direction}>
              {page === 0 && (
                <motion.div
                  key="cover"
                  variants={coverFoldVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.42, ease: FOLD_EASE }}
                  style={{
                    transformOrigin: "left center",
                    backfaceVisibility: "hidden",
                    willChange: "transform, opacity",
                  }}
                  data-testid="passport-page-0"
                  onClick={handleTurnForward}
                  role="button"
                  tabIndex={0}
                  aria-label="Open DevSecOps Passport Cover"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleTurnForward();
                    }
                  }}
                  className="relative w-full max-w-[380px] min-h-[490px] sm:min-h-[520px] rounded-r-2xl rounded-l-md border-2 border-[#2a4a37] bg-gradient-to-br from-[#16291e] via-[#1c3325] to-[#0f1d15] text-[#f1f1e6] shadow-[0_24px_60px_rgba(0,0,0,0.55)] p-7 flex flex-col justify-between cursor-pointer select-none overflow-visible group"
                >
                  <div className="absolute left-3 top-0 bottom-0 w-[2px] bg-black/40 border-r border-white/10" />

                  <div className="hidden sm:block absolute -top-4 left-12 px-3 py-1 bg-[#f1f1e6] text-[#1c2b21] font-mono text-[10px] tracking-widest uppercase border border-[#1c2b21]/20 shadow-md -rotate-2">
                    Greetings from K8s
                  </div>
                  <div className="hidden sm:flex absolute -right-5 bottom-16 px-3 py-1.5 bg-[#09692a] text-[#f1f1e6] font-mono text-[10px] font-bold tracking-widest uppercase shadow-lg rotate-3">
                    HELLO // HARSHIT
                  </div>

                  <div className="flex items-center justify-between pl-3 font-mono text-[10px] tracking-[0.25em] text-[#f1f1e6]/75">
                    <span>HB // SECOPS</span>
                    <span>{PASSPORT_HOLDER.year}</span>
                  </div>

                  <div className="flex flex-col items-center text-center gap-6 pl-2 my-auto">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.35em] text-[#7ee787] uppercase mb-1">
                        CLOUD &amp; SECURITY
                      </p>
                      <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-none text-[#f1f1e6]">
                        DEVSECOPS
                        <br />
                        PASSPORT
                      </h2>
                    </div>

                    <div className="p-4 rounded-xl bg-black/25 border border-white/10">
                      <HalftoneEmblem />
                    </div>

                    <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase px-3.5 py-1.5 border border-[#f1f1e6]/30 bg-white/5 group-hover:bg-[#f1f1e6] group-hover:text-[#1c2b21] transition-colors">
                      OPEN PASSPORT <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="pl-3 text-center font-mono text-[11px] tracking-[0.28em] text-[#f1f1e6]/75 uppercase">
                    {PASSPORT_HOLDER.name}
                  </div>
                </motion.div>
              )}

              {page === 1 && (
                <PassportSpread1
                  key="spread-1"
                  direction={direction}
                  onTurnBackward={handleTurnBackward}
                  onTurnForward={handleTurnForward}
                />
              )}

              {page === 2 && (
                <PassportSpread2
                  key="spread-2"
                  direction={direction}
                  heatmap={heatmap}
                  wallOpen={wallOpen}
                  onToggleWall={setWallOpen}
                  onTurnBackward={handleTurnBackward}
                  onTurnForward={handleTurnForward}
                />
              )}

              {page === 3 && (
                <PassportSpread3
                  key="spread-3"
                  direction={direction}
                  onTurnBackward={handleTurnBackward}
                  onTurnForward={handleTurnForward}
                />
              )}

              {page === 4 && (
                <PassportSpread4
                  key="spread-4"
                  direction={direction}
                  onTurnBackward={handleTurnBackward}
                  onTurnForward={handleTurnForward}
                />
              )}
            </AnimatePresence>
          </div>

          {/* 35mm Film Strip running across the Passport stage */}
          <FilmStripCanvas />
        </div>
      )}
    </>
  );
}
