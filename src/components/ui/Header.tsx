"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import CrownIcon from "@/components/icon/CrownIcon";
import InfoIcon from "@/components/icon/InfoIcon";
import CogIcon from "@/components/icon/CogIcon";
import UserIcon from "@/components/icon/UserIcon";
import { useUI } from "@/context/UIContext";
import LeaderboardModal from "@/components/modals/LeaderboardModal";
import SettingsModal from "@/components/modals/SettingsModal";
import HowToPlayModal from "@/components/modals/HowToPlayModal";

export default function Header() {
  const router = useRouter();
  const { activeModal, openModal, closeModal } = useUI();

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 h-12 bg-[#111]/90 backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center">
            <div className="flex flex-col justify-center items-start leading-none">
              <span className="text-[8px] font-extrabold uppercase tracking-tight text-white glow-text-white select-none">
                Don&apos;t Touch
              </span>
              <span className="text-[10px] font-black uppercase tracking-tight text-[#BF00FF] glow-text-purple select-none">
                The Purple
              </span>
            </div>
          </Link>

          <button
            type="button"
            aria-label="Leaderboard"
            onClick={() => openModal("leaderboard")}
            className="flex items-center justify-center w-6 h-6 rounded-md text-white/40 hover:text-[#FFF01F] transition-colors cursor-pointer"
          >
            <CrownIcon />
          </button>

          <button
            type="button"
            aria-label="How to play"
            onClick={() => openModal("info")}
            className="flex items-center justify-center w-6 h-6 rounded-md text-white/40 hover:text-[#08F7FE] transition-colors cursor-pointer"
          >
            <InfoIcon />
          </button>

          <button
            type="button"
            aria-label="Settings"
            onClick={() => openModal("settings")}
            className="flex items-center justify-center w-6 h-6 rounded-md text-white/40 hover:text-white/80 transition-colors cursor-pointer"
          >
            <CogIcon />
          </button>
        </div>

        <button
          type="button"
          aria-label="Profile"
          onClick={() => router.push("/profile")}
          className="flex items-center justify-center w-6 h-6 text-white/50 hover:text-white/90 transition-colors cursor-pointer"
        >
          <UserIcon />
        </button>
      </header>

      {activeModal === "leaderboard" && (
        <LeaderboardModal onClose={closeModal} />
      )}
      {activeModal === "settings" && <SettingsModal onClose={closeModal} />}
      {activeModal === "info" && <HowToPlayModal onClose={closeModal} />}
    </>
  );
}
