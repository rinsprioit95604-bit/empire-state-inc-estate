"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";
import {
  type AuthState, forgotPasswordAction, googleSignInAction, loginAction, registerAction, resetPasswordAction,
} from "./actions";
import { TextField } from "@/components/forms/Fields";
import { MARKETING_CONSENT_TEXT } from "@/lib/validation";
import { publicEnv } from "@/lib/env";
import { track } from "@/lib/analytics";

const initial: AuthState = {};

function Alert({ state }: { state: AuthState }) {
  if (state.error) return <p role="alert" className="rounded-xs border border-danger/40 bg-danger/5 p-3 text-sm text-danger">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-xs border border-success/40 bg-success/5 p-3 text-sm text-success">{state.message}</p>;
  return null;
}

const QUERY_MESSAGES: Record<string, string> = {
  auth: "Sign-in with Google didn't complete. Please try again.",
  link: "That link is invalid or has expired. Request a new one.",
  google: "Google sign-in isn't available right now.",
  "not-configured": "Accounts aren't available yet. Please try again later.",
};

function GoogleButton({ next }: { next: string }) {
  if (!publicEnv.googleAuthEnabled) return null;
  return (
    <form action={googleSignInAction}>
      <input type="hidden" name="next" value={next} />
      <button type="submit" className="btn btn-outline w-full">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        Continue with Google
      </button>
      <div className="my-6 flex items-center gap-3 text-sm text-stone-dark"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
    </form>
  );
}

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const [state, action, pending] = useActionState(loginAction, initial);
  const qErr = params.get("error");
  return (
    <>
      <GoogleButton next={next || "/dashboard"} />
      <form action={action} className="space-y-5" noValidate>
        <input type="hidden" name="next" value={next} />
        {params.get("signed_out") && <p role="status" className="text-sm text-stone-dark">You&apos;ve been signed out.</p>}
        {qErr && QUERY_MESSAGES[qErr] && <Alert state={{ error: QUERY_MESSAGES[qErr] }} />}
        <Alert state={state} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
        <div className="flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="link-draft">Forgot password?</Link>
        </div>
        <button type="submit" className="btn btn-gold w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="mt-8 text-sm text-stone-dark">New here? <Link href="/register" className="link-draft font-semibold text-charcoal">Create an account</Link></p>
    </>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initial);
  const fe = state.fieldErrors ?? {};
  useEffect(() => {
    if (state.ok && state.eventId) track("sign_up", { method: "email" }, { eventId: state.eventId, once: true });
  }, [state.ok, state.eventId]);

  if (state.ok) {
    return (
      <div role="status">
        <h2 className="font-display text-2xl">Check your email.</h2>
        <p className="mt-3 text-stone-dark">{state.message}</p>
        <p className="mt-6 text-sm text-stone-dark">Didn&apos;t get it? Check spam, or <Link href="/login" className="link-draft">try signing in</Link>.</p>
      </div>
    );
  }
  return (
    <>
      <GoogleButton next="/dashboard" />
      <form action={action} className="grid gap-5 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2"><Alert state={state} /></div>
        <TextField label="First name" name="firstName" autoComplete="given-name" required error={fe.firstName} />
        <TextField label="Last name" name="lastName" autoComplete="family-name" required error={fe.lastName} />
        <TextField className="sm:col-span-2" label="Email" name="email" type="email" autoComplete="email" required error={fe.email} />
        <TextField className="sm:col-span-2" label="Phone (optional)" name="phone" type="tel" autoComplete="tel" error={fe.phone} />
        <TextField className="sm:col-span-2" label="Password" name="password" type="password" autoComplete="new-password" required
          hint="At least 10 characters, including a letter and a number." error={fe.password} />
        <div className="space-y-4 sm:col-span-2">
          <label className="flex items-start gap-3 text-[0.95rem]">
            <input type="checkbox" name="acceptTerms" className="mt-1 h-4 w-4 accent-[#8a6d3b]" aria-invalid={fe.acceptTerms ? true : undefined} />
            <span>I agree to the <Link href="/terms" className="underline" target="_blank">Terms &amp; Conditions</Link> and <Link href="/privacy-policy" className="underline" target="_blank">Privacy Policy</Link>. <span className="text-danger" aria-hidden>*</span></span>
          </label>
          {fe.acceptTerms && <p className="field-error ml-7" role="alert">{fe.acceptTerms}</p>}
          <label className="flex items-start gap-3 text-[0.95rem]">
            <input type="checkbox" name="marketingOptIn" className="mt-1 h-4 w-4 accent-[#8a6d3b]" />
            <span>{MARKETING_CONSENT_TEXT}</span>
          </label>
        </div>
        <button type="submit" className="btn btn-gold sm:col-span-2" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="mt-8 text-sm text-stone-dark">Already have an account? <Link href="/login" className="link-draft font-semibold text-charcoal">Sign in</Link></p>
    </>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, initial);
  return (
    <form action={action} className="space-y-5" noValidate>
      <Alert state={state} />
      {!state.ok && (
        <>
          <TextField label="Email" name="email" type="email" autoComplete="email" required error={state.fieldErrors?.email} />
          <button type="submit" className="btn btn-gold w-full" disabled={pending}>{pending ? "Sending…" : "Send reset link"}</button>
        </>
      )}
      <p className="text-sm"><Link href="/login" className="link-draft">Back to sign in</Link></p>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return (
    <form action={action} className="space-y-5" noValidate>
      <Alert state={state} />
      <TextField label="New password" name="password" type="password" autoComplete="new-password" required hint="At least 10 characters, including a letter and a number." error={state.fieldErrors?.password} />
      <TextField label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required error={state.fieldErrors?.confirm} />
      <button type="submit" className="btn btn-gold w-full" disabled={pending}>{pending ? "Saving…" : "Save new password"}</button>
    </form>
  );
}
