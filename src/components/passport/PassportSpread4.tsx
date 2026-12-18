"use client";

import { memo, useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Eraser, Check } from "lucide-react";
import { SketchPadCanvas } from "./SketchPadCanvas";
import { detectLatestSketchKeyword, SketchItemDefinition } from "./sketchLibrary";

const FOLD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const STORAGE_KEY = "devsecops_passport_handwritten_note";

interface PassportSpread4Props {
  direction: 1 | -1;
  onTurnBackward: () => void;
  onTurnForward: () => void;
}

function measureCaretCoordinates(
  textarea: HTMLTextAreaElement,
  selectionStart: number
): { x: number; y: number } {
  const style = window.getComputedStyle(textarea);
  const mirror = document.createElement("div");
  mirror.style.position = "absolute";
  mirror.style.visibility = "hidden";
  mirror.style.whiteSpace = "pre-wrap";
  mirror.style.wordWrap = "break-word";
  mirror.style.font = style.font;
  mirror.style.fontSize = style.fontSize;
  mirror.style.fontFamily = style.fontFamily;
  mirror.style.lineHeight = style.lineHeight;
  mirror.style.letterSpacing = style.letterSpacing;
  mirror.style.padding = style.padding;
  mirror.style.width = `${Math.max(180, textarea.clientWidth)}px`;

  mirror.textContent = textarea.value.slice(0, selectionStart);
  const marker = document.createElement("span");
  marker.textContent = "\u200b";
  mirror.appendChild(marker);
  document.body.appendChild(mirror);

  const x = marker.offsetLeft;
  const y = marker.offsetTop - textarea.scrollTop + 24;
  document.body.removeChild(mirror);

  const maxW = Math.max(40, (textarea.clientWidth || 280) - 16);
  const maxH = Math.max(40, (textarea.clientHeight || 220) - 8);
  return {
    x: Math.min(maxW, Math.max(6, x)),
    y: Math.min(maxH, Math.max(22, y)),
  };
}

function CaretPencilSvg() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[2px_4px_4px_rgba(0,0,0,0.28)]"
      aria-hidden="true"
    >
      {/* Graphite tip anchored at bottom-left (2, 62) */}
      <polygon points="2,62 6,53 11,58" fill="#2b2b30" />
      {/* Sharpened wood cone */}
      <polygon points="6,53 11,58 18,51 13,46" fill="#e6c490" />
      {/* Apsara alternating silver & black hexagonal barrel */}
      <polygon points="13,46 18,51 54,15 49,10" fill="#d9dade" />
      <polygon points="15.5,48.5 18,51 54,15 51.5,12.5" fill="#111114" />
      {/* Dipped black end cap */}
      <polygon points="50,9 55,14 60,9 55,4" fill="#0d0d10" />
    </svg>
  );
}

