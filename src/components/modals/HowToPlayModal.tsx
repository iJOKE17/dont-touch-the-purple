"use client";

import Modal from "@/components/ui/Modal";

interface HowToPlayModalProps {
  onClose: () => void;
}

const RULES = [
  {
    color: "#39FF14",
    title: "Tap colored buttons",
    body: "Orange, green, yellow, and blue give +1 point each.",
  },
  {
    color: "#FFF01F",
    title: "Rainbow bonus",
    body: "Rare rainbow buttons are worth +5 points — grab them fast.",
  },
  {
    color: "#BF00FF",
    title: "Don't touch the purple",
    body: "Purple buttons cost −3 points. Avoid them at all costs.",
  },
  {
    color: "#08F7FE",
    title: "Beat the clock",
    body: "You have 30 seconds. Buttons change faster as time runs out.",
  },
  {
    color: "#FF6B00",
    title: "Save your score",
    body: "Play as a guest anytime. Sign in to climb the global leaderboard.",
  },
];

export default function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  return (
    <Modal title="How to Play" titleColor="#08F7FE" onClose={onClose}>
      <ul className="flex flex-col gap-3">
        {RULES.map((rule) => (
          <li
            key={rule.title}
            className="px-3 py-3 rounded-lg bg-black/40 border border-white/5"
          >
            <p
              className="text-xs font-black uppercase tracking-wider mb-1"
              style={{ color: rule.color }}
            >
              {rule.title}
            </p>
            <p className="text-xs text-white/70 leading-relaxed">{rule.body}</p>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
