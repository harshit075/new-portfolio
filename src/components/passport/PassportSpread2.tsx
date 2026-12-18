"use client";

import { memo, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  BUILT_SYSTEMS,
  PIPELINE_NODES,
  SLO_RECEIPTS,
  HeatmapMonthRow,
  PipelineNodeItem,
} from "@/data/passportData";
import { playPageFlipSound } from "@/lib/pageFlipSound";

const FOLD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface PassportSpread2Props {
  direction: 1 | -1;
  heatmap: HeatmapMonthRow[];
  wallOpen: boolean;
  onToggleWall: (open: boolean) => void;
  onTurnBackward: () => void;
  onTurnForward: () => void;
}

function getHeatCellClass(level: number) {
  switch (level) {
    case 0:
      return "bg-[#1c2b21]/10";
    case 1:
      return "bg-[#09692a]/30";
    case 2:
      return "bg-[#09692a]/55";
    case 3:
      return "bg-[#09692a]/80";
    case 4:
    default:
      return "bg-[#09692a]";
  }
}

export const PassportSpread2 = memo(function PassportSpread2({
  direction,
  heatmap,
  wallOpen,
  onToggleWall,
  onTurnBackward,
  onTurnForward,
}: PassportSpread2Props) {
  const [activeNodeId, setActiveNodeId] = useState<PipelineNodeItem["id"]>("commit");

  const activeNode = useMemo(
    () => PIPELINE_NODES.find((n) => n.id === activeNodeId) ?? PIPELINE_NODES[0],
    [activeNodeId]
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
      data-testid="passport-page-2"
      style={{ transformStyle: "preserve-3d" }}
      className="relative w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-2xl border-2 border-[#16291e] bg-[#f1f1e6] text-[#1c2b21] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden"
    >
      <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 bg-gradient-to-r from-black/20 via-black/35 to-black/10 z-20 pointer-events-none" />

      {/* Left Folding Leaf: 02 WHAT YOU BUILT + Pipeline Blueprint + SLO Receipts */}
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
        className="p-5 sm:p-7 flex flex-col justify-between gap-4 bg-[#e5e5d8] border-b md:border-b-0 md:border-r border-[#1c2b21]/15 cursor-pointer select-none hover:bg-[#deded0] transition-colors"
      >
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="px-2 py-0.5 bg-[#1c2b21] text-[#f1f1e6] font-bold">
            02 {"//"} WHAT YOU BUILT
          </span>
          <span className="text-[#09692a] font-bold">6+ SYSTEMS</span>
        </div>

        {/* Clickable 4-Node DevSecOps Pipeline Blueprint */}
        <div data-testid="pipeline-blueprint" className="flex flex-col gap-2">
          <div className="font-mono text-[9px] uppercase tracking-widest text-[#4c5b51]">
            DEVSECOPS PIPELINE BLUEPRINT (CLICK NODE)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {PIPELINE_NODES.map((node) => {
              const isSelected = node.id === activeNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  data-testid={`pipeline-node-${node.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveNodeId(node.id);
                  }}
                  className={`p-2 border text-left transition-colors cursor-pointer font-mono ${
                    isSelected
                      ? "bg-[#09692a] text-[#f1f1e6] border-[#09692a]"
                      : "bg-[#f1f1e6] text-[#1c2b21] border-[#1c2b21]/20 hover:border-[#09692a]"
                  }`}
                >
                  <div className="text-[8px] opacity-75">{node.step}</div>
                  <div className="text-[9px] font-bold leading-tight truncate">
                    {node.label}
                  </div>
                </button>
              );
            })}
          </div>
          <div
            data-testid="pipeline-node-detail"
            className="p-2 border border-[#1c2b21]/15 bg-[#f1f1e6] font-mono text-[10px] text-[#1c2b21]"
          >
            <span className="font-bold text-[#09692a] uppercase">
              [{activeNode.tool}]
            </span>{" "}
            {activeNode.detail}
          </div>
        </div>

        {/* Built Systems List */}
        <div className="flex flex-col gap-2">
          {BUILT_SYSTEMS.map((sys) => (
            <div
              key={sys.id}
              className="p-2.5 border border-[#1c2b21]/15 bg-[#f1f1e6] flex items-start justify-between gap-2"
            >
              <div>
                <div className="font-mono text-[11px] font-bold uppercase text-[#1c2b21]">
                  {sys.name}
                </div>
                <div className="font-mono text-[9px] text-[#4c5b51]">{sys.stack}</div>
              </div>
              <span className="font-mono text-[9px] text-[#09692a] font-bold whitespace-nowrap">
                {sys.metric}
              </span>
            </div>
          ))}
        </div>

        {/* FinOps & SLO Clearance Receipts */}
        <div
          data-testid="slo-receipts"
          className="grid grid-cols-3 gap-1.5 pt-2 border-t border-dashed border-[#1c2b21]/25 font-mono"
        >
          {SLO_RECEIPTS.map((receipt) => (
            <div
              key={receipt.label}
              className="px-2 py-1.5 bg-[#f1f1e6] border border-[#1c2b21]/15 text-center"
            >
              <div className="text-[8px] text-[#4c5b51] uppercase">{receipt.label}</div>
              <div className="text-[10px] font-bold text-[#09692a]">{receipt.value}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Right Folding Leaf: Interactive THE WALL Fold-Out */}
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
          perspective: "1400px",
        }}
        data-testid="passport-right-page"
        onClick={onTurnForward}
        title="Click page to turn forward"
        className="p-5 sm:p-7 flex flex-col justify-between min-h-[380px] bg-[#f1f1e6] cursor-pointer select-none hover:bg-[#ecece0] transition-colors"
      >
        <AnimatePresence mode="wait">
          {!wallOpen ? (
            <motion.button
              key="wall-closed"
              type="button"
              initial={{ opacity: 0, rotateY: 25 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={{ opacity: 0, rotateY: -70 }}
              transition={{ duration: 0.35, ease: FOLD_EASE }}
              style={{ transformOrigin: "left center", willChange: "transform, opacity" }}
              onClick={(e) => {
                e.stopPropagation();
                playPageFlipSound("forward");
                onToggleWall(true);
              }}
              data-testid="passport-open-wall"
              className="w-full h-full min-h-[340px] rounded-xl bg-[#16291e] text-[#f1f1e6] border border-[#09692a]/60 p-6 flex flex-col justify-between text-left group cursor-pointer hover:border-[#7ee787] transition-colors"
            >
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#7ee787]">
                FOLD-OUT {"//"} 2026 ACTIVITY
              </span>

              <div>
                <h3 className="text-5xl font-black leading-none tracking-tight text-[#f1f1e6] mb-2">
                  THE
                  <br />
                  WALL
                </h3>
                <p className="font-mono text-xs text-[#f1f1e6]/75">
                  Every square is a day of builds, scans, and deployments.
                </p>
              </div>

              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-widest uppercase text-[#7ee787] group-hover:translate-x-1 transition-transform">
                OPEN ME <ArrowRight className="w-4 h-4" />
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="wall-open"
              initial={{ opacity: 0, rotateY: 45 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={{ opacity: 0, rotateY: 45 }}
              transition={{ duration: 0.35, ease: FOLD_EASE }}
              style={{ transformOrigin: "left center", willChange: "transform, opacity" }}
              data-testid="passport-wall-heatmap"
              className="flex flex-col justify-between h-full gap-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] tracking-widest uppercase text-[#4c5b51]">
                    2026 DEPLOYMENT WALL
                  </span>
                  <h4 className="text-xl font-black tracking-tight text-[#1c2b21]">
                    312 ACTIVE BUILD DAYS
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playPageFlipSound("backward");
                    onToggleWall(false);
                  }}
                  className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border border-[#1c2b21]/25 text-[#1c2b21] hover:bg-[#1c2b21] hover:text-[#f1f1e6] transition-colors cursor-pointer"
                >
                  FOLD
                </button>
              </div>

              <div className="flex flex-col gap-1.5 font-mono text-[9px]">
                {heatmap.map((row) => (
                  <div key={row.month} className="flex items-center gap-2">
                    <span className="w-7 text-[#4c5b51]">{row.month}</span>
                    <div
                      className="flex-1 grid gap-[2px]"
                      style={{ gridTemplateColumns: "repeat(26, minmax(0, 1fr))" }}
                    >
                      {row.days.map((lvl, dIdx) => (
                        <span
                          key={dIdx}
                          className={`h-2.5 rounded-[1px] ${getHeatCellClass(lvl)}`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between font-mono text-[10px] text-[#4c5b51] border-t border-[#1c2b21]/15 pt-2">
                <div className="flex items-center gap-1.5">
                  <span>LESS</span>
                  {[0, 1, 2, 3, 4].map((lvl) => (
                    <span
                      key={lvl}
                      className={`w-2.5 h-2.5 rounded-[1px] ${getHeatCellClass(lvl)}`}
                    />
                  ))}
                  <span>MORE</span>
                </div>
                <span className="text-[#09692a] font-bold">2026 VERIFIED</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
});

