/** Shared helpers for guest (unauthenticated) high-score persistence. */

export const GUEST_HS_KEY = "guest_high_score";

export function readGuestHighScore(): number {
  if (typeof window === "undefined") return 0;
  const saved = localStorage.getItem(GUEST_HS_KEY);
  if (!saved) return 0;
  const n = parseInt(saved, 10);
  return Number.isNaN(n) ? 0 : Math.max(0, n);
}

export function writeGuestHighScore(score: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(GUEST_HS_KEY, String(Math.max(0, score)));
}

export function clearGuestHighScore(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(GUEST_HS_KEY);
}
