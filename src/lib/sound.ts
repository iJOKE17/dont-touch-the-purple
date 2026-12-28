/**
 * Lightweight synthesized SFX + tension bed via Web Audio API (no asset files).
 * Call unlockAudio() from a user gesture so browsers allow playback.
 */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  return audioCtx;
}

/** Resume suspended context (required after autoplay policies). */
export async function unlockAudio(): Promise<void> {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      // ignore
    }
  }
}

function tone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = "square",
  volume = 0.08,
  frequencyEnd?: number,
) {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (frequencyEnd != null) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(1, frequencyEnd),
      ctx.currentTime + durationSec,
    );
  }

  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + durationSec,
  );

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + durationSec + 0.02);
}

export type SfxKind = "correct" | "rainbow" | "purple" | "gameover" | "best" | "ui";

export function playSfx(kind: SfxKind): void {
  void unlockAudio();
  switch (kind) {
    case "correct":
      tone(880, 0.07, "square", 0.07);
      tone(1320, 0.05, "square", 0.04);
      break;
    case "rainbow":
      tone(523, 0.06, "triangle", 0.07);
      setTimeout(() => tone(659, 0.06, "triangle", 0.07), 50);
      setTimeout(() => tone(784, 0.06, "triangle", 0.07), 100);
      setTimeout(() => tone(1047, 0.1, "triangle", 0.08), 150);
      break;
    case "purple":
      tone(160, 0.18, "sawtooth", 0.09, 60);
      break;
    case "gameover":
      tone(400, 0.12, "square", 0.06, 200);
      setTimeout(() => tone(300, 0.15, "square", 0.05, 120), 120);
      setTimeout(() => tone(180, 0.25, "triangle", 0.06, 80), 260);
      break;
    case "best":
      tone(523, 0.08, "triangle", 0.07);
      setTimeout(() => tone(659, 0.08, "triangle", 0.07), 80);
      setTimeout(() => tone(784, 0.08, "triangle", 0.07), 160);
      setTimeout(() => tone(1047, 0.2, "triangle", 0.09), 240);
      break;
    case "ui":
      tone(660, 0.04, "sine", 0.04);
      break;
  }
}

export function haptic(pattern: number | number[] = 12): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore
    }
  }
}

// ─── Adaptive tension bed (background during play) ─────────────────────────

interface TensionState {
  running: boolean;
  intensity: number; // 0 = calm start, 1 = frantic end
  bass: OscillatorNode | null;
  bassGain: GainNode | null;
  filter: BiquadFilterNode | null;
  master: GainNode | null;
  lfo: OscillatorNode | null;
  lfoGain: GainNode | null;
  pulseTimer: ReturnType<typeof setTimeout> | null;
}

const tension: TensionState = {
  running: false,
  intensity: 0,
  bass: null,
  bassGain: null,
  filter: null,
  master: null,
  lfo: null,
  lfoGain: null,
  pulseTimer: null,
};

function pulseIntervalMs(intensity: number): number {
  // Align roughly with button cycle bands: ~1200ms → ~350ms
  return 1200 - intensity * 850;
}

function schedulePulse() {
  if (!tension.running) return;
  const ctx = getCtx();
  if (!ctx) return;

  const i = tension.intensity;
  // Heartbeat / clock tick — gets brighter and denser as intensity rises
  const tickVol = 0.025 + i * 0.045;
  const tickFreq = 180 + i * 220;
  tone(tickFreq, 0.04, "square", tickVol);
  if (i > 0.45) {
    // secondary off-beat tick in the second half of the match
    setTimeout(
      () => tone(tickFreq * 1.5, 0.03, "square", tickVol * 0.55),
      pulseIntervalMs(i) * 0.5,
    );
  }
  if (i > 0.75) {
    // urgent high ping near the end
    setTimeout(
      () => tone(900 + i * 400, 0.025, "triangle", 0.03 + i * 0.02),
      pulseIntervalMs(i) * 0.25,
    );
  }

  tension.pulseTimer = setTimeout(schedulePulse, pulseIntervalMs(i));
}

