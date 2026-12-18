"use client";

/*
 * 35mm Film Strip Canvas — Inspired by Naveen Meena (https://arteffects.inaveenmeena.com/reel/)
 * Adapted for Harshit Borana's DevSecOps Passport with real portfolio photography.
 */

import { memo, useEffect, useRef } from "react";

const PASSPORT_FILM_PHOTOS = [
  "/profile.png",
  "/hackathons/build_for_good_2026.jpg",
  "/hackathons/sih_2024.jpg",
  "/hackathons/jungli_2024.jpg",
  "/hackathons/shankara_2024.jpg",
  "/hackathons/sih_2023.jpg",
  "/hackathons/mnit_2023.jpg",
  "/hackathons/istart_2023.jpg",
];

const H = 96;
const PITCH = Math.round(H * 1.56);
const EXTRA = 140;
const S = 2; // 2x Retina off-screen paint scale
const FRAMES = PASSPORT_FILM_PHOTOS.length;
const FILM_W = PITCH * FRAMES;
const STEP = 3;
const PACE = 42;

function drawRoundedRectPath(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (typeof g.roundRect === "function") {
    g.roundRect(x, y, w, h, r);
    return;
  }
  g.rect(x, y, w, h);
}

function paintOffscreenFilm(
  film: HTMLCanvasElement,
  images: Array<HTMLImageElement | null>
): void {
  film.width = (FILM_W + EXTRA) * S;
  film.height = H * S;
  const g = film.getContext("2d");
  if (!g) return;

  g.scale(S, S);

  // Smoked graphite base
  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#2c2c2a");
  base.addColorStop(0.5, "#1d1d1c");
  base.addColorStop(1, "#2c2c2a");
  g.fillStyle = base;
  g.fillRect(0, 0, FILM_W + EXTRA, H);

  // Faint silver hairline along each edge
  g.fillStyle = "rgba(255, 255, 255, 0.14)";
  g.fillRect(0, 0, FILM_W + EXTRA, 0.6);
  g.fillRect(0, H - 0.6, FILM_W + EXTRA, 0.6);

  const m = H * 0.17;
  const fh = H - m * 2;
  const fw = PITCH - 14;

  // Paint frames, repeating the first frames past the end for a seamless loop
  for (let i = 0; i * PITCH < FILM_W + EXTRA; i++) {
    const idx = i % FRAMES;
    const x = i * PITCH;
    const img = images[idx];

    g.save();
    g.beginPath();
    drawRoundedRectPath(g, x + 7, m, fw, fh, 3);
    g.clip();
    g.filter = "saturate(0.92) contrast(1.04)";

    if (img && img.complete && img.naturalWidth > 0) {
      const coverScale = Math.max(fw / img.naturalWidth, fh / img.naturalHeight);
      const dw = img.naturalWidth * coverScale;
      const dh = img.naturalHeight * coverScale;
      const dx = x + 7 + (fw - dw) / 2;
      const dy = m + (fh - dh) / 2;
      g.drawImage(img, dx, dy, dw, dh);
    } else {
      const hue = (idx * 47) % 360;
      const grad = g.createLinearGradient(x + 7, m, x + 7 + fw, m + fh);
      grad.addColorStop(0, `hsl(${hue} 22% 36%)`);
      grad.addColorStop(1, `hsl(${(hue + 40) % 360} 26% 22%)`);
      g.fillStyle = grad;
      g.fillRect(x + 7, m, fw, fh);
    }
    g.restore();

    // Vertical edge print between frames
    g.save();
    g.fillStyle = "#b5b3a8";
    g.font = `${H * 0.075}px ui-monospace, monospace`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.translate(x + 3.4, H / 2);
    g.rotate(-Math.PI / 2);
    g.fillText(`NM 5219  ${String(idx + 1).padStart(2, "0")}A`, 0, 0);
    g.restore();
  }

  // Punch sprocket holes right through with destination-out
  g.globalCompositeOperation = "destination-out";
  const hole = H * 0.075;
  const hh = H * 0.085;
  const gap = PITCH / 8;
  for (let hx = gap / 2; hx < FILM_W + EXTRA; hx += gap) {
    for (const hy of [H * 0.045, H - H * 0.045 - hh]) {
      g.beginPath();
      drawRoundedRectPath(g, hx - hole / 2, hy, hole, hh, 1.2);
      g.fill();
    }
  }

  // Gloss along the remaining base (source-atop keeps punched holes transparent)
  g.globalCompositeOperation = "source-atop";
  const gloss = g.createLinearGradient(0, 0, 0, H);
  gloss.addColorStop(0, "rgba(255,255,255,0.2)");
  gloss.addColorStop(0.1, "rgba(255,255,255,0.03)");
  gloss.addColorStop(0.5, "rgba(255,255,255,0)");
  gloss.addColorStop(0.9, "rgba(255,255,255,0.03)");
  gloss.addColorStop(1, "rgba(255,255,255,0.14)");
  g.fillStyle = gloss;
  g.fillRect(0, 0, FILM_W + EXTRA, H);
}

