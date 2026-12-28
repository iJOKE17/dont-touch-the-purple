"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/context/GameContext";
import { useAuth } from "@/context/AuthContext";
import { submitScore } from "@/lib/firebase";
import { writeGuestHighScore } from "@/lib/guestScore";
import GameOver from "@/components/screens/GameOver";
import { useGameFeedback } from "@/hooks/useGameFeedback";

export default function GameOverPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    score,
    highScore,
    setHighScore,
    stats,
    fetchLeaderboard,
    startGame,
    goToMenu,
  } = useGame();
  const { feedback } = useGameFeedback();

  const isNewBest = score > highScore;
  const scoreSavedRef = useRef(false);
  const sfxPlayedRef = useRef(false);

  // SFX once when landing on game over
  useEffect(() => {
    if (sfxPlayedRef.current) return;
    sfxPlayedRef.current = true;
    feedback(isNewBest ? "best" : "gameover");
  }, [feedback, isNewBest]);

  // Update personal best; persist to localStorage for guests
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      if (!user) {
        writeGuestHighScore(score);
      }
    }
  }, [score, highScore, setHighScore, user]);

  // Submit score to leaderboard for logged-in users (once per game-over visit)
  useEffect(() => {
    if (user && !scoreSavedRef.current) {
      scoreSavedRef.current = true;
      const name = user.displayName ?? user.email ?? "Player";
      submitScore(name, score, user.uid)
        .then(() => fetchLeaderboard())
        .catch(console.error);
    }
  }, [user, score, fetchLeaderboard]);

  return (
    <main className="h-full relative">
      <GameOver
        score={score}
        isNewBest={isNewBest}
        stats={stats}
        isLoggedIn={!!user}
        onPlayAgain={startGame}
        onMainMenu={goToMenu}
        onSignIn={() => router.push("/signin")}
      />
    </main>
  );
}
