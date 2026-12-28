"use client";

import { useEffect } from "react";
import MainMenu from "@/components/screens/MainMenu";
import { useGame } from "@/context/GameContext";

export default function Home() {
  const { highScore, fetchLeaderboard, startGame } = useGame();

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  return (
    <main className="h-full relative">
      <MainMenu highScore={highScore} onStart={startGame} />
    </main>
  );
}