export const FilmStripCanvas = memo(function FilmStripCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const film = document.createElement("canvas");
    const loadedImages: Array<HTMLImageElement | null> = PASSPORT_FILM_PHOTOS.map(() => null);
    paintOffscreenFilm(film, loadedImages);

    let rafId = 0;
    let isVisible = true;
    let held = false;
    let lastX = 0;
    let lastT = 0;
    let offset = 0;
    let speed = 0;
    let t = 0;
    let last = performance.now();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let scale = 1;
    let drawn = false;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const pointAt = (x: number, time: number) => {
      const k = (x / Math.max(1, w)) * Math.PI * 2 * 0.9;
      return (
        h * 0.5 +
        Math.sin(k + time * 0.35) * (h * 0.14) +
        Math.sin(k * 0.5 - time * 0.2) * (h * 0.05)
      );
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!isVisible || document.hidden || !film.width || w === 0) return;

      const play = !reducedMotion;
      if (!held) {
        speed += ((play ? PACE : 0) - speed) * Math.min(1, dt * 1.6);
        offset += speed * dt;
      }
      if (play) t += dt;

      const sh = H * scale;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Blurred dark stroke under the strip for its shadow
      ctx.save();
      ctx.filter = `blur(${Math.round(sh * 0.16)}px)`;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.42)";
      ctx.lineWidth = sh * 0.82;
      ctx.beginPath();
      for (let x = -40; x <= w + 40; x += 12) {
        const y = pointAt(x, t) + sh * 0.22;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Thin slices rotated to the curve, sampling film by arc-length distance
      let s = 0;
      let px = -40;
      let py = pointAt(px, t);

      for (let x = -40 + STEP; x <= w + 40 + STEP; x += STEP) {
        const y = pointAt(x, t);
        const len = Math.hypot(x - px, y - py);
        let u = (offset + s) % FILM_W;
        if (u < 0) u += FILM_W;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(Math.atan2(y - py, x - px));
        ctx.drawImage(
          film,
          u * S,
          0,
          (len / scale + 1) * S,
          H * S,
          0,
          -sh / 2,
          len + 0.6,
          sh
        );
        ctx.restore();

        s += len / scale;
        px = x;
        py = y;
      }
      drawn = true;
    };

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, canvas.clientWidth);
      const ch = Math.max(1, canvas.clientHeight);
      if (d === dpr && cw === w && ch === h) return;
      dpr = d;
      w = cw;
      h = ch;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      scale = Math.min(1, Math.max(0.6, w / 900));
      if (drawn) draw(performance.now());
    };

    PASSPORT_FILM_PHOTOS.forEach((src, i) => {
      const img = new window.Image();
      img.src = src;
      img.onload = () => {
        loadedImages[i] = img;
        paintOffscreenFilm(film, loadedImages);
        if (reducedMotion) draw(performance.now());
      };
    });

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);
    resize();

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
              if (isVisible) last = performance.now();
            },
            { threshold: 0.05 }
          )
        : null;
    intersectionObserver?.observe(canvas);

    const onVisibilityChange = () => {
      if (!document.hidden) last = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onPointerDown = (e: PointerEvent) => {
      held = true;
      lastX = e.clientX;
      lastT = performance.now();
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!held) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      offset -= dx / scale;
      speed = -dx / scale / Math.max(0.008, (now - lastT) / 1000);
      lastX = e.clientX;
      lastT = now;
      if (reducedMotion) draw(now);
    };

    const letGo = () => {
      held = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", letGo);
    window.addEventListener("pointercancel", letGo);

    if (reducedMotion) {
      draw(performance.now());
    } else {
      const loop = (now: number) => {
        draw(now);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", letGo);
      window.removeEventListener("pointercancel", letGo);
    };
  }, []);

  return (
    <div
      data-testid="passport-film-strip"
      className="w-full max-w-5xl mt-4 flex flex-col items-center select-none"
    >
      <canvas
        ref={canvasRef}
        aria-label="35mm Film Strip of Portfolio Moments — drag sideways to scrub"
        className="w-full h-[145px] cursor-grab active:cursor-grabbing touch-pan-y"
      />
      <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-[#f1f1e6]/55 mt-0.5">
        NM 5219 · 35MM FILM REEL · DRAG TO SCRUB
      </span>
    </div>
  );
});
