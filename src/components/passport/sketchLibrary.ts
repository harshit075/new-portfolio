export type SketchItemId =
  | "devops"
  | "car"
  | "bike"
  | "cloud"
  | "rocket"
  | "server"
  | "lock"
  | "laptop"
  | "trophy"
  | "coffee";

export interface SketchItemDefinition {
  id: SketchItemId;
  label: string;
  keywords: string[];
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, color: string) => void;
}

function setupStroke(ctx: CanvasRenderingContext2D, color: string, width = 3) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

export const SKETCH_ITEMS: SketchItemDefinition[] = [
  {
    id: "devops",
    label: "DEVOPS",
    keywords: ["devops", "cicd", "pipeline", "kubernetes", "k8s"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3.2);
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.19;
      ctx.beginPath();
      ctx.arc(cx - r * 1.15, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + r * 1.15, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText("DEV", cx - r * 1.15, cy + 4);
      ctx.fillText("OPS", cx + r * 1.15, cy + 4);
    },
  },
  {
    id: "car",
    label: "CAR",
    keywords: ["car", "auto", "racing"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3);
      const cx = w / 2;
      const cy = h * 0.56;
      ctx.beginPath();
      ctx.moveTo(cx - 82, cy);
      ctx.lineTo(cx - 72, cy - 22);
      ctx.lineTo(cx - 38, cy - 26);
      ctx.lineTo(cx - 18, cy - 48);
      ctx.lineTo(cx + 28, cy - 48);
      ctx.lineTo(cx + 50, cy - 24);
      ctx.lineTo(cx + 80, cy - 16);
      ctx.lineTo(cx + 82, cy);
      ctx.closePath();
      ctx.stroke();
      // Wheels
      for (const wx of [cx - 46, cx + 48]) {
        ctx.beginPath();
        ctx.arc(wx, cy + 4, 15, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  },
  {
    id: "bike",
    label: "BIKE",
    keywords: ["bike", "bicycle", "motorcycle", "cycle"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3);
      const cx = w / 2;
      const cy = h * 0.62;
      // Wheels
      ctx.beginPath();
      ctx.arc(cx - 52, cy, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 52, cy, 24, 0, Math.PI * 2);
      ctx.stroke();
      // Frame & handlebars
      ctx.beginPath();
      ctx.moveTo(cx - 52, cy);
      ctx.lineTo(cx - 12, cy - 36);
      ctx.lineTo(cx + 34, cy - 36);
      ctx.lineTo(cx - 4, cy);
      ctx.closePath();
      ctx.moveTo(cx + 52, cy);
      ctx.lineTo(cx + 28, cy - 50);
      ctx.lineTo(cx + 42, cy - 52);
      ctx.stroke();
    },
  },
  {
    id: "cloud",
    label: "CLOUD",
    keywords: ["cloud", "aws", "gcp", "azure"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3);
      const cx = w / 2;
      const cy = h * 0.56;
      ctx.beginPath();
      ctx.arc(cx - 34, cy, 22, Math.PI * 0.5, Math.PI * 1.6);
      ctx.arc(cx - 4, cy - 18, 28, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(cx + 34, cy - 4, 22, Math.PI * 1.4, Math.PI * 0.5);
      ctx.closePath();
      ctx.stroke();
    },
  },
  {
    id: "rocket",
    label: "ROCKET",
    keywords: ["rocket", "launch", "deploy", "ship"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3);
      const cx = w / 2;
      const cy = h / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 58);
      ctx.quadraticCurveTo(cx + 26, cy - 22, cx + 18, cy + 32);
      ctx.lineTo(cx - 18, cy + 32);
      ctx.quadraticCurveTo(cx - 26, cy - 22, cx, cy - 58);
      ctx.stroke();
      // Porthole & fins
      ctx.beginPath();
      ctx.arc(cx, cy - 14, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy + 12);
      ctx.lineTo(cx - 34, cy + 38);
      ctx.lineTo(cx - 16, cy + 32);
      ctx.moveTo(cx + 18, cy + 12);
      ctx.lineTo(cx + 34, cy + 38);
      ctx.lineTo(cx + 16, cy + 32);
      ctx.stroke();
    },
  },
  {
    id: "server",
    label: "SERVER",
    keywords: ["server", "docker", "container", "cluster"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 2.8);
      const cx = w / 2;
      const cy = h / 2;
      for (const dy of [-34, 0, 34]) {
        ctx.strokeRect(cx - 64, cy + dy - 13, 128, 24);
        ctx.beginPath();
        ctx.arc(cx - 46, cy + dy - 1, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + 10, cy + dy - 1);
        ctx.lineTo(cx + 48, cy + dy - 1);
        ctx.stroke();
      }
    },
  },
  {
    id: "lock",
    label: "SECURITY",
    keywords: ["lock", "security", "devsecops", "shield"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3);
      const cx = w / 2;
      const cy = h * 0.56;
      ctx.strokeRect(cx - 36, cy - 16, 72, 54);
      ctx.beginPath();
      ctx.arc(cx, cy - 16, 22, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 6, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: "laptop",
    label: "LAPTOP",
    keywords: ["laptop", "code", "terminal", "cli"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 2.8);
      const cx = w / 2;
      const cy = h * 0.48;
      ctx.strokeRect(cx - 56, cy - 40, 112, 68);
      ctx.beginPath();
      ctx.moveTo(cx - 72, cy + 32);
      ctx.lineTo(cx + 72, cy + 32);
      ctx.lineTo(cx + 62, cy + 44);
      ctx.lineTo(cx - 62, cy + 44);
      ctx.closePath();
      ctx.stroke();
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "center";
      ctx.fillText("</>", cx, cy);
    },
  },
  {
    id: "trophy",
    label: "TROPHY",
    keywords: ["trophy", "hackathon", "winner", "win"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3);
      const cx = w / 2;
      const cy = h * 0.44;
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy - 32);
      ctx.lineTo(cx + 34, cy - 32);
      ctx.quadraticCurveTo(cx + 32, cy + 20, cx, cy + 24);
      ctx.quadraticCurveTo(cx - 32, cy + 20, cx - 34, cy - 32);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 24);
      ctx.lineTo(cx, cy + 48);
      ctx.moveTo(cx - 24, cy + 48);
      ctx.lineTo(cx + 24, cy + 48);
      ctx.stroke();
    },
  },
  {
    id: "coffee",
    label: "COFFEE",
    keywords: ["coffee", "tea", "chai", "mug"],
    draw: (ctx, w, h, color) => {
      setupStroke(ctx, color, 3);
      const cx = w / 2;
      const cy = h * 0.56;
      ctx.strokeRect(cx - 32, cy - 22, 56, 54);
      ctx.beginPath();
      ctx.arc(cx + 24, cy + 4, 14, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      // Steam lines
      for (const sx of [cx - 14, cx - 4, cx + 8]) {
        ctx.beginPath();
        ctx.moveTo(sx, cy - 30);
        ctx.quadraticCurveTo(sx - 6, cy - 42, sx + 2, cy - 52);
        ctx.stroke();
      }
    },
  },
];

/**
 * Finds the most recently typed matching sketch keyword in the text.
 */
export function detectLatestSketchKeyword(text: string): SketchItemDefinition | null {
  const lower = text.toLowerCase();
  let bestMatch: SketchItemDefinition | null = null;
  let bestIndex = -1;

  for (const item of SKETCH_ITEMS) {
    for (const kw of item.keywords) {
      const idx = lower.lastIndexOf(kw);
      if (idx > bestIndex) {
        bestIndex = idx;
        bestMatch = item;
      }
    }
  }
  return bestMatch;
}

