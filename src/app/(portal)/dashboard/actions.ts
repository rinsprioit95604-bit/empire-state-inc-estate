"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { clean, clientIp, hashIp, rateLimit } from "@/lib/server/security";
import { MARKETING_CONSENT_TEXT } from "@/lib/validation";
import { layout, sendEmail } from "@/lib/server/email";
import { sendWhatsAppAlert } from "@/lib/server/whatsapp";

export type FormState = { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> };

const errs = (e: z.ZodError) => Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]));

const profileSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(80),
  last_name: z.string().trim().min(1, "Last name is required").max(80),
  phone: z.string().trim().max(32).regex(/^[\d\s()+.-]*$/, "Use digits only").optional(),
});

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireUser("/dashboard/profile");
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: errs(parsed.error) };
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return { error: "We couldn't save your profile. Please try again." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Profile saved." };
}

export async function updatePreferences(_: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireUser("/dashboard/profile");
  const method = String(form.get("preferred_contact_method") ?? "any");
  if (!["phone", "email", "text", "any"].includes(method)) return { error: "Choose a contact method." };
  const marketing = form.get("marketing_email_opt_in") === "on";
  const { data: before } = await supabase.from("customer_profiles").select("marketing_email_opt_in").eq("id", user.id).maybeSingle();
  const { error } = await supabase.from("customer_profiles").update({ preferred_contact_method: method, marketing_email_opt_in: marketing }).eq("id", user.id);
  if (error) return { error: "We couldn't save your preferences." };
  if (before?.marketing_email_opt_in !== marketing) {
    const h = await headers();
    await supabase.from("consent_records").insert({
      user_id: user.id, email: user.email, consent_type: "marketing_email", granted: marketing, consent_text: MARKETING_CONSENT_TEXT,
      source: "account_settings", ip_hash: hashIp(clientIp(h)), user_agent: (h.get("user-agent") ?? "").slice(0, 400),
    });
  }
  return { ok: true, message: "Preferences saved." };
}

const addressSchema = z.object({
  label: z.string().trim().max(60).optional(),
  street: z.string().trim().min(3, "Enter the street address").max(200),
  city: z.string().trim().min(2, "Enter the city").max(80),
  state: z.string().trim().length(2, "2-letter state").transform((s) => s.toUpperCase()),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "5-digit ZIP"),
});

export async function addAddress(_: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireUser("/dashboard/profile");
  const parsed = addressSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: errs(parsed.error) };
  const { count } = await supabase.from("customer_addresses").select("id", { count: "exact", head: true });
  if ((count ?? 0) >= 10) return { error: "You can save up to 10 addresses." };
  const { error } = await supabase.from("customer_addresses").insert({ ...parsed.data, customer_id: user.id, is_primary: (count ?? 0) === 0 });
  if (error) return { error: "We couldn't save that address." };
  revalidatePath("/dashboard/profile");
  return { ok: true, message: "Address saved." };
}

export async function deleteAddress(form: FormData) {
  const { supabase } = await requireUser("/dashboard/profile");
  const id = String(form.get("id") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(id)) await supabase.from("customer_addresses").delete().eq("id", id); // RLS limits to own rows
  revalidatePath("/dashboard/profile");
}

export async function markNotificationsRead() {
  const { user, supabase } = await requireUser("/dashboard/notifications");
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", user.id).is("read_at", null);
  revalidatePath("/dashboard", "layout");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireUser("/dashboard/profile");
  const pw = String(form.get("password") ?? "");
  if (pw.length < 10 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return { fieldErrors: { password: "At least 10 characters with a letter and a number" } };
  if (pw !== form.get("confirm")) return { fieldErrors: { confirm: "Passwords don't match" } };
  const { error } = await supabase.auth.updateUser({ password: pw });
  if (error) return { error: error.message.includes("reauthentication") ? "Please sign in again, then change your password." : "We couldn't change your password." };
  return { ok: true, message: "Password updated." };
}

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const { user, supabase } = await requireUser("/dashboard/messages");
  const admin = createAdminClient();
  if (!admin) return { error: "Messaging is temporarily unavailable." };
  const subject = clean(String(form.get("subject") ?? "")).slice(0, 160);
  const message = clean(String(form.get("message") ?? ""));
  if (message.length < 5) return { fieldErrors: { message: "Please write a message" } };
  if (message.length > 5000) return { fieldErrors: { message: "Keep messages under 5,000 characters" } };
  if (!(await rateLimit(admin, `portal-msg:${user.id}`, 10, 3600))) return { error: "You've sent several messages recently. Please wait before sending more." };
  const { data: p } = await supabase.from("profiles").select("first_name, last_name, phone").eq("id", user.id).maybeSingle();
  const name = [p?.first_name, p?.last_name].filter(Boolean).join(" ") || user.email!;
  // Insert via service role (customers have read-only access to their own messages).
  const { error } = await admin.from("contact_messages").insert({
    customer_id: user.id, name, email: user.email!, phone: p?.phone ?? null, subject: subject || "Customer portal message", message,
  });
  if (error) return { error: "We couldn't send your message." };
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (to) await sendEmail(to.split(","), `Portal message from ${name}`, layout("New customer portal message", `<p style="font-size:14px"><b>${name.replace(/</g, "&lt;")}</b> (${user.email})</p><p style="white-space:pre-wrap;font-size:14px">${message.replace(/</g, "&lt;")}</p>`), user.email);
  await sendWhatsAppAlert({ kind: "Contact message", name: `${name} (customer portal)`, phone: p?.phone ?? undefined, email: user.email!, details: `${subject ? `${subject}\n` : ""}${message}` });
  revalidatePath("/dashboard/messages");
  return { ok: true, message: "Message sent. Our team will reply by email or phone." };
}
