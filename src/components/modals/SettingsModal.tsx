"use client";

import Modal from "@/components/ui/Modal";
import { useSettings } from "@/context/SettingsContext";
import { playSfx, unlockAudio, haptic } from "@/lib/sound";

interface SettingsModalProps {
  onClose: () => void;
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-3 py-3 rounded-lg bg-black/40 border border-white/5">
      <div className="min-w-0">
        <p className="text-sm font-bold text-white uppercase tracking-wider">{label}</p>
        <p className="text-[10px] text-white/40 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`
          relative shrink-0 w-12 h-7 rounded-full transition-colors cursor-pointer
          ${checked ? "bg-[#39FF14]/80" : "bg-white/15"}
        `}
      >
        <span
          className={`
            absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform
            ${checked ? "translate-x-5" : "translate-x-0"}
          `}
        />
      </button>
    </div>
  );
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const { soundEnabled, hapticEnabled, setSoundEnabled, setHapticEnabled } =
    useSettings();

  return (
    <Modal title="Settings" titleColor="#08F7FE" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <Toggle
          label="Sound"
          description="Gameplay blips (correct, purple, rainbow, game over)"
          checked={soundEnabled}
          onChange={(value) => {
            setSoundEnabled(value);
            if (value) {
              void unlockAudio();
              playSfx("ui");
            }
          }}
        />
        <Toggle
          label="Haptics"
          description="Vibration feedback on supported devices"
          checked={hapticEnabled}
          onChange={(value) => {
            setHapticEnabled(value);
            if (value) haptic(15);
          }}
        />
      </div>
      <p className="mt-4 text-[10px] text-white/30 text-center tracking-wider">
        Preferences are saved on this device
      </p>
    </Modal>
  );
}
