import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { estimateSchema, fieldErrors, UPLOAD_LIMITS, MARKETING_CONSENT_TEXT, TERMS_CONSENT_TEXT } from "@/lib/validation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import {
  clean, clientIp, hashIp, MIN_FILL_MS, rateLimit, readCookie, readCookieJson, safeFileName, sha256, sniffMime, verifyCaptcha,
} from "@/lib/server/security";
import { adminLeadEmail, estimateConfirmationEmail, sendEmail } from "@/lib/server/email";
import { sendMetaEvent } from "@/lib/server/meta-capi";
import { sendWhatsAppAlert } from "@/lib/server/whatsapp";
import { getService } from "@/content/services";
import { deliverLead, memRateLimit, referenceCode, UNDELIVERED_MESSAGE } from "@/lib/server/lead-fallback";

export const maxDuration = 60;

const json = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status });

export async function POST(req: NextRequest) {
  const admin = createAdminClient();
  if (!admin) return estimateWithoutDb(req);

  // Same-origin check (CSRF defence for a cookie-bearing POST).
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return json(403, { error: "Invalid request origin." });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json(400, { error: "We couldn't read your request. Please try again." });
  }

  const ip = clientIp(req.headers);
  const ipHash = hashIp(ip);
  const ua = (req.headers.get("user-agent") ?? "").slice(0, 400);

  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(String(form.get("payload") ?? "{}"));
  } catch {
    return json(400, { error: "We couldn't read your request. Please try again." });
  }

  // Bots: honeypot filled or impossibly fast → pretend success, store nothing.
  const honeypot = String(form.get("company_website") ?? "");
  if (honeypot || Number(raw.elapsedMs ?? 0) < MIN_FILL_MS) {
    return json(200, { inquiryId: "ESI-RECEIVED", eventId: null });
  }

  if (!(await rateLimit(admin, `estimate:ip:${ipHash}`, 5, 3600))) {
    return json(429, { error: "Too many requests from your network. Please wait a while or contact us directly." });
  }
  if (!(await verifyCaptcha(String(raw.captchaToken ?? ""), ip))) {
    return json(400, { error: "Please complete the security check and try again." });
  }

  const parsed = estimateSchema.safeParse(raw);
  if (!parsed.success) return json(422, { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) });
  const d = parsed.data;

  if (!(await rateLimit(admin, `estimate:email:${sha256(d.email)}`, 3, 3600))) {
    return json(429, { error: "We've already received several requests from this email. Our team will be in touch soon." });
  }

  // Files: count, size, declared type and real (sniffed) type.
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > UPLOAD_LIMITS.maxFiles) return json(422, { error: `Please upload at most ${UPLOAD_LIMITS.maxFiles} files.` });
  const prepared: { file: File; bytes: Uint8Array; mime: string }[] = [];
  for (const file of files) {
    if (file.size > UPLOAD_LIMITS.maxBytes) return json(422, { error: `${file.name} is larger than 10 MB.` });
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = sniffMime(bytes);
    if (!mime || !UPLOAD_LIMITS.types.includes(mime)) return json(422, { error: `${file.name} isn't a supported image or PDF.` });
    prepared.push({ file, bytes, mime });
  }

  // Duplicate protection: same person + service + description within 10 minutes returns the original ID.
  const submissionHash = sha256(`${d.email}|${d.service}|${d.description.slice(0, 200)}`);
  const { data: dup } = await admin
    .from("leads")
    .select("inquiry_code, conversion_event_id")
    .eq("submission_hash", submissionHash)
    .gte("created_at", new Date(Date.now() - 10 * 60 * 1000).toISOString())
    .limit(1)
    .maybeSingle();
  if (dup) return json(200, { inquiryId: dup.inquiry_code, eventId: dup.conversion_event_id, duplicate: true });

  const user = await getUser().catch(() => null);
  const service = getService(d.service);
  const { data: svcRow } = await admin.from("services").select("id").eq("slug", d.service).maybeSingle();
  const eventId = typeof raw.eventId === "string" && /^lead_[\w-]{8,64}$/.test(raw.eventId) ? raw.eventId : `lead_${randomUUID()}`;

  const { data: lead, error: leadErr } = await admin
    .from("leads")
    .insert({
      source: user ? "customer_portal" : "estimate_form",
      customer_id: user?.email && user.email.toLowerCase() === d.email ? user.id : null,
      first_name: clean(d.firstName), last_name: clean(d.lastName), email: d.email, phone: d.phone,
      preferred_contact: d.preferredContact,
      property_address: clean(d.propertyAddress), city: clean(d.city), state: d.state, zip: d.zip,
      property_type: d.propertyType, property_use: d.propertyUse,
      service_id: svcRow?.id ?? null, service_slug: d.service,
      description: clean(d.description), budget_range: d.budget, desired_start: d.desiredStart, timeline: d.timeline,
      additional_notes: clean(d.notes) || null,
      submission_hash: submissionHash, ip_hash: ipHash, user_agent: ua, conversion_event_id: eventId,
    })
    .select("id, inquiry_code")
    .single();

  if (leadErr || !lead) {
    console.error("[estimate] lead insert failed", leadErr?.message);
    return json(500, { error: "We couldn't save your request. Please try again or contact us directly." });
  }

  // Attribution (last touch + first touch) from first-party cookies set by the proxy.
  const cookieHeader = req.headers.get("cookie");
  const last = readCookieJson(cookieHeader, "esi_attr_last");
  const first = readCookieJson(cookieHeader, "esi_attr_first");
  const fbp = readCookie(cookieHeader, "_fbp");
  const fbcCookie = readCookie(cookieHeader, "_fbc");
  const attrRows = [
    last && { touch: "last", ...last },
    first && JSON.stringify(first) !== JSON.stringify(last) && { touch: "first", ...first },
  ].filter(Boolean) as Record<string, string>[];
  if (attrRows.length === 0 && (fbp || fbcCookie)) attrRows.push({ touch: "last" });
  if (attrRows.length) {
    await admin.from("campaign_attribution").insert(
      attrRows.map((a) => ({
        lead_id: lead.id, user_id: user?.id ?? null, touch: a.touch,
        utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign, utm_term: a.utm_term, utm_content: a.utm_content,
        gclid: a.gclid, gbraid: a.gbraid, wbraid: a.wbraid, fbclid: a.fbclid, fbc: fbcCookie ?? a.fbc, fbp,
        landing_page: a.landing_page, referrer: a.referrer, captured_at: a.captured_at ?? null,
      })),
    );
  }

  // Consent records (append-only evidence of what the person agreed to, and when).
  await admin.from("consent_records").insert([
    { lead_id: lead.id, user_id: user?.id ?? null, email: d.email, consent_type: "terms", granted: true, consent_text: TERMS_CONSENT_TEXT, source: "estimate_form", ip_hash: ipHash, user_agent: ua },
    { lead_id: lead.id, user_id: user?.id ?? null, email: d.email, consent_type: "marketing_email", granted: d.marketingOptIn, consent_text: MARKETING_CONSENT_TEXT, source: "estimate_form", ip_hash: ipHash, user_agent: ua },
  ]);

  // Uploads → private bucket, path prefixed with lead id (RLS on storage keys off it).
  let uploaded = 0;
  for (const { file, bytes, mime } of prepared) {
    const path = `${lead.id}/${randomUUID()}-${safeFileName(file.name)}`;
    const { error: upErr } = await admin.storage.from("lead-uploads").upload(path, bytes, { contentType: mime, upsert: false });
    if (upErr) {
      console.error("[estimate] upload failed", upErr.message);
      continue;
    }
    await admin.from("project_documents").insert({
      lead_id: lead.id, bucket: "lead-uploads", storage_path: path, file_name: safeFileName(file.name),
      mime_type: mime, size_bytes: file.size, category: mime.startsWith("image/") ? "photo" : "document", visible_to_customer: true,
    });
    uploaded++;
  }

  const summary = {
    inquiryCode: lead.inquiry_code, firstName: d.firstName, lastName: d.lastName, email: d.email, phone: d.phone,
    service: service?.name ?? d.service, city: d.city, address: d.propertyAddress, budget: d.budget, desiredStart: d.desiredStart,
    timeline: d.timeline, description: d.description, preferredContact: d.preferredContact, files: uploaded,
    source: user ? "Customer portal" : "Website estimate form",
    attribution: last ? [last.utm_source, last.utm_medium, last.utm_campaign].filter(Boolean).join(" / ") || (last.gclid ? "Google Ads (gclid)" : undefined) : undefined,
  };

  const confirmation = estimateConfirmationEmail(summary);
  const adminMsg = adminLeadEmail(summary);
  const adminTo = process.env.ADMIN_NOTIFY_EMAIL;
  const [custRes, adminRes, waRes] = await Promise.all([
    sendEmail(d.email, confirmation.subject, confirmation.html),
    adminTo ? sendEmail(adminTo.split(",").map((s) => s.trim()), adminMsg.subject, adminMsg.html, d.email) : Promise.resolve({ status: "skipped" as const }),
    sendWhatsAppAlert({
      kind: "Estimate request", reference: lead.inquiry_code, name: `${d.firstName} ${d.lastName}`, phone: d.phone, email: d.email,
      service: summary.service, city: `${d.city}, ${d.state} ${d.zip}`,
      details: [`Address: ${d.propertyAddress}`, `Budget: ${d.budget}`, `Start: ${d.desiredStart}`, `Prefers: ${d.preferredContact}`, uploaded ? `Files: ${uploaded}` : "", d.description].filter(Boolean).join("\n"),
    }),
  ]);

  // Server-side Meta Lead event (deduplicated with the browser Pixel via eventId) — only with ad consent.
  const capi = raw.adConsent === true
    ? await sendMetaEvent({
        eventName: "Lead", eventId, sourceUrl: String(raw.pageUrl ?? req.url).slice(0, 1000), email: d.email, phone: d.phone,
        firstName: d.firstName, lastName: d.lastName, zip: d.zip, city: d.city, ip, userAgent: ua, fbc: fbcCookie ?? last?.fbc, fbp,
        customData: { content_name: service?.name, content_category: "estimate_request" },
      })
    : { status: "skipped" as const };

  await admin.from("lead_activities").insert({
    lead_id: lead.id, type: "notifications_sent",
    details: { customer_email: custRes.status, admin_email: adminRes.status, meta_capi: capi.status, whatsapp: waRes.status, files: uploaded },
  });

  return json(201, { inquiryId: lead.inquiry_code, eventId });
}

