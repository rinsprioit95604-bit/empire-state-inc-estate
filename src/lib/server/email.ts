import "server-only";
import { Resend } from "resend";
import { company } from "@/content/company";
import { publicEnv } from "@/lib/env";

/**
 * Transactional email via Resend. When RESEND_API_KEY is not set the message is logged (dev) and
 * reported as `skipped` — callers never fail a customer's submission because email is down.
 */
type Result = { status: "sent" | "skipped" | "failed"; id?: string; error?: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function layout(title: string, bodyHtml: string, footerNote = "") {
  return `<!doctype html><html><body style="margin:0;background:#F8F7F4;font-family:Manrope,Segoe UI,Arial,sans-serif;color:#171B22">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8F7F4;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #D9D4CA">
<tr><td style="background:#171B22;padding:24px 32px"><span style="font-family:Georgia,serif;font-size:22px;color:#F8F7F4">Empire State Inc.</span><br><span style="font-size:12px;color:#C5A46D">Construction &amp; Remodeling</span></td></tr>
<tr><td style="height:3px;background:#C5A46D"></td></tr>
<tr><td style="padding:32px"><h1 style="font-family:Georgia,serif;font-weight:500;font-size:24px;margin:0 0 16px">${esc(title)}</h1>${bodyHtml}</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #D9D4CA;font-size:12px;color:#5C5C5C">${company.name} — serving Indianapolis, Carmel, Fishers &amp; Noblesville, Indiana.${
    company.phone ? `<br>${esc(company.phone)}` : ""}${footerNote ? `<br><br>${footerNote}` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}

const row = (k: string, v?: string | null) =>
  v ? `<tr><td style="padding:6px 12px 6px 0;color:#5C5C5C;font-size:14px;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;font-size:14px">${esc(v)}</td></tr>` : "";

export async function sendEmail(to: string | string[], subject: string, html: string, replyTo?: string): Promise<Result> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`[email:skipped] to=${Array.isArray(to) ? to.join(",") : to} subject="${subject}" (RESEND_API_KEY/EMAIL_FROM not set)`);
    return { status: "skipped" };
  }
  try {
    const resend = new Resend(key);
    const { data, error } = await resend.emails.send({ from, to, subject, html, replyTo });
    if (error) return { status: "failed", error: error.message };
    return { status: "sent", id: data?.id };
  } catch (e) {
    return { status: "failed", error: (e as Error).message };
  }
}

export type LeadSummary = {
  inquiryCode: string; firstName: string; lastName: string; email: string; phone: string;
  service: string; city?: string; address?: string; budget?: string; desiredStart?: string; timeline?: string;
  description?: string; preferredContact?: string; source?: string; files?: number; attribution?: string;
};

export function estimateConfirmationEmail(l: LeadSummary) {
  const body = `<p style="font-size:15px;line-height:1.6">Hi ${esc(l.firstName)},</p>
<p style="font-size:15px;line-height:1.6">Thank you for contacting Empire State Inc. We've received your request for <b>${esc(l.service)}</b>.
Our team will review the details and reach out by your preferred contact method to schedule a consultation.</p>
<p style="font-size:15px;line-height:1.6;background:#F8F7F4;border-left:3px solid #C5A46D;padding:12px 16px">Your inquiry ID: <b>${esc(l.inquiryCode)}</b></p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px">${row("Service", l.service)}${row("Property", [l.address, l.city].filter(Boolean).join(", "))}${row("Budget range", l.budget)}${row("Desired start", l.desiredStart)}</table>
<p style="font-size:14px;line-height:1.6;color:#5C5C5C;margin-top:20px">Please note: any estimate is prepared after we assess your project in person. We don't quote fixed prices before an assessment.</p>
<p style="margin-top:24px"><a href="${publicEnv.siteUrl}/register" style="background:#C5A46D;color:#101319;padding:12px 20px;text-decoration:none;font-weight:600;display:inline-block">Create an account to track your request</a></p>`;
  return { subject: `We received your estimate request (${l.inquiryCode})`, html: layout("Your estimate request is in.", body) };
}

export function adminLeadEmail(l: LeadSummary) {
  const body = `<table role="presentation" cellpadding="0" cellspacing="0">${row("Inquiry", l.inquiryCode)}${row("Name", `${l.firstName} ${l.lastName}`)}${row("Email", l.email)}${row("Phone", l.phone)}${row("Prefers", l.preferredContact)}${row("Service", l.service)}${row("Address", l.address)}${row("City", l.city)}${row("Budget", l.budget)}${row("Start", l.desiredStart)}${row("Timeline", l.timeline)}${row("Files", l.files ? String(l.files) : undefined)}${row("Source", l.source)}${row("Attribution", l.attribution)}</table>
${l.description ? `<p style="font-size:14px;line-height:1.6;white-space:pre-wrap;background:#F8F7F4;padding:12px 16px;margin-top:16px">${esc(l.description)}</p>` : ""}
<p style="margin-top:20px"><a href="${publicEnv.siteUrl}/admin/leads" style="color:#8A6D3B">Open in admin CRM</a></p>`;
  return { subject: `New lead: ${l.service} — ${l.firstName} ${l.lastName}${l.city ? ` (${l.city})` : ""}`, html: layout("New inquiry received", body) };
}

export function contactAckEmail(name: string) {
  return {
    subject: "We received your message",
    html: layout("Thanks for reaching out.", `<p style="font-size:15px;line-height:1.6">Hi ${esc(name)}, we received your message and will reply soon.</p>`),
  };
}

export function appointmentRequestEmail(firstName: string, date: string, windowLabel: string, code: string) {
  return {
    subject: `Consultation request received (${code})`,
    html: layout("Consultation request received.", `<p style="font-size:15px;line-height:1.6">Hi ${esc(firstName)}, thanks for requesting a consultation on <b>${esc(date)}</b> (${esc(windowLabel)}).
This is a request, not yet a confirmed appointment — our team will contact you to confirm a time.</p><p style="font-size:15px">Reference: <b>${esc(code)}</b></p>`),
  };
}
