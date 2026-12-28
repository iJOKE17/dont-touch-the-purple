/**
 * Lightweight synthesized SFX + chiptune BGM via Web Audio API (no asset files).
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

// ─── Chiptune BGM (background during play) ─────────────────────────────────
// Square-wave arpeggio that speeds up with intensity (0 = calm, 1 = frantic).

/** C major-ish arcade riff (Hz) — bright mid range, no muddy bass. */
const CHIP_PATTERN = [
  523.25, // C5
  659.25, // E5
  783.99, // G5
  1046.5, // C6
  783.99, // G5
  659.25, // E5
  587.33, // D5
  659.25, // E5
];

/** Second-half urgency pattern (slightly higher / denser feel). */
const CHIP_PATTERN_HOT = [
  659.25, // E5
  783.99, // G5
  987.77, // B5
  1318.5, // E6
  987.77,
  783.99,
  880.0, // A5
  987.77,
];

interface ChipState {
  running: boolean;
  intensity: number;
  step: number;
  timer: ReturnType<typeof setTimeout> | null;
  master: GainNode | null;
}

const chip: ChipState = {
  running: false,
  intensity: 0,
  step: 0,
  timer: null,
  master: null,
};

function stepIntervalMs(intensity: number): number {
  // Early ~220ms/note → late ~95ms/note (arcade urgency)
  return 220 - intensity * 125;
}

function noteVolume(intensity: number): number {
  return 0.035 + intensity * 0.03;
}

function noteDurationSec(intensity: number): number {
  // Shorter notes when faster so they don't smear
  return Math.max(0.05, 0.11 - intensity * 0.04);
}

function playChipNote() {
  if (!chip.running) return;
  const ctx = getCtx();
  if (!ctx || !chip.master) return;

  const i = chip.intensity;
  const pattern = i > 0.55 ? CHIP_PATTERN_HOT : CHIP_PATTERN;
  const freq = pattern[chip.step % pattern.length];
  // Mild transpose up as intensity rises
  const f = freq * (1 + i * 0.12);
  const dur = noteDurationSec(i);
  const vol = noteVolume(i);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(f, ctx.currentTime);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(chip.master);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + dur + 0.02);

  // Soft octave sparkle on hot intensity
  if (i > 0.7) {
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(f * 2, ctx.currentTime);
    gain2.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(vol * 0.35, ctx.currentTime + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur * 0.7);
    osc2.connect(gain2);
    gain2.connect(chip.master);
    osc2.start(ctx.currentTime);
    osc2.stop(ctx.currentTime + dur);
  }

  chip.step += 1;
  chip.timer = setTimeout(playChipNote, stepIntervalMs(i));
}

/** Start looping chiptune bed. Safe to call multiple times. */
export async function startTensionBed(): Promise<void> {
  await unlockAudio();
  const ctx = getCtx();
  if (!ctx || chip.running) return;

  const master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);

  chip.running = true;
  chip.intensity = 0;
  chip.step = 0;
  chip.master = master;
  chip.timer = null;

  master.gain.exponentialRampToValueAtTime(0.85, ctx.currentTime + 0.35);
  playChipNote();
}

/**
 * intensity 0..1 — from remaining time (0 = full time, 1 = almost out).
 * Speeds arpeggio, raises pitch slightly, switches to hotter pattern.
 */
export function updateTensionIntensity(intensity: number): void {
  if (!chip.running) return;
  chip.intensity = Math.max(0, Math.min(1, intensity));
}

/** Stop chiptune and clear scheduler. */
export function stopTensionBed(): void {
  if (chip.timer) {
    clearTimeout(chip.timer);
    chip.timer = null;
  }
  if (!chip.running) return;

  const ctx = getCtx();
  const t = ctx?.currentTime ?? 0;
  if (chip.master && ctx) {
    try {
      chip.master.gain.cancelScheduledValues(t);
      chip.master.gain.setValueAtTime(
        Math.max(0.0001, chip.master.gain.value),
        t,
      );
      chip.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    } catch {
      // ignore
    }
  }

  const master = chip.master;
  setTimeout(() => {
    try {
      master?.disconnect();
    } catch {
      /* */
    }
  }, 280);

  chip.running = false;
  chip.master = null;
  chip.step = 0;
  chip.intensity = 0;
}
