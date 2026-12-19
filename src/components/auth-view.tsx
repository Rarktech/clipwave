"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { btn, inputCls } from "@/components/brand-styles";
import { BRAND_NAME } from "@/lib/brand";
import { browserClient } from "@/lib/supabase/client";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { authMessage, cacheUser, homeFor, safeNext } from "@/lib/auth-client";
import { nairaFull } from "@/lib/format";
import type { User } from "@supabase/supabase-js";

type Mode = "signup" | "login";

// Password sign-in is only for test accounts made by hand (real accounts have no password).
// It shows when running locally, or anywhere NEXT_PUBLIC_PASSWORD_LOGIN=1 is set.
const PASSWORD_LOGIN = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_PASSWORD_LOGIN === "1";

export function AuthView({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [step, setStep] = useState<"start" | "code">("start");
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [withPassword, setWithPassword] = useState(false);
  const [password, setPassword] = useState("");
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const validEmail = /^\S+@\S+\.\S{2,}$/.test(email.trim());
  const mail = email.trim().toLowerCase();

  // A failed Google round trip comes back with ?error=
  useEffect(() => { if (params.get("error")) setError("Sign-in didn't finish. Please try again."); }, [params]);

  const sendCode = async () => {
    setTried(true);
    setError("");
    if (!validEmail) return;
    setBusy(true);
    // Log in never creates accounts; sign-up does (and also signs in an existing account).
    const { error } = await browserClient().auth.signInWithOtp({ email: mail, options: { shouldCreateUser: mode === "signup" } });
    setBusy(false);
    if (error) return setError(authMessage(error));
    setStep("code");
  };

  const google = async () => {
    setError("");
    // Supabase shows a bare error page if Google isn't enabled, so check first.
    const settings = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } }).then((r) => r.json()).catch(() => null);
    if (!settings?.external?.google) return setError("Google sign-in isn't switched on yet. Use your email for now.");
    const back = new URL("/auth/callback", location.origin);
    if (next) back.searchParams.set("next", next);
    const { error } = await browserClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: back.toString() } });
    if (error) setError(authMessage(error));
  };

  // Signed in: go back where they came from, or to onboarding / their home
  const land = (user: User) => {
    cacheUser(user);
    const home = homeFor(user);
    router.replace(home === "/onboarding" ? home : next ?? home);
    router.refresh();
  };

  const finish = async (code: string) => {
    const { data, error } = await browserClient().auth.verifyOtp({ email: mail, token: code, type: "email" });
    if (error || !data.user) return authMessage(error) || "Something went wrong. Please try again.";
    land(data.user);
    return "";
  };

  const passwordLogin = async () => {
    setTried(true);
    setError("");
    if (!validEmail || !password) return;
    setBusy(true);
    const { data, error } = await browserClient().auth.signInWithPassword({ email: mail, password });
    setBusy(false);
    if (error || !data.user) return setError(error?.code === "invalid_credentials" ? "That email and password don't match." : authMessage(error) || "Something went wrong. Please try again.");
    land(data.user);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Link href="/discover" className="flex items-center gap-2 self-start">
          <span className="badge-accent grid size-7 place-items-center rounded-lg text-sm font-bold text-white">{BRAND_NAME[0]}</span>
          <span className="font-semibold text-page-text tracking-display">{BRAND_NAME}</span>
        </Link>

        <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center gap-6 py-10">
          {step === "start" ? (
            <>
              <div className="flex flex-col gap-2">
                <h1 className="text-[28px] font-semibold leading-tight text-page-text tracking-display">
                  {mode === "signup" ? "Get paid for your clips" : "Welcome back"}
                </h1>
                <p className="text-sm text-page-text-muted">
                  {mode === "signup" ? "Create an account to join campaigns, or to run your own." : `Log in to ${BRAND_NAME} to see your campaigns and earnings.`}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button onClick={google} className="flex h-11 items-center justify-center gap-2.5 rounded-full border border-fg/10 bg-card-bg text-sm font-medium text-page-text transition-colors hover:bg-fg/[0.04]">
                  <GoogleG /> Continue with Google
                </button>

                <div className="flex items-center gap-3 text-xs text-page-text-muted">
                  <span className="h-px flex-1 bg-fg/10" />or<span className="h-px flex-1 bg-fg/10" />
                </div>

                <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (withPassword) passwordLogin(); else sendCode(); }} noValidate>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-medium text-page-text">Email</span>
                    <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={`${inputCls} h-11`} aria-invalid={tried && !validEmail} />
                    {tried && !validEmail && <span className="text-xs text-[#dc2626] dark:text-[#f87171]">Enter a valid email address.</span>}
                  </label>
                  {withPassword && (
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[13px] font-medium text-page-text">Password</span>
                      <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} h-11`} aria-invalid={tried && !password} />
                      {tried && !password && <span className="text-xs text-[#dc2626] dark:text-[#f87171]">Enter your password.</span>}
                    </label>
                  )}
                  {error && <p role="alert" className="text-xs text-[#dc2626] dark:text-[#f87171]">{error}{error.startsWith("No account") && <> <Link href="/signup" className="font-medium underline">Sign up</Link></>}</p>}
                  <button type="submit" disabled={busy} className={`${btn.primary} h-11`}>
                    {withPassword ? (busy ? "Logging in…" : "Log in") : busy ? "Sending code…" : "Continue with email"}
                  </button>
                </form>
                <p className="text-center text-xs text-page-text-muted">
                  {withPassword ? "For test accounts only." : <>We&apos;ll email you a 6-digit code. No password needed.</>}
                  {mode === "login" && PASSWORD_LOGIN && (
                    <>
                      {" "}
                      <button type="button" onClick={() => { setWithPassword(!withPassword); setError(""); setTried(false); }} className="font-medium text-page-text underline-offset-2 hover:underline">
                        {withPassword ? "Use an email code" : "Use a password instead"}
                      </button>
                    </>
                  )}
                </p>
              </div>

              <p className="text-center text-sm text-page-text-muted">
                {mode === "signup" ? "Already have an account? " : "New here? "}
                <Link href={mode === "signup" ? "/login" : "/signup"} className="font-medium text-accent-700 hover:underline dark:text-accent-400">
                  {mode === "signup" ? "Log in" : "Create an account"}
                </Link>
              </p>
            </>
          ) : (
            <CodeStep email={mail} onBack={() => setStep("start")} onVerify={finish} onResend={async () => { const { error } = await browserClient().auth.signInWithOtp({ email: mail, options: { shouldCreateUser: mode === "signup" } }); return error ? authMessage(error) : ""; }} />
          )}

          <p className="text-center text-[11px] leading-relaxed text-page-text-muted">
            By continuing you agree to the {BRAND_NAME} Terms and Privacy Policy, and confirm you&apos;re 18 or older.
          </p>
        </div>
      </div>

      <Showcase />
    </div>
  );
}

function CodeStep({ email, onBack, onVerify, onResend }: { email: string; onBack: () => void; onVerify: (code: string) => Promise<string>; onResend: () => Promise<string> }) {
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [wait, setWait] = useState(30);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { refs.current[0]?.focus(); }, []);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const fill = (start: number, text: string) => {
    const chars = text.replace(/\D/g, "").slice(0, 6 - start).split("");
    if (!chars.length) return;
    const next = [...digits];
    chars.forEach((c, k) => (next[start + k] = c));
    setDigits(next);
    refs.current[Math.min(5, start + chars.length)]?.focus();
    if (next.every(Boolean)) verify(next.join(""));
  };
  const verify = async (code = digits.join("")) => {
    setVerifying(true);
    setError("");
    const err = await onVerify(code);
    if (err) {
      setError(err);
      setVerifying(false);
      setDigits(Array(6).fill(""));
      setTimeout(() => refs.current[0]?.focus());
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-semibold leading-tight text-page-text tracking-display">Check your email</h1>
        <p className="text-sm text-page-text-muted">
          We sent a 6-digit code to <span className="font-medium text-page-text">{email}</span>. It expires in 10 minutes.
        </p>
      </div>
      <div className="flex justify-between gap-2" role="group" aria-label="6-digit code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1}`}
            maxLength={6}
            disabled={verifying}
            onChange={(e) => fill(i, e.target.value)}
            onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData.getData("text")); }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) {
                const next = [...digits]; next[i - 1] = ""; setDigits(next); refs.current[i - 1]?.focus();
              } else if (e.key === "Backspace") {
                const next = [...digits]; next[i] = ""; setDigits(next);
              } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
              else if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
            }}
            className={`h-14 w-full min-w-0 rounded-xl border bg-fg/[0.03] text-center text-xl font-semibold text-page-text outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/25 disabled:opacity-60 ${d ? "border-accent/50" : "border-fg/[0.08]"}`}
          />
        ))}
      </div>
      {error && <p role="alert" className="-mt-3 text-xs text-[#dc2626] dark:text-[#f87171]">{error}</p>}
      <button disabled={!digits.every(Boolean) || verifying} onClick={() => verify()} className={`${btn.primary} h-11`}>{verifying ? "Checking…" : "Verify"}</button>
      <div className="flex items-center justify-between text-sm">
        <button onClick={onBack} className="font-medium text-page-text-muted hover:text-page-text">Use a different email</button>
        <button disabled={wait > 0} onClick={async () => { setWait(30); setError(await onResend()); }} className="font-medium text-accent-700 disabled:text-page-text-muted dark:text-accent-400 dark:disabled:text-page-text-muted">
          {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
        </button>
      </div>
    </div>
  );
}

