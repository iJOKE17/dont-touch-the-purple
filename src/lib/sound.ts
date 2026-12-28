/**
 * Lightweight synthesized SFX via Web Audio API (no asset files).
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
      // short bright blip
      tone(880, 0.07, "square", 0.07);
      tone(1320, 0.05, "square", 0.04);
      break;
    case "rainbow":
      // ascending arpeggio
      tone(523, 0.06, "triangle", 0.07);
      setTimeout(() => tone(659, 0.06, "triangle", 0.07), 50);
      setTimeout(() => tone(784, 0.06, "triangle", 0.07), 100);
      setTimeout(() => tone(1047, 0.1, "triangle", 0.08), 150);
      break;
    case "purple":
      // low buzz / fail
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
