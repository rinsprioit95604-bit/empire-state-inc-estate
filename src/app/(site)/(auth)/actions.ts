"use server";

import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, getRoles } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { safeNext } from "@/lib/auth";
import { clientIp, hashIp, rateLimit } from "@/lib/server/security";
import { MARKETING_CONSENT_TEXT } from "@/lib/validation";
import { publicEnv } from "@/lib/env";

export type AuthState = { error?: string; fieldErrors?: Record<string, string>; ok?: boolean; message?: string; eventId?: string };

const NOT_CONFIGURED: AuthState = { error: "Accounts aren't available yet — the site's database isn't connected. Please try again later." };

const password = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(128)
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Include at least one letter and one number");

async function limited(key: string, max: number, windowSec: number) {
  const admin = createAdminClient();
  if (!admin) return false;
  const ip = clientIp(await headers());
  return !(await rateLimit(admin, `${key}:${hashIp(ip)}`, max, windowSec));
}

export async function loginAction(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;
  if (await limited("login", 10, 900)) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const pw = String(form.get("password") ?? "");
  if (!email || !pw) return { error: "Enter your email and password." };

  const { data, error } = await supabase.auth.signInWithPassword({ email, password: pw });
  if (error || !data.user) {
    if (error?.message.toLowerCase().includes("email not confirmed")) {
      return { error: "Please verify your email first — check your inbox for the confirmation link." };
    }
    return { error: "That email and password don't match an account." };
  }

  // Attach any earlier inquiries made with this (verified) email.
  if (data.user.email_confirmed_at) {
    await createAdminClient()?.rpc("link_leads_to_user", { _user_id: data.user.id, _email: data.user.email });
  }

  const roles = await getRoles(data.user.id);
  const fallback = roles.includes("admin") || roles.includes("staff") ? "/admin" : "/dashboard";
  redirect(safeNext(String(form.get("next") ?? ""), fallback));
}

const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z.string().trim().max(32).optional(),
  password,
  acceptTerms: z.literal("on", { message: "Please agree to the Terms and Privacy Policy" }),
});

export async function registerAction(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;
  if (await limited("register", 5, 3600)) return { error: "Too many sign-ups from your network. Please try again later." };

  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    parsed.error.issues.forEach((i) => { const k = String(i.path[0]); if (!fe[k]) fe[k] = i.message; });
    return { fieldErrors: fe, error: "Please correct the highlighted fields." };
  }
  const d = parsed.data;
  const marketing = form.get("marketingOptIn") === "on";

  const { data, error } = await supabase.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      emailRedirectTo: `${publicEnv.siteUrl}/auth/confirm?next=/dashboard`,
      data: { first_name: d.firstName, last_name: d.lastName, phone: d.phone ?? null },
    },
  });
  if (error) {
    if (/password/i.test(error.message)) return { fieldErrors: { password: error.message }, error: "Please choose a stronger password." };
    return { error: "We couldn't create your account. If you already have one, try signing in or resetting your password." };
  }

  const admin = createAdminClient();
  const userId = data.user?.id;
  // Supabase returns a user with no identities when the email is already registered (to prevent enumeration).
  if (admin && userId && (data.user?.identities?.length ?? 0) > 0) {
    const h = await headers();
    const ipHash = hashIp(clientIp(h));
    const ua = (h.get("user-agent") ?? "").slice(0, 400);
    await admin.from("consent_records").insert([
      { user_id: userId, email: d.email, consent_type: "terms", granted: true, consent_text: "Agreed to Terms & Conditions and Privacy Policy at registration.", source: "registration", ip_hash: ipHash, user_agent: ua },
      { user_id: userId, email: d.email, consent_type: "marketing_email", granted: marketing, consent_text: MARKETING_CONSENT_TEXT, source: "registration", ip_hash: ipHash, user_agent: ua },
    ]);
    await admin.from("customer_profiles").update({ marketing_email_opt_in: marketing }).eq("id", userId);
    const attr = (await cookies()).get("esi_attr_last")?.value;
    if (attr) {
      try {
        const a = JSON.parse(decodeURIComponent(attr));
        await admin.from("campaign_attribution").insert({
          user_id: userId, touch: "last", utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign,
          utm_term: a.utm_term, utm_content: a.utm_content, gclid: a.gclid, gbraid: a.gbraid, wbraid: a.wbraid, fbclid: a.fbclid,
          fbc: a.fbc, landing_page: a.landing_page, referrer: a.referrer, captured_at: a.captured_at,
        });
      } catch { /* malformed cookie — ignore */ }
    }
  }

  if (data.session) redirect("/dashboard?welcome=1"); // email confirmation disabled in Supabase settings
  return { ok: true, eventId: `reg_${userId ?? "x"}`, message: `We sent a confirmation link to ${d.email}. Open it to activate your account.` };
}

export async function forgotPasswordAction(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;
  if (await limited("forgot", 5, 3600)) return { error: "Too many reset requests. Please try again later." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) return { fieldErrors: { email: "Enter a valid email address" } };
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${publicEnv.siteUrl}/auth/confirm?next=/reset-password` });
  // Same response whether or not the account exists (no account enumeration).
  return { ok: true, message: "If an account exists for that email, we've sent a link to reset your password." };
}

export async function resetPasswordAction(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return NOT_CONFIGURED;
  const pw = password.safeParse(String(form.get("password") ?? ""));
  if (!pw.success) return { fieldErrors: { password: pw.error.issues[0].message } };
  if (form.get("password") !== form.get("confirm")) return { fieldErrors: { confirm: "Passwords don't match" } };
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Your reset link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: pw.data });
  if (error) return { error: "We couldn't update your password. Try a different one." };
  redirect("/dashboard?password=updated");
}

export async function googleSignInAction(form: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect("/login?error=not-configured");
  const next = safeNext(String(form.get("next") ?? ""), "/dashboard");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${publicEnv.siteUrl}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect("/login?signed_out=1");
}
