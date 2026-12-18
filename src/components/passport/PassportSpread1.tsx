"use client";

import { memo, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check, Copy, ShieldCheck, Code2 } from "lucide-react";
import {
  PASSPORT_HOLDER,
  PASSPORT_YEAR_STATS,
  MONTHLY_STAMPS,
  SECURITY_CLEARANCE_GATES,
  buildPassportYamlManifest,
} from "@/data/passportData";

const FOLD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface PassportSpread1Props {
  direction: 1 | -1;
  onTurnBackward: () => void;
  onTurnForward: () => void;
}

export const PassportSpread1 = memo(function PassportSpread1({
  direction,
  onTurnBackward,
  onTurnForward,
}: PassportSpread1Props) {
  const [selectedStampMonth, setSelectedStampMonth] = useState<string | null>(null);
  const [showYaml, setShowYaml] = useState(false);
  const [copiedYaml, setCopiedYaml] = useState(false);

  const yamlManifest = useMemo(() => buildPassportYamlManifest(), []);

  const activeStamp = useMemo(
    () =>
      MONTHLY_STAMPS.find((s) => s.month === selectedStampMonth) ??
      MONTHLY_STAMPS[MONTHLY_STAMPS.length - 1],
    [selectedStampMonth]
  );

  const handleCopyYaml = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        await navigator.clipboard?.writeText(yamlManifest);
        setCopiedYaml(true);
        setTimeout(() => setCopiedYaml(false), 1800);
      } catch {
        setCopiedYaml(false);
      }
    },
    [yamlManifest]
  );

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
      data-testid="passport-page-1"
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
        title="Click page to close to cover"
        className="p-5 sm:p-7 flex flex-col justify-between gap-4 border-b md:border-b-0 md:border-r border-[#1c2b21]/15 bg-[#f1f1e6] cursor-pointer select-none hover:bg-[#ecece0] transition-colors"
      >
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="px-2 py-0.5 bg-[#1c2b21] text-[#f1f1e6] font-bold">
            01 {"//"} YOUR YEAR
          </span>
          <span className="text-[#4c5b51]">{PASSPORT_HOLDER.org}</span>
        </div>

        {/* Security Clearance Gate Strip */}
        <div
          data-testid="security-clearance-strip"
          className="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 border border-[#09692a]/35 bg-[#e5e5d8] font-mono text-[9px] tracking-wider uppercase"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#09692a] shrink-0" />
          {SECURITY_CLEARANCE_GATES.map((gate) => (
            <span
              key={gate.label}
              className="px-1.5 py-0.5 bg-[#f1f1e6] border border-[#1c2b21]/15 text-[#1c2b21] font-bold"
            >
              {gate.label}: <span className="text-[#09692a]">{gate.status}</span>
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[136px_1fr] gap-4 items-center">
          {/* User Passport Photo Frame */}
          <div className="relative w-32 h-40 mx-auto sm:mx-0 border-2 border-[#09692a] bg-[#e5e5d8] p-1.5 shadow-[4px_4px_0px_#09692a] flex flex-col">
            <div className="relative w-full flex-1 overflow-hidden border border-[#1c2b21]/20 bg-[#1c2b21]/5">
              <Image
                src={PASSPORT_HOLDER.avatarImage}
                alt="Harshit Borana Passport Photo"
                width={144}
                height={176}
                priority
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute top-1 left-1 w-2 h-2 border-t-2 border-l-2 border-[#f1f1e6]" />
              <span className="absolute top-1 right-1 w-2 h-2 border-t-2 border-r-2 border-[#f1f1e6]" />
              <span className="absolute bottom-1 left-1 w-2 h-2 border-b-2 border-l-2 border-[#f1f1e6]" />
              <span className="absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-[#f1f1e6]" />
            </div>
            <div className="pt-1 flex items-center justify-between font-mono text-[8px] tracking-widest text-[#1c2b21] uppercase font-bold">
              <span>{PASSPORT_HOLDER.initials}-2026</span>
              <span className="text-[#09692a]">VERIFIED</span>
            </div>
          </div>

          {/* Annual Stats */}
          <div className="flex flex-col gap-2.5">
            {PASSPORT_YEAR_STATS.map((stat) => (
              <div key={stat.label} className="border-b border-[#1c2b21]/15 pb-1">
                <p className="font-mono text-[9px] tracking-widest text-[#4c5b51] uppercase">
                  {stat.label}
                </p>
                <p className="text-2xl font-black text-[#09692a] leading-tight">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-[#09692a]">
              {PASSPORT_HOLDER.name}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="passport-yaml-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowYaml((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 border border-[#1c2b21]/25 bg-[#e5e5d8] hover:bg-[#1c2b21] hover:text-[#f1f1e6] font-mono text-[9px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Code2 className="w-3 h-3" />
                <span>{showYaml ? "MRZ" : "YAML"}</span>
              </button>
              {showYaml && (
                <button
                  type="button"
                  data-testid="passport-yaml-copy"
                  onClick={handleCopyYaml}
                  aria-label="Copy YAML Manifest"
                  className="inline-flex items-center gap-1 px-2 py-1 border border-[#09692a] bg-[#09692a] text-[#f1f1e6] font-mono text-[9px] uppercase tracking-wider cursor-pointer"
                >
                  {copiedYaml ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedYaml ? "COPIED" : "COPY"}</span>
                </button>
              )}
            </div>
          </div>

          {!showYaml ? (
            <div className="p-2.5 bg-[#e5e5d8] border border-[#1c2b21]/15 font-mono text-[10px] leading-relaxed tracking-wider text-[#1c2b21]/85 overflow-x-auto">
              <div>{PASSPORT_HOLDER.mrzLine1}</div>
              <div>{PASSPORT_HOLDER.mrzLine2}</div>
            </div>
          ) : (
            <pre
              data-testid="passport-yaml-manifest"
              onClick={(e) => e.stopPropagation()}
              className="p-2.5 bg-[#16291e] text-[#7ee787] border border-[#09692a] font-mono text-[9px] leading-snug overflow-x-auto max-h-28"
            >
              {yamlManifest}
            </pre>
          )}
        </div>
      </motion.div>

      {/* Right Folding Leaf */}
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
        title="Click page to turn forward"
        className="p-5 sm:p-7 flex flex-col justify-between gap-4 relative bg-[#f1f1e6] cursor-pointer select-none hover:bg-[#ecece0] transition-colors"
      >
        <div>
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-[#1c2b21] mb-1">
            12 MONTHS, STAMPED
          </h3>
          <p className="font-mono text-xs text-[#4c5b51]">
            Click a stamp to inspect, or click page to turn.
          </p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 my-1">
          {MONTHLY_STAMPS.map((stamp) => {
            const isSelected = activeStamp.month === stamp.month;
            return (
              <button
                key={stamp.month}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedStampMonth(stamp.month);
                }}
                style={{ transform: `rotate(${stamp.rotation}deg)` }}
                className={`aspect-square rounded-full border-2 border-dashed flex flex-col items-center justify-center p-1 transition-transform cursor-pointer ${
                  isSelected
                    ? "border-[#09692a] bg-[#09692a]/15 scale-105"
                    : "border-[#1c2b21]/30 hover:border-[#09692a]"
                }`}
              >
                <span className="font-mono text-[10px] font-bold tracking-widest text-[#1c2b21]">
                  {stamp.month}
                </span>
                <span className="font-mono text-[8px] uppercase text-[#09692a] font-bold leading-tight text-center">
                  {stamp.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3">
          <div className="flex-1 p-2.5 border border-[#1c2b21]/15 bg-[#e5e5d8] font-mono text-[11px] text-[#1c2b21]">
            <span className="text-[#09692a] font-bold uppercase">
              [{activeStamp.month} {"//"} {activeStamp.label}]
            </span>{" "}
            <span>{activeStamp.detail}</span>
          </div>

          <div className="self-end px-3 py-2 bg-[#09692a] text-[#f1f1e6] font-mono text-center shadow-md -rotate-3 border border-[#1c2b21]/15 shrink-0">
            <div className="text-[8px] uppercase tracking-widest opacity-85">
              HELLO my name is
            </div>
            <div className="text-sm font-black tracking-wider">
              {PASSPORT_HOLDER.shortName}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
});