/** No database configured: validate, then deliver the full request to the team by WhatsApp/email. */
async function estimateWithoutDb(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return json(403, { error: "Invalid request origin." });
  let form: FormData;
  let raw: Record<string, unknown>;
  try {
    form = await req.formData();
    raw = JSON.parse(String(form.get("payload") ?? "{}"));
  } catch {
    return json(400, { error: "We couldn't read your request. Please try again." });
  }
  if (String(form.get("company_website") ?? "") || Number(raw.elapsedMs ?? 0) < MIN_FILL_MS) {
    return json(200, { inquiryId: "ESI-RECEIVED", eventId: null });
  }
  const ip = clientIp(req.headers);
  if (!memRateLimit(`estimate:${hashIp(ip)}`, 5, 3600)) {
    return json(429, { error: "Too many requests from your network. Please wait a while or contact us directly." });
  }
  if (!(await verifyCaptcha(String(raw.captchaToken ?? ""), ip))) return json(400, { error: "Please complete the security check and try again." });
  const parsed = estimateSchema.safeParse(raw);
  if (!parsed.success) return json(422, { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) });
  const d = parsed.data;

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const ref = referenceCode();
  const service = getService(d.service);
  const details = [
    `Address: ${clean(d.propertyAddress)}, ${clean(d.city)}, ${d.state} ${d.zip}`,
    `Property: ${d.propertyType} (${d.propertyUse})`,
    `Budget: ${d.budget}`,
    `Start: ${d.desiredStart}`,
    `Timeline: ${d.timeline}`,
    `Preferred contact: ${d.preferredContact}`,
    files.length ? `Photos/files attached: ${files.length} (ask the customer to WhatsApp or email them)` : "",
    "",
    `Project: ${clean(d.description)}`,
    d.notes ? `Notes: ${clean(d.notes)}` : "",
  ].filter((l) => l !== "").join("\n");

  const delivered = await deliverLead({
    kind: "Estimate request", reference: ref, name: `${clean(d.firstName)} ${clean(d.lastName)}`, phone: d.phone, email: d.email,
    service: service?.name ?? d.service, city: `${clean(d.city)}, ${d.state}`, details,
  }, d.email);
  if (!delivered) return json(503, { error: UNDELIVERED_MESSAGE });
  return json(201, { inquiryId: ref, eventId: typeof raw.eventId === "string" ? raw.eventId : null });
}
