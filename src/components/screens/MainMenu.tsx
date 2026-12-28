"use client";

import NeonButton from "@/components/ui/NeonButton";
import { useUI } from "@/context/UIContext";
import { unlockAudio } from "@/lib/sound";

interface MainMenuProps {
  highScore: number;
  onStart: () => void;
}

export default function MainMenu({ highScore, onStart }: MainMenuProps) {
  const { openModal } = useUI();

  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 px-6">
      {/* Logo */}
      <div className="flex flex-col items-center gap-1">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-widest text-white glow-text-white">
          Don&apos;t Touch
        </h1>
        <h2 className="text-5xl md:text-8xl font-black uppercase tracking-wider text-[#BF00FF] glow-text-purple pulse-glow text-center">
          The Purple
        </h2>
      </div>

      {/* High Score */}
      <div className="px-6 py-2 rounded-full border border-[#08F7FE]/40 bg-black/30">
        <span className="text-sm md:text-lg font-bold tracking-widest text-white uppercase">
          Best: {highScore.toLocaleString("en-US")} PTS
        </span>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-3">
        <NeonButton
          label="Tap to Start"
          color="green"
          onClick={() => {
            void unlockAudio();
            onStart();
          }}
          className="text-lg md:text-xl"
        />
        <NeonButton
          label="How to Play"
          color="gray"
          onClick={() => openModal("info")}
          className="text-sm md:text-base"
        />
      </div>
    </div>
  );
}
