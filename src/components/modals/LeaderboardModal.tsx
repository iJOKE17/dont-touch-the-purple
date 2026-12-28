"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { useGame } from "@/context/GameContext";

interface LeaderboardModalProps {
  onClose: () => void;
}

export default function LeaderboardModal({ onClose }: LeaderboardModalProps) {
  const { leaderboard, fetchLeaderboard } = useGame();
  const [loading, setLoading] = useState(leaderboard.length === 0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchLeaderboard().finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchLeaderboard]);

  return (
    <Modal title="Leaderboard" titleColor="#FFF01F" onClose={onClose}>
      {loading && leaderboard.length === 0 ? (
        <p className="text-xs text-white/40 text-center tracking-wider uppercase py-6">
          Loading scores…
        </p>
      ) : leaderboard.length === 0 ? (
        <p className="text-xs text-white/40 text-center tracking-wider uppercase py-6">
          No scores yet — be the first!
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {leaderboard.slice(0, 10).map((entry, i) => {
            const rank = i + 1;
            const medal =
              rank === 1 ? "text-[#FFF01F]" : rank === 2 ? "text-white/80" : rank === 3 ? "text-[#FF6B00]" : "text-white/50";
            return (
              <li
                key={`${entry.name}-${entry.score}-${entry.timestamp ?? rank}`}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-black/40 border border-white/5"
              >
                <span className={`w-6 text-center text-xs font-black ${medal}`}>
                  {rank}
                </span>
                <span className="flex-1 truncate text-sm font-bold text-white">
                  {entry.name || "Player"}
                </span>
                <span className="text-sm font-black text-[#39FF14] tabular-nums">
                  {entry.score.toLocaleString()}
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-4 text-[10px] text-white/30 text-center tracking-wider uppercase">
        Sign in to appear on the global board
      </p>
    </Modal>
  );
}
