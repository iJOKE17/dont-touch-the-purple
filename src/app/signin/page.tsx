"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithGoogle,
  signInWithFacebook,
  signInWithGithub,
  signInWithEmail,
  signUpWithEmail,
  getAuthErrorMessage,
} from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import GoogleIcon from "@/components/icon/GoogleIcon";
import FacebookIcon from "@/components/icon/FacebookIcon";
import GithubAuthIcon from "@/components/icon/GithubAuthIcon";
import { isInAppBrowser, openInExternalBrowser } from "@/utils/browser";

type AuthMode = "signin" | "signup";
type OAuthProvider = "google" | "facebook" | "github";

export default function SignInPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [inAppBrowser, setInAppBrowser] = useState(false);
  const [copied, setCopied] = useState(false);

  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    setInAppBrowser(isInAppBrowser());
  }, []);

  useEffect(() => {
    if (!loading && user) {
      router.push("/");
    }
  }, [user, loading, router]);

  async function handleOAuth(provider: OAuthProvider) {
    setError(null);
    setBusy(true);
    try {
      if (provider === "google") await signInWithGoogle();
      else if (provider === "facebook") await signInWithFacebook();
      else await signInWithGithub();
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setBusy(false);
    }
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        await signUpWithEmail(email.trim(), password, displayName);
      } else {
        await signInWithEmail(email.trim(), password);
      }
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setBusy(false);
    }
  }

  function handleOpenInBrowser() {
    openInExternalBrowser(window.location.href);
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const oauthBlocked = inAppBrowser;

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-6 overflow-y-auto py-8">
      <div className="w-full max-w-md bg-black/40 backdrop-blur-sm rounded-xl border border-[#08F7FE]/30 p-6 flex flex-col items-center gap-5">
        <h2 className="text-sm md:text-base font-bold uppercase tracking-widest text-[#08F7FE] glow-text-blue text-center">
          Sign in to save your score
        </h2>

        {/* Email / password form — works in WebView too */}
        <form onSubmit={handleEmailSubmit} className="w-full flex flex-col gap-3">
          {mode === "signup" && (
            <input
              type="text"
              autoComplete="name"
              placeholder="Display name (optional)"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#08F7FE]/60"
            />
          )}
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#08F7FE]/60"
          />
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#08F7FE]/60"
          />
          <button
            type="submit"
            disabled={busy}
            className="
              w-full px-6 py-3 rounded-xl font-bold uppercase tracking-wider text-sm
              bg-[#08F7FE] text-black cursor-pointer
              transition-all duration-150
              hover:brightness-90 active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            {busy
              ? mode === "signup"
                ? "Creating account…"
                : "Signing in…"
              : mode === "signup"
                ? "Create account"
                : "Sign in with Email"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === "signin" ? "signup" : "signin"));
            setError(null);
          }}
          className="text-xs text-white/50 hover:text-white/80 transition-colors cursor-pointer"
        >
          {mode === "signin"
            ? "Need an account? Sign up"
            : "Already have an account? Sign in"}
        </button>

        <div className="w-full flex items-center gap-3">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-[10px] uppercase tracking-widest text-white/30">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* OAuth providers */}
        {oauthBlocked ? (
          <div className="w-full flex flex-col gap-3">
            <p className="text-xs text-white/50 text-center leading-relaxed">
              Google, Facebook, and GitHub sign-in need a full browser.
              Open this page in Chrome or Safari, or use email above.
            </p>
            <button
              type="button"
              onClick={handleOpenInBrowser}
              className="
                w-full px-6 py-3 rounded-xl font-bold uppercase tracking-wider text-sm
                bg-[#FE53BB] text-black cursor-pointer
                transition-all duration-150 hover:brightness-90 active:scale-95
              "
            >
              Open in Browser
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="
                w-full px-6 py-2.5 rounded-xl font-bold uppercase tracking-wider text-xs
                border border-white/20 text-white/70 cursor-pointer
                transition-all duration-150 hover:border-white/40 hover:text-white active:scale-95
              "
            >
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleOAuth("google")}
              disabled={busy}
              className="
                w-full flex items-center justify-center gap-3
                px-6 py-3 rounded-xl font-bold uppercase tracking-wider text-sm
                bg-white text-[#1A1A1A] cursor-pointer
                transition-all duration-150 hover:brightness-90 active:scale-95
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => handleOAuth("facebook")}
              disabled={busy}
              className="
                w-full flex items-center justify-center gap-3
                px-6 py-3 rounded-xl font-bold uppercase tracking-wider text-sm
                bg-[#1877F2] text-white cursor-pointer
                transition-all duration-150 hover:brightness-90 active:scale-95
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              <FacebookIcon />
              Continue with Facebook
            </button>

            <button
              type="button"
              onClick={() => handleOAuth("github")}
              disabled={busy}
              className="
                w-full flex items-center justify-center gap-3
                px-6 py-3 rounded-xl font-bold uppercase tracking-wider text-sm
                bg-[#24292F] text-white border border-white/10 cursor-pointer
                transition-all duration-150 hover:brightness-125 active:scale-95
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              <GithubAuthIcon />
              Continue with GitHub
            </button>
          </div>
        )}

        {error && (
          <p className="text-xs text-[#FF3131] text-center leading-relaxed">{error}</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => router.push("/")}
        className="text-xs uppercase tracking-widest text-white/40 hover:text-white/70 transition-colors cursor-pointer"
      >
        ← Back to game
      </button>
    </div>
  );
}
