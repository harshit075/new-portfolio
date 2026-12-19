export type IntroQualityTier = "high" | "medium" | "low" | "static";

export const INTRO_STORAGE_KEY = "itworkswith-intro-seen";
export const REPLAY_INTRO_EVENT = "itworkswith-replay-intro";
export const INTRO_DURATION_MS = 30_000;

export interface SceneMarker {
  id: number;
  label: string;
  startMs: number;
  endMs: number;
  caption: string;
  audioCue: string;
  logs?: Array<{ level: "ALERT" | "WARN" | "INFO" | "OK"; text: string }>;
}

export const INTRO_SCENES: SceneMarker[] = [
  {
    id: 1,
    label: "The Silence",
    startMs: 0,
    endMs: 5_000,
    caption: "Somewhere, something is happening...",
    audioCue: "Deep atmospheric pad fades in; faint off-pattern amber satellite pulse.",
  },
  {
    id: 2,
    label: "The Anomaly",
    startMs: 5_000,
    endMs: 10_000,
    caption: "Every system has a weakness.",
    audioCue: "Subtle ticking pulse begins as camera descends into data center.",
    logs: [
      { level: "INFO", text: "Telemetry stream active on node-7f3a (10.0.0.42)" },
      { level: "INFO", text: "Rack locks steady: nominal" },
    ],
  },
  {
    id: 3,
    label: "The Breach",
    startMs: 10_000,
    endMs: 18_000,
    caption: "When security fails, everything changes.",
    audioCue: "Bass swell and accelerating pulse before suspended pause.",
    logs: [
      { level: "ALERT", text: "Unusual activity detected" },
      { level: "WARN", text: "Access anomaly identified" },
      { level: "INFO", text: "Investigation initiated" },
    ],
  },
  {
    id: 4,
    label: "The Response",
    startMs: 18_000,
    endMs: 25_000,
    caption: "Understand. Build. Secure.",
    audioCue: "Warm harmonic resolution as defensive shield lattice locks threat.",
    logs: [
      { level: "OK", text: "Threat contained" },
      { level: "OK", text: "Systems monitored" },
      { level: "OK", text: "Infrastructure secured" },
    ],
  },
  {
    id: 5,
    label: "The Identity",
    startMs: 25_000,
    endMs: 30_000,
    caption: "Exploring. Securing. Building.",
    audioCue: "Gentle fade to silence on brand reveal.",
  },
];

export function getSceneForElapsed(elapsedMs: number): number {
  if (elapsedMs < 5_000) return 0;
  if (elapsedMs < 10_000) return 1;
  if (elapsedMs < 18_000) return 2;
  if (elapsedMs < 25_000) return 3;
  return 4;
}

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function detectDeviceTier(overrides?: {
  reducedMotion?: boolean;
  saveData?: boolean;
  webgl?: boolean;
  viewportWidth?: number;
  deviceMemory?: number;
  hardwareConcurrency?: number;
}): IntroQualityTier {
  const reducedMotion =
    overrides?.reducedMotion ??
    (typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));

  const nav = typeof navigator !== "undefined" ? navigator : undefined;
  const conn = (nav as (Navigator & { connection?: { saveData?: boolean } }) | undefined)
    ?.connection;
  const saveData = overrides?.saveData ?? Boolean(conn?.saveData);
  const webgl = overrides?.webgl ?? isWebGLAvailable();

  if (reducedMotion || saveData || !webgl) {
    return "static";
  }

  const width =
    overrides?.viewportWidth ??
    (typeof window !== "undefined" ? window.innerWidth : 1280);
  const memory =
    overrides?.deviceMemory ??
    ((nav as (Navigator & { deviceMemory?: number }) | undefined)?.deviceMemory ?? 8);
  const cores = overrides?.hardwareConcurrency ?? (nav?.hardwareConcurrency ?? 8);

  if (width < 768 || memory <= 2 || cores <= 2) {
    return "low";
  }
  if (memory <= 4 || cores <= 4 || width < 1024) {
    return "medium";
  }
  return "high";
}

export function readIntroSeen(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(INTRO_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeIntroSeen(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, "true");
  } catch {
    // Ignore blocked storage
  }
}