/** Right-hand panel on desktop: our own gradient art with a mock payout card. */
function Showcase() {
  return (
    <div className="relative m-3 hidden overflow-hidden rounded-[28px] lg:block" style={{ background: "radial-gradient(80% 60% at 80% 10%, #a855f7 0%, transparent 60%), radial-gradient(70% 60% at 10% 90%, #5b21b6 0%, transparent 60%), #1a0b2e" }}>
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:18px_18px]" />
      <div className="relative flex h-full flex-col justify-between p-10 text-white">
        <div className="flex max-w-[420px] flex-col gap-3">
          <span className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">Built for Nigerian creators</span>
          <h2 className="text-[34px] font-semibold leading-[1.1] tracking-display">Post clips. Get paid in naira for every 1,000 views.</h2>
          <p className="text-sm text-white/70">Brands and artists fund the campaigns. You pick one, post on TikTok, Instagram or YouTube, and get paid to your bank account.</p>
        </div>

        <div className="flex flex-col gap-3 self-end">
          <div className="w-[300px] rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-white/70"><span>Payout sent</span><span>Just now</span></div>
            <div className="mt-2 text-[28px] font-semibold tracking-display">{nairaFull(42_300)}</div>
            <div className="mt-1 text-xs text-white/70">To GTBank ••4821 · 28.2K views on 3 clips</div>
          </div>
          <div className="flex w-[300px] items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md">
            <span className="size-9 shrink-0 rounded-lg" style={{ background: "linear-gradient(135deg, #2a1446, #7c3aed)" }} />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[13px] font-semibold">Afrobeats Summer Drop</span>
              <span className="text-xs text-white/70">₦1,500 per 1K views · 412 creators</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9" />
    </svg>
  );
}
