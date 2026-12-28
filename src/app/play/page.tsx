"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { GAME_DURATION } from "@/types/game";
import { randomButtons } from "@/context/GameContext";
import { useGame } from "@/context/GameContext";
import { useSettings } from "@/context/SettingsContext";
import GamePlay from "@/components/screens/GamePlay";
import { useGameFeedback } from "@/hooks/useGameFeedback";
import {
  startTensionBed,
  updateTensionIntensity,
  stopTensionBed,
} from "@/lib/sound";

function getColorInterval(timeRemaining: number): number {
  if (timeRemaining > 25) return 1200;
  if (timeRemaining > 20) return 1100;
  if (timeRemaining > 15) return 1000;
  return 800;
}

export default function PlayPage() {
  const router = useRouter();
  const { score, setScore, stats, setStats, buttons, setButtons, leaderboard } =
    useGame();
  const { soundEnabled } = useSettings();
  const { feedback, unlockAudio } = useGameFeedback();

  const [timeRemaining, setTimeRemaining] = useState(GAME_DURATION);
  const timeRemainingRef = useRef(timeRemaining);

  useEffect(() => {
    timeRemainingRef.current = timeRemaining;
  }, [timeRemaining]);

  // Tension bed: start when sound on, stop on unmount / mute
  useEffect(() => {
    let cancelled = false;

    async function boot() {
      await unlockAudio();
      if (cancelled || !soundEnabled) return;
      await startTensionBed();
      if (cancelled) {
        stopTensionBed();
        return;
      }
      const intensity =
        1 - timeRemainingRef.current / GAME_DURATION;
      updateTensionIntensity(Math.max(0, Math.min(1, intensity)));
    }

    if (soundEnabled) {
      void boot();
    } else {
      stopTensionBed();
    }

    return () => {
      cancelled = true;
      stopTensionBed();
    };
    // only react to sound toggle / mount — intensity updated below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundEnabled, unlockAudio]);

  // Drive intensity from remaining time (same curve as button speed-up)
  useEffect(() => {
    if (!soundEnabled) return;
    const intensity = 1 - timeRemaining / GAME_DURATION;
    updateTensionIntensity(Math.max(0, Math.min(1, intensity)));
  }, [timeRemaining, soundEnabled]);

  // Speed up button color cycling as time runs out
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    function scheduleNext() {
      const interval = getColorInterval(timeRemainingRef.current);
      timeoutId = setTimeout(() => {
        setButtons(randomButtons());
        scheduleNext();
      }, interval);
    }

    scheduleNext();

    return () => clearTimeout(timeoutId);
  }, [setButtons]);

  useEffect(() => {
    if (timeRemaining <= 0) {
      stopTensionBed();
      router.push("/gameover");
    }
  }, [timeRemaining, router]);

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 0.1));
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const handleButtonPress = useCallback(
    (index: number) => {
      const state = buttons[index];

      if (state === "default" || state === "pressed") return;

      if (state === "purple") {
        setScore((s) => Math.max(0, s - 3));
        setStats((s) => ({ ...s, purpleTaps: s.purpleTaps + 1 }));
        feedback("purple");
      } else if (state === "rainbow") {
        setScore((s) => s + 5);
        setStats((s) => ({ ...s, correctTaps: s.correctTaps + 1 }));
        feedback("rainbow");
      } else {
        setScore((s) => s + 1);
        setStats((s) => ({ ...s, correctTaps: s.correctTaps + 1 }));
        feedback("correct");
      }

      setButtons((prev) => {
        const next = [...prev];
        next[index] = "pressed";
        return next;
      });
    },
    [buttons, setScore, setStats, setButtons, feedback],
  );

  return (
    <main className="h-full pt-12 pb-10 relative">
      <GamePlay
        score={score}
        timeRemaining={timeRemaining}
        buttons={buttons}
        leaderboard={leaderboard}
        onButtonPress={handleButtonPress}
      />
    </main>
  );
}
