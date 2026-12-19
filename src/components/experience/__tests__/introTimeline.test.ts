import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  INTRO_STORAGE_KEY,
  detectDeviceTier,
  getSceneForElapsed,
  readIntroSeen,
  writeIntroSeen,
} from "../introTimeline";

describe("introTimeline & device tiers", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("maps elapsed milliseconds to exact scene boundaries (5s, 10s, 18s, 25s, 30s)", () => {
    expect(getSceneForElapsed(0)).toBe(0);
    expect(getSceneForElapsed(4_999)).toBe(0);
    expect(getSceneForElapsed(5_000)).toBe(1);
    expect(getSceneForElapsed(9_999)).toBe(1);
    expect(getSceneForElapsed(10_000)).toBe(2);
    expect(getSceneForElapsed(17_999)).toBe(2);
    expect(getSceneForElapsed(18_000)).toBe(3);
    expect(getSceneForElapsed(24_999)).toBe(3);
    expect(getSceneForElapsed(25_000)).toBe(4);
    expect(getSceneForElapsed(30_000)).toBe(4);
  });

  it("selects static tier for reduced-motion, Save-Data, or missing WebGL, and high/medium/low by capability", () => {
    expect(detectDeviceTier({ reducedMotion: true, webgl: true })).toBe("static");
    expect(detectDeviceTier({ saveData: true, webgl: true })).toBe("static");
    expect(detectDeviceTier({ webgl: false })).toBe("static");
    expect(
      detectDeviceTier({
        reducedMotion: false,
        saveData: false,
        webgl: true,
        viewportWidth: 390,
        deviceMemory: 2,
        hardwareConcurrency: 2,
      })
    ).toBe("low");
    expect(
      detectDeviceTier({
        reducedMotion: false,
        saveData: false,
        webgl: true,
        viewportWidth: 900,
        deviceMemory: 4,
        hardwareConcurrency: 4,
      })
    ).toBe("medium");
    expect(
      detectDeviceTier({
        reducedMotion: false,
        saveData: false,
        webgl: true,
        viewportWidth: 1440,
        deviceMemory: 8,
        hardwareConcurrency: 8,
      })
    ).toBe("high");
  });

  it("persists intro seen state and handles blocked localStorage gracefully", () => {
    expect(readIntroSeen()).toBe(false);
    writeIntroSeen();
    expect(window.localStorage.getItem(INTRO_STORAGE_KEY)).toBe("true");
    expect(readIntroSeen()).toBe(true);

    const getSpy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    const setSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(() => writeIntroSeen()).not.toThrow();
    expect(readIntroSeen()).toBe(false);
    getSpy.mockRestore();
    setSpy.mockRestore();
  });
});