export const PassportSpread4 = memo(function PassportSpread4({
  direction,
  onTurnBackward,
  onTurnForward,
}: PassportSpread4Props) {
  const [note, setNote] = useState(() => {
    try {
      return typeof window !== "undefined"
        ? window.localStorage.getItem(STORAGE_KEY) ?? ""
        : "";
    } catch {
      return "";
    }
  });
  const [savedToast, setSavedToast] = useState(false);
  const [writingTick, setWritingTick] = useState(0);
  const [isWriting, setIsWriting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [caretPos, setCaretPos] = useState<{ x: number; y: number }>({ x: 10, y: 26 });
  const [autoSketch, setAutoSketch] = useState<SketchItemDefinition | null>(() =>
    detectLatestSketchKeyword(note)
  );
  const [autoSketchTick, setAutoSketchTick] = useState(() =>
    detectLatestSketchKeyword(note) ? 1 : 0
  );
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const writingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (writingTimerRef.current) clearTimeout(writingTimerRef.current);
    };
  }, []);

  const syncCaret = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const pos = measureCaretCoordinates(el, el.selectionStart ?? el.value.length);
    setCaretPos(pos);
  }, []);

  const handleSave = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        window.localStorage.setItem(STORAGE_KEY, note);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 1600);
      } catch {
        // Ignore storage errors
      }
    },
    [note]
  );

  const handleClear = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setNote("");
    setCaretPos({ x: 10, y: 26 });
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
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
      data-testid="passport-page-4"
      style={{ transformStyle: "preserve-3d" }}
      className="relative w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-2xl border-2 border-[#16291e] bg-[#f1f1e6] text-[#1c2b21] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden"
    >
      <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 bg-gradient-to-r from-black/20 via-black/35 to-black/10 z-20 pointer-events-none" />

      {/* Left Folding Leaf: Freehand Sketchpad with Color Options */}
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
        title="Click page margin to turn back"
        className="p-6 sm:p-8 flex flex-col justify-between gap-4 border-b md:border-b-0 md:border-r border-[#1c2b21]/15 bg-[#e5e5d8] cursor-pointer select-none hover:bg-[#deded0] transition-colors"
      >
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="px-2 py-0.5 bg-[#1c2b21] text-[#f1f1e6] font-bold">
            04 {"//"} SKETCHPAD
          </span>
          <span className="text-[#4c5b51]">DRAW ANYTHING</span>
        </div>

        <SketchPadCanvas autoSketch={autoSketch} autoSketchTick={autoSketchTick} />

        <p className="font-handwritten text-sm text-[#1c2b21]/80 leading-snug">
          Pick a color and doodle on the left, or write notes on the right →
        </p>
      </motion.div>

      {/* Right Folding Leaf: Empty Ruled Passport Page with Live On-Page Writing Pencil */}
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
        title="Click outer margin to close passport"
        className="p-6 sm:p-8 flex flex-col justify-between gap-4 bg-[#f1f1e6] cursor-pointer select-none hover:bg-[#ecece0] transition-colors"
      >
        <div className="flex items-center justify-between">
          <span
            data-testid="pencil-writing-indicator"
            className={`font-mono text-[10px] tracking-[0.2em] uppercase ${
              isWriting ? "text-[#09692a] font-bold" : "text-[#4c5b51]"
            }`}
          >
            {isWriting ? "WRITING..." : "ENDORSEMENTS & NOTES"}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="passport-note-clear"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2 py-1 border border-[#1c2b21]/20 bg-[#e5e5d8] hover:bg-[#1c2b21] hover:text-[#f1f1e6] font-mono text-[9px] uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Eraser className="w-3 h-3" />
              <span>CLEAR</span>
            </button>
            <button
              type="button"
              data-testid="passport-note-save"
              onClick={handleSave}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#09692a] text-[#f1f1e6] font-mono text-[9px] font-bold uppercase tracking-wider cursor-pointer"
            >
              <Check className="w-3 h-3" />
              <span>{savedToast ? "STAMPED" : "STAMP"}</span>
            </button>
          </div>
        </div>

        {/* Empty Ruled Writing Area in Excalifont with On-Page Caret Pencil */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative flex-1 min-h-[250px] border border-[#1c2b21]/20 bg-[#f8f7f0] p-4 shadow-inner cursor-text overflow-visible"
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent, transparent 31px, rgba(28, 43, 33, 0.14) 31px, rgba(28, 43, 33, 0.14) 32px)",
            backgroundPositionY: "8px",
          }}
        >
          <textarea
            ref={textareaRef}
            data-testid="passport-note-input"
            value={note}
            onFocus={() => {
              setIsFocused(true);
              syncCaret();
            }}
            onBlur={() => setIsFocused(false)}
            onClick={syncCaret}
            onKeyUp={syncCaret}
            onSelect={syncCaret}
            onChange={(e) => {
              const nextVal = e.target.value;
              setNote(nextVal);
              setWritingTick((n) => n + 1);
              setIsWriting(true);
              if (writingTimerRef.current) clearTimeout(writingTimerRef.current);
              writingTimerRef.current = setTimeout(() => setIsWriting(false), 450);
              const matched = detectLatestSketchKeyword(nextVal);
              if (matched) {
                setAutoSketch(matched);
                setAutoSketchTick((n) => n + 1);
              }
              requestAnimationFrame(syncCaret);
            }}
            placeholder="Write something with the pencil here..."
            aria-label="Write a note on the empty passport page"
            className="w-full h-full min-h-[220px] bg-transparent resize-none outline-none font-handwritten text-xl leading-[32px] text-[#1c2b21] placeholder:text-[#4c5b51]/55"
          />

          {/* Live Writing Pencil Positioned Right at the Typing Point */}
          {(isFocused || isWriting) && (
            <div
              data-testid="passport-caret-pencil"
              style={{
                left: `${caretPos.x + 14}px`,
                top: `${caretPos.y + 12}px`,
                transform: isWriting
                  ? `translate(-2px, -54px) rotate(${writingTick % 2 === 0 ? -8 : 6}deg)`
                  : "translate(-2px, -54px) rotate(0deg)",
                transition: "left 60ms linear, top 60ms linear, transform 75ms ease-out",
              }}
              className="pointer-events-none absolute z-30"
            >
              <CaretPencilSvg />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] text-[#4c5b51] uppercase tracking-widest">
          <span>FONT: EXCALIFONT</span>
          <span>CLICK MARGIN TO CLOSE</span>
        </div>
      </motion.div>
    </div>
  );
});
