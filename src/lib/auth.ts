import "server-only";
import { redirect } from "next/navigation";
import { createClient, getRoles, getUser } from "@/lib/supabase/server";

/** Server-side gate for portal pages. Never rely on the proxy redirect alone. */
export async function requireUser(next = "/dashboard") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  const supabase = (await createClient())!;
  return { user, supabase };
}

export async function requireRole(role: "admin" | "staff", next = "/admin") {
  const { user, supabase } = await requireUser(next);
  const roles = await getRoles(user.id);
  const ok = role === "staff" ? roles.includes("staff") || roles.includes("admin") : roles.includes("admin");
  if (!ok) redirect("/dashboard?denied=1");
  return { user, supabase, roles };
}

/** Only allow same-site relative redirects (prevents open-redirect via ?next=). */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
