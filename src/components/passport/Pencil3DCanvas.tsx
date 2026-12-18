"use client";

/*
 * 3D Hexagonal Pencil (Apsara & Natraj) — Inspired by Naveen Meena (https://arteffects.inaveenmeena.com/pencil/)
 * Built with three.js 0.160 ES modules, no external model files.
 */

import { memo, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type PencilStyleKey = "apsara" | "natraj";

export const PENCILS: Record<
  PencilStyleKey,
  {
    label: string;
    faces?: [string, string];
    face?: string;
    stripe?: string;
    ring?: number;
    cap: number;
  }
> = {
  apsara: {
    label: "Apsara",
    faces: ["#d9dade", "#111114"],
    cap: 0x0d0d10,
  },
  natraj: {
    label: "Natraj",
    face: "#c3161c",
    stripe: "#121214",
    ring: 0xf2f0ea,
    cap: 0x0d0d10,
  },
};

function stdMat(color: number, roughness = 0.55, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addPart(
  parent: THREE.Group,
  geo: THREE.BufferGeometry,
  mat: THREE.Material | THREE.Material[],
  y: number
) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function faceTexture(paint: (g: CanvasRenderingContext2D, x: number) => void) {
  const t = document.createElement("canvas");
  t.width = 600;
  t.height = 8;
  const g = t.getContext("2d");
  if (g) {
    for (let i = 0; i < 6; i++) paint(g, i * 100);
  }
  const tex = new THREE.CanvasTexture(t);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Returns a Three.js Group with the graphite tip at the origin and body along +Y (~5.5 units long).
 */
export function makePencil(style: PencilStyleKey = "apsara"): THREE.Group {
  const s = PENCILS[style] ?? PENCILS.apsara;
  const lead = new THREE.Group();
  const wood = stdMat(0xe6c490, 0.7);
  const graphite = stdMat(0x2b2b30, 0.5);

  addPart(lead, new THREE.ConeGeometry(0.17, 0.5, 6).rotateX(Math.PI), wood, 0.25);
  addPart(lead, new THREE.ConeGeometry(0.06, 0.18, 12).rotateX(Math.PI), graphite, 0.09);

  const tex = s.faces
    ? faceTexture((g, x) => {
        g.fillStyle = s.faces![(x / 100) % 2];
        g.fillRect(x, 0, 100, 8);
      })
    : faceTexture((g, x) => {
        g.fillStyle = s.face!;
        g.fillRect(x, 0, 100, 8);
        g.fillStyle = s.stripe!;
        g.fillRect(x + 36, 0, 28, 8);
      });

  const barrel = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.6,
    metalness: 0.1,
    flatShading: true,
  });
  const end = stdMat(0x111114, 0.4);
  addPart(lead, new THREE.CylinderGeometry(0.17, 0.17, 4.9, 6), [barrel, end, end], 2.95);

  if (s.ring) {
    addPart(lead, new THREE.CylinderGeometry(0.173, 0.173, 0.05, 6), stdMat(s.ring, 0.4), 5.265);
  }
  addPart(lead, new THREE.CylinderGeometry(0.172, 0.172, 0.22, 6), stdMat(s.cap, 0.3), 5.4);
  return lead;
}

interface Pencil3DCanvasProps {
  /** Increments on each keystroke so the 3D pencil animates writing strokes */
  writingTick?: number;
  /** Optional controlled pencil style */
  style?: PencilStyleKey;
  onStyleChange?: (style: PencilStyleKey) => void;
}

export const Pencil3DCanvas = memo(function Pencil3DCanvas({
  writingTick = 0,
  style: controlledStyle,
  onStyleChange,
}: Pencil3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [internalStyle, setInternalStyle] = useState<PencilStyleKey>("apsara");
  const style = controlledStyle ?? internalStyle;
  const setStyle = useCallback(
    (next: PencilStyleKey) => {
      setInternalStyle(next);
      onStyleChange?.(next);
    },
    [onStyleChange]
  );
  const setStyleRef = useRef<((k: PencilStyleKey) => void) | null>(null);
  const writeImpulseRef = useRef<() => void>(() => {});

  useEffect(() => {
    setStyleRef.current?.(style);
  }, [style]);

  useEffect(() => {
    if (writingTick > 0) {
      writeImpulseRef.current();
    }
  }, [writingTick]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      return; // Graceful no-op in environments without WebGL (e.g. JSDOM)
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.95;

    const camera = new THREE.PerspectiveCamera(20, 1, 1, 400);
    camera.position.z = 100;

    const sun = new THREE.DirectionalLight(0xffffff, 1.05);
    sun.position.set(-5, 9, 40);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 22;
    sun.shadow.blurSamples = 12;
    Object.assign(sun.shadow.camera, {
      left: -30,
      right: 30,
      top: 30,
      bottom: -30,
      near: 1,
      far: 120,
    });
    scene.add(sun);

    const floorGeo = new THREE.PlaneGeometry(300, 300);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.z = -6;
    floor.receiveShadow = true;
    scene.add(floor);

    const holder = new THREE.Group();
    const restQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, 0.18, -1.08));
    const writeQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.18, 0.35, -0.52));
    const blendedQ = new THREE.Quaternion();
    holder.quaternion.copy(restQ);
    scene.add(holder);

    const axis = new THREE.Group();
    holder.add(axis);

    let writeEnergy = 0;
    let writePhase = 0;
    writeImpulseRef.current = () => {
      writeEnergy = 1;
    };

    let lead: THREE.Group | null = null;
    const disposeLead = () => {
      if (!lead) return;
      axis.remove(lead);
      lead.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry?.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (m && "map" in m && m.map instanceof THREE.Texture) m.map.dispose();
            m?.dispose();
          });
        }
      });
      lead = null;
    };

    const applyStyle = (key: PencilStyleKey) => {
      disposeLead();
      lead = makePencil(key);
      lead.position.y = -2.75;
      axis.add(lead);
    };

    setStyleRef.current = applyStyle;
    applyStyle("apsara");

    let sized = "";
    const resize = () => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      if (sized === `${w}x${h}`) return;
      sized = `${w}x${h}`;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const worldH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const worldW = worldH * camera.aspect;
      holder.scale.setScalar((Math.min(worldW * 0.95, worldH * 1.25) / 5.5) * 0.72);
      if (renderer.info.render.frame) renderer.render(scene, camera);
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);
    resize();

    const calm =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const SPIN = 0.45;
    let pace = 0;
    const held = { on: false, x: 0, y: 0, rx: 0, ry: 0, vx: 0, vy: 0 };
    const dragQ = new THREE.Quaternion();
    const dragE = new THREE.Euler();

    const onPointerDown = (e: PointerEvent) => {
      e.stopPropagation();
      Object.assign(held, { on: true, x: e.clientX, y: e.clientY });
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!held.on) return;
      held.vy = (e.clientX - held.x) * 0.012;
      held.vx = (e.clientY - held.y) * 0.012;
      held.ry += held.vy;
      held.rx += held.vx;
      held.x = e.clientX;
      held.y = e.clientY;
    };
    const letGo = () => {
      held.on = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", letGo);
    window.addEventListener("pointercancel", letGo);

    let rafId = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!held.on) {
        held.vx += (-held.rx * 26 - held.vx * 7) * dt;
        held.vy += (-held.ry * 26 - held.vy * 7) * dt;
        held.rx += held.vx * dt;
        held.ry += held.vy * dt;
      }

      const isMoving = !calm && !document.hidden;
      if (isMoving && writeEnergy > 0.005) {
        writeEnergy = Math.max(0, writeEnergy - dt * 2.4);
        writePhase += dt * 22;
        const strokeX = Math.sin(writePhase) * 2.4 * writeEnergy;
        const strokeY = Math.cos(writePhase * 1.7) * 1.6 * writeEnergy;
        holder.position.x = strokeX;
        holder.position.y = strokeY - 1.5 * writeEnergy;
      } else {
        writeEnergy = 0;
        holder.position.x += (0 - holder.position.x) * Math.min(1, dt * 10);
        holder.position.y += (0 - holder.position.y) * Math.min(1, dt * 10);
      }

      blendedQ.copy(restQ).slerp(writeQ, isMoving ? writeEnergy : 0);
      holder.quaternion.copy(dragQ.setFromEuler(dragE.set(held.rx, held.ry, 0))).multiply(blendedQ);
      pace = Math.min(1, Math.max(0, pace + (isMoving ? dt : -dt) / 0.6));
      axis.rotation.y += SPIN * dt * pace * pace * (3 - 2 * pace);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", letGo);
      window.removeEventListener("pointercancel", letGo);
      disposeLead();
      floorGeo.dispose();
      floorMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      data-testid="passport-pencil-3d"
      onClick={(e) => e.stopPropagation()}
      className="relative w-full h-56 sm:h-64 rounded-xl border border-[#1c2b21]/15 bg-[#f1f1e6] overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        aria-label="3D Apsara hexagonal pencil — drag to turn"
        className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
      />
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#f1f1e6]/90 border border-[#1c2b21]/15 px-2 py-1 rounded-full">
        {(Object.keys(PENCILS) as PencilStyleKey[]).map((key) => (
          <button
            key={key}
            type="button"
            data-testid={`pencil-style-${key}`}
            aria-pressed={style === key}
            onClick={(e) => {
              e.stopPropagation();
              setStyle(key);
            }}
            className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
              style === key
                ? "bg-[#1c2b21] text-[#f1f1e6] font-bold"
                : "text-[#1c2b21]/75 hover:text-[#1c2b21]"
            }`}
          >
            {PENCILS[key].label}
          </button>
        ))}
      </div>
    </div>
  );
});
