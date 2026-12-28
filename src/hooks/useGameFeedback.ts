"use client";

import { useCallback } from "react";
import { useSettings } from "@/context/SettingsContext";
import { playSfx, haptic, unlockAudio, SfxKind } from "@/lib/sound";

/**
 * Plays SFX / haptics only when the matching setting is enabled.
 * Always attempts to unlock AudioContext on call (safe no-op if already running).
 */
export function useGameFeedback() {
  const { soundEnabled, hapticEnabled } = useSettings();

  const feedback = useCallback(
    (kind: SfxKind) => {
      void unlockAudio();

      if (soundEnabled) {
        playSfx(kind);
      }

      if (hapticEnabled) {
        if (kind === "purple") haptic([30, 40, 30]);
        else if (kind === "rainbow") haptic([10, 30, 10, 30, 10]);
        else if (kind === "gameover") haptic([40, 60, 40]);
        else if (kind === "best") haptic([15, 20, 15, 20, 15]);
        else if (kind === "correct") haptic(10);
        else haptic(8);
      }
    },
    [soundEnabled, hapticEnabled],
  );

  return { feedback, unlockAudio };
}
