"use client";

import { memo, useEffect, useRef, useState, useCallback } from "react";
import { Eraser } from "lucide-react";
import { SketchItemDefinition } from "./sketchLibrary";

export const SKETCH_COLORS = [
  { id: "graphite", label: "Graphite", hex: "#1c2b21" },
  { id: "forest", label: "Forest", hex: "#09692a" },
  { id: "crimson", label: "Crimson", hex: "#c3161c" },
  { id: "cobalt", label: "Cobalt", hex: "#1d4ed8" },
  { id: "amber", label: "Amber", hex: "#b45309" },
] as const;

interface SketchPadCanvasProps {
  autoSketch?: SketchItemDefinition | null;
  autoSketchTick?: number;
}

export const SketchPadCanvas = memo(function SketchPadCanvas({
  autoSketch = null,
  autoSketchTick = 0,
}: SketchPadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeColor, setActiveColor] = useState<string>(SKETCH_COLORS[0].hex);
  const colorRef = useRef<string>(activeColor);

  useEffect(() => {
    colorRef.current = activeColor;
  }, [activeColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      if (canvas.width === w * dpr && canvas.height === h * dpr) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);
    resize();

    let drawing = false;
    let lastX = 0;
    let lastY = 0;

    const getCoords = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      e.stopPropagation();
      drawing = true;
      const pt = getCoords(e);
      lastX = pt.x;
      lastY = pt.y;
      canvas.setPointerCapture?.(e.pointerId);

      ctx!.fillStyle = colorRef.current;
      ctx!.beginPath();
      ctx!.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
      ctx!.fill();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!drawing) return;
      const pt = getCoords(e);
      ctx!.strokeStyle = colorRef.current;
      ctx!.lineWidth = 2.6;
      ctx!.lineCap = "round";
      ctx!.lineJoin = "round";
      ctx!.beginPath();
      ctx!.moveTo(lastX, lastY);
      ctx!.lineTo(pt.x, pt.y);
      ctx!.stroke();
      lastX = pt.x;
      lastY = pt.y;
    };

    const stopDrawing = () => {
      drawing = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDrawing);
    window.addEventListener("pointercancel", stopDrawing);

    return () => {
      resizeObserver?.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDrawing);
      window.removeEventListener("pointercancel", stopDrawing);
    };
  }, []);

  // Auto-draw matched keyword sketch on the left canvas
  useEffect(() => {
    if (!autoSketch || autoSketchTick === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = Math.max(220, canvas.clientWidth || 280);
      const h = Math.max(180, canvas.clientHeight || 210);
      ctx.clearRect(0, 0, w, h);
      autoSketch.draw(ctx, w, h, colorRef.current);
    } catch {
      // Ignore in JSDOM
    }
  }, [autoSketch, autoSketchTick]);

  const handleClear = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    } catch {
      // Ignore in JSDOM
    }
  }, []);

  return (
    <div
      data-testid="passport-sketchpad"
      onClick={(e) => e.stopPropagation()}
      className="flex flex-col gap-2 flex-1"
    >
      {/* Drawing Surface */}
      <div className="relative flex-1 min-h-[200px] rounded-xl border border-[#1c2b21]/20 bg-[#f8f7f0] shadow-inner overflow-hidden">
        <canvas
          ref={canvasRef}
          data-testid="passport-sketch-canvas"
          aria-label="Freehand passport sketchpad — draw anything here"
          className="w-full h-full min-h-[200px] block cursor-crosshair touch-none"
        />
        {autoSketch && (
          <span
            data-testid="sketch-auto-badge"
            className="absolute top-2 left-2 px-2 py-0.5 bg-[#09692a] text-[#f1f1e6] font-mono text-[9px] font-bold tracking-widest uppercase pointer-events-none"
          >
            AUTO-DRAWN: {autoSketch.label}
          </span>
        )}
      </div>

      {/* Color Options + Clear */}
      <div className="flex items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Sketch color options"
          className="flex items-center gap-1.5"
        >
          {SKETCH_COLORS.map((c) => {
            const isSelected = activeColor === c.hex;
            return (
              <button
                key={c.id}
                type="button"
                data-testid={`sketch-color-${c.id}`}
                aria-label={`Select ${c.label} color`}
                aria-pressed={isSelected}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveColor(c.hex);
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                  isSelected
                    ? "border-[#1c2b21] scale-115 ring-2 ring-[#09692a]/40"
                    : "border-white/80 hover:scale-105"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          data-testid="sketch-clear-btn"
          onClick={handleClear}
          className="inline-flex items-center gap-1 px-2 py-1 border border-[#1c2b21]/20 bg-[#f1f1e6] hover:bg-[#1c2b21] hover:text-[#f1f1e6] font-mono text-[9px] uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Eraser className="w-3 h-3" />
          <span>CLEAR SKETCH</span>
        </button>
      </div>

      <p className="font-mono text-[8px] tracking-wider uppercase text-[#4c5b51] leading-tight">
        TYPE TO DRAW: devops · car · bike · cloud · rocket · server · lock · laptop · trophy · coffee
      </p>
    </div>
  );
});
