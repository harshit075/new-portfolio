let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume?.();
  }
  return sharedAudioCtx;
}

/**
 * Synthesizes a subtle, zero-latency paper page-flip sound using Web Audio API.
 * Gracefully no-ops in SSR or environments without AudioContext.
 */
export function playPageFlipSound(direction: "forward" | "backward" = "forward"): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const duration = 0.14;
    const sampleRate = ctx.sampleRate || 44100;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.4;

    const now = ctx.currentTime;
    if (direction === "forward") {
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + duration);
    } else {
      filter.frequency.setValueAtTime(2300, now);
      filter.frequency.exponentialRampToValueAtTime(950, now + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration);
  } catch {
    // Ignore audio synthesis errors on restricted browsers/environments
  }
}

export function resetPageFlipAudioForTests(): void {
  sharedAudioCtx = null;
}

