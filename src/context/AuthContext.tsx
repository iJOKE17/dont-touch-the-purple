"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  auth,
  onAuthStateChanged,
  submitScore,
  getHighScore,
  User,
} from "@/lib/firebase";
import {
  readGuestHighScore,
  clearGuestHighScore,
} from "@/lib/guestScore";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        const guestScore = readGuestHighScore();
        if (guestScore > 0) {
          try {
            const cloudHs = await getHighScore(u.uid);
            // Only write to Firestore when guest best beats cloud best
            if (guestScore > cloudHs) {
              await submitScore(
                u.displayName || u.email || "Player",
                guestScore,
                u.uid,
              );
            }
            // Clear only after a successful check/submit so a network
            // failure does not wipe the guest score permanently.
            clearGuestHighScore();
          } catch (err) {
            console.error("Failed to migrate guest score:", err);
            // Keep localStorage so migration can retry on next login/session.
          }
        }
      }
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
