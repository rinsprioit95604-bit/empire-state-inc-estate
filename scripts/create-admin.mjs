#!/usr/bin/env node
/**
 * Creates (or promotes) the first administrator. There is deliberately no public admin sign-up.
 *
 *   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SECRET_KEY=... \
 *   node scripts/create-admin.mjs owner@example.com "First" "Last"
 *
 * - If the email has no account, one is created with a random password and email confirmed,
 *   and a password-recovery link is generated so the admin sets their own password.
 * - If the account exists, it is promoted to admin.
 * Requires the service-role (secret) key. Run it from a trusted machine, never from the browser.
 */
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

const [, , email, firstName = "", lastName = ""] = process.argv;
const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error("Usage: node scripts/create-admin.mjs <email> [first] [last]");
  process.exit(1);
}
if (!url || !key) {
  console.error("Set SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SECRET_KEY.");
  process.exit(1);
}

const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const { data: existing } = await admin.from("profiles").select("id").ilike("email", email).maybeSingle();
let userId = existing?.id;

if (!userId) {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: randomBytes(24).toString("base64url"),
    email_confirm: true,
    user_metadata: { first_name: firstName, last_name: lastName },
  });
  if (error) {
    console.error("Could not create user:", error.message);
    process.exit(1);
  }
  userId = data.user.id;
  console.log(`Created user ${email}`);
}

const { error: roleErr } = await admin.from("user_roles").upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
if (roleErr) {
  console.error("Could not grant admin role:", roleErr.message);
  process.exit(1);
}

const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
  type: "recovery",
  email,
  options: { redirectTo: `${site}/auth/confirm?next=/reset-password` },
});
console.log(`✔ ${email} is now an administrator.`);
if (!linkErr && link?.properties?.action_link) {
  console.log("\nSet the admin password with this one-time link (expires soon, do not share):\n");
  console.log(link.properties.action_link);
} else {
  console.log(`Sign in at ${site}/login (use "Forgot password" to set a password).`);
}