/** Start looping tension bed. Safe to call multiple times. */
export async function startTensionBed(): Promise<void> {
  await unlockAudio();
  const ctx = getCtx();
  if (!ctx || tension.running) return;

  const master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 280;
  filter.Q.value = 0.8;
  filter.connect(master);

  const bassGain = ctx.createGain();
  bassGain.gain.value = 0.04;
  bassGain.connect(filter);

  const bass = ctx.createOscillator();
  bass.type = "sawtooth";
  bass.frequency.value = 55;
  bass.connect(bassGain);
  bass.start();

  // Subtle amplitude pump
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.012;
  lfoGain.connect(bassGain.gain);

  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 1.2;
  lfo.connect(lfoGain);
  lfo.start();

  tension.running = true;
  tension.intensity = 0;
  tension.bass = bass;
  tension.bassGain = bassGain;
  tension.filter = filter;
  tension.master = master;
  tension.lfo = lfo;
  tension.lfoGain = lfoGain;
  tension.pulseTimer = null;

  // Fade in
  master.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 0.6);
  schedulePulse();
}

/**
 * intensity 0..1 — map from remaining time (0 = full time, 1 = almost out).
 * Raises pitch, opens filter, speeds pulse, increases drive.
 */
export function updateTensionIntensity(intensity: number): void {
  const ctx = getCtx();
  if (!ctx || !tension.running) return;

  const i = Math.max(0, Math.min(1, intensity));
  tension.intensity = i;

  const t = ctx.currentTime;
  if (tension.bass) {
    // 55 Hz → ~90 Hz
    tension.bass.frequency.linearRampToValueAtTime(55 + i * 35, t + 0.15);
  }
  if (tension.filter) {
    // closed → open / brighter
    tension.filter.frequency.linearRampToValueAtTime(280 + i * 2200, t + 0.2);
    tension.filter.Q.linearRampToValueAtTime(0.8 + i * 4, t + 0.2);
  }
  if (tension.bassGain) {
    tension.bassGain.gain.linearRampToValueAtTime(0.04 + i * 0.05, t + 0.15);
  }
  if (tension.lfo) {
    // slow pump → rapid throb
    tension.lfo.frequency.linearRampToValueAtTime(1.2 + i * 5.5, t + 0.15);
  }
  if (tension.lfoGain) {
    tension.lfoGain.gain.linearRampToValueAtTime(0.012 + i * 0.03, t + 0.15);
  }
  if (tension.master) {
    tension.master.gain.linearRampToValueAtTime(0.55 + i * 0.25, t + 0.2);
  }
}

/** Stop bed and clear pulse scheduler. */
export function stopTensionBed(): void {
  const ctx = getCtx();
  if (tension.pulseTimer) {
    clearTimeout(tension.pulseTimer);
    tension.pulseTimer = null;
  }
  if (!tension.running) return;

  const t = ctx?.currentTime ?? 0;
  if (tension.master && ctx) {
    try {
      tension.master.gain.cancelScheduledValues(t);
      tension.master.gain.setValueAtTime(tension.master.gain.value, t);
      tension.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    } catch {
      // ignore
    }
  }

  const stopAt = (t + 0.3) * 1000;
  const bass = tension.bass;
  const lfo = tension.lfo;
  const master = tension.master;

  setTimeout(() => {
    try {
      bass?.stop();
    } catch {
      /* */
    }
    try {
      lfo?.stop();
    } catch {
      /* */
    }
    try {
      master?.disconnect();
    } catch {
      /* */
    }
  }, 320);

  tension.running = false;
  tension.bass = null;
  tension.bassGain = null;
  tension.filter = null;
  tension.master = null;
  tension.lfo = null;
  tension.lfoGain = null;
}
