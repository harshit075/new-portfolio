import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { playPageFlipSound, resetPageFlipAudioForTests } from "../pageFlipSound";

describe("playPageFlipSound", () => {
  const originalAudioContext = window.AudioContext;

  beforeEach(() => {
    resetPageFlipAudioForTests();
  });

  afterEach(() => {
    window.AudioContext = originalAudioContext;
  });

  it("gracefully no-ops when AudioContext is unavailable", () => {
    // @ts-expect-error testing missing AudioContext
    delete window.AudioContext;
    expect(() => playPageFlipSound("forward")).not.toThrow();
    expect(() => playPageFlipSound("backward")).not.toThrow();
  });

  it("synthesizes filtered noise burst for forward and backward page flips", () => {
    const startMock = vi.fn();
    const stopMock = vi.fn();
    const connectMock = vi.fn();
    const setValueAtTimeMock = vi.fn();
    const exponentialRampMock = vi.fn();

    class MockAudioContext {
      sampleRate = 44100;
      currentTime = 0;
      state = "running";
      destination = {};

      createBuffer(_channels: number, length: number) {
        const channel = new Float32Array(length);
        return { getChannelData: () => channel };
      }

      createBufferSource() {
        return {
          buffer: null,
          connect: connectMock,
          start: startMock,
          stop: stopMock,
        };
      }

      createBiquadFilter() {
        return {
          type: "bandpass",
          Q: { value: 1 },
          frequency: {
            setValueAtTime: setValueAtTimeMock,
            exponentialRampToValueAtTime: exponentialRampMock,
          },
          connect: connectMock,
        };
      }

      createGain() {
        return {
          gain: {
            setValueAtTime: setValueAtTimeMock,
            exponentialRampToValueAtTime: exponentialRampMock,
          },
          connect: connectMock,
        };
      }
    }

    // @ts-expect-error assigning mock AudioContext
    window.AudioContext = MockAudioContext;

    playPageFlipSound("forward");
    expect(startMock).toHaveBeenCalledTimes(1);
    expect(stopMock).toHaveBeenCalledTimes(1);
    expect(setValueAtTimeMock).toHaveBeenCalledWith(1100, 0);

    playPageFlipSound("backward");
    expect(startMock).toHaveBeenCalledTimes(2);
    expect(setValueAtTimeMock).toHaveBeenCalledWith(2300, 0);
  });
});

