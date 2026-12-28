"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const SOUND_KEY = "dttp_sound_enabled";
const HAPTIC_KEY = "dttp_haptic_enabled";

function readBool(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  const raw = localStorage.getItem(key);
  if (raw === null) return fallback;
  return raw === "1" || raw === "true";
}

interface SettingsContextValue {
  soundEnabled: boolean;
  hapticEnabled: boolean;
  setSoundEnabled: (value: boolean) => void;
  setHapticEnabled: (value: boolean) => void;
  toggleSound: () => void;
  toggleHaptic: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundState] = useState(true);
  const [hapticEnabled, setHapticState] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSoundState(readBool(SOUND_KEY, true));
    setHapticState(readBool(HAPTIC_KEY, true));
    setReady(true);
  }, []);

  const setSoundEnabled = useCallback((value: boolean) => {
    setSoundState(value);
    localStorage.setItem(SOUND_KEY, value ? "1" : "0");
  }, []);

  const setHapticEnabled = useCallback((value: boolean) => {
    setHapticState(value);
    localStorage.setItem(HAPTIC_KEY, value ? "1" : "0");
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled(!soundEnabled);
  }, [soundEnabled, setSoundEnabled]);

  const toggleHaptic = useCallback(() => {
    setHapticEnabled(!hapticEnabled);
  }, [hapticEnabled, setHapticEnabled]);

  // Avoid hydration mismatch: still render children with defaults until mounted
  void ready;

  return (
    <SettingsContext.Provider
      value={{
        soundEnabled,
        hapticEnabled,
        setSoundEnabled,
        setHapticEnabled,
        toggleSound,
        toggleHaptic,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within a SettingsProvider");
  return ctx;
}
