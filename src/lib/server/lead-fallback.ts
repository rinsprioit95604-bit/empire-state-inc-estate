import "server-only";
import { randomBytes } from "node:crypto";
import { sendEmail, layout } from "@/lib/server/email";
import { formatAlertText, sendWhatsAppAlert, type LeadAlert } from "@/lib/server/whatsapp";

/**
 * Notify-only mode: used by the public forms while no database (Supabase) is configured.
 * The request is validated exactly as usual, then delivered straight to the team by WhatsApp
 * (and email, when Resend is set up) instead of being stored. If no channel delivers it, the
 * caller tells the visitor to phone instead of pretending it went through.
 */

const hits = new Map<string, number[]>();
/** Per-instance sliding-window limiter (good enough for one small server). */
export function memRateLimit(key: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowSeconds * 1000);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

/** Short human-readable reference, e.g. ESI-7K3Q9M. */
export function referenceCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  return `ESI-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Sends the lead to the team. Returns true if at least one channel delivered it. */
export async function deliverLead(alert: LeadAlert, replyTo?: string) {
  const adminTo = process.env.ADMIN_NOTIFY_EMAIL;
  const [wa, mail] = await Promise.all([
    sendWhatsAppAlert(alert),
    adminTo && process.env.RESEND_API_KEY
      ? sendEmail(adminTo.split(",").map((s) => s.trim()), `New ${alert.kind}: ${alert.name}`,
          layout(`New ${alert.kind}`, `<pre style="white-space:pre-wrap;font:14px/1.5 sans-serif">${esc(formatAlertText(alert))}</pre>`), replyTo)
      : Promise.resolve({ status: "skipped" as const }),
  ]);
  const delivered = wa.status === "sent" || mail.status === "sent";
  if (!delivered) {
    // Last resort so the enquiry is not lost: keep it in the server log for the team to recover.
    console.error(`[lead:undelivered] whatsapp=${wa.status}${wa.error ? ` (${wa.error})` : ""} email=${mail.status}\n${formatAlertText(alert)}`);
  } else {
    console.info(`[lead:delivered] ${alert.kind} ${alert.reference ?? ""} whatsapp=${wa.status} email=${mail.status}`);
  }
  return delivered;
}

export const UNDELIVERED_MESSAGE =
  "We couldn't send your request right now. Please call us so we can help you straight away.";
