import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { consultationSchema, fieldErrors, MARKETING_CONSENT_TEXT, TERMS_CONSENT_TEXT } from "@/lib/validation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { clean, clientIp, hashIp, MIN_FILL_MS, rateLimit, readCookie, readCookieJson, sha256, verifyCaptcha } from "@/lib/server/security";
import { adminLeadEmail, appointmentRequestEmail, sendEmail } from "@/lib/server/email";
import { sendMetaEvent } from "@/lib/server/meta-capi";
import { sendWhatsAppAlert } from "@/lib/server/whatsapp";
import { getService } from "@/content/services";
import { deliverLead, memRateLimit, referenceCode, UNDELIVERED_MESSAGE } from "@/lib/server/lead-fallback";

const WINDOW_LABEL: Record<string, string> = { morning: "morning", midday: "midday", afternoon: "afternoon", evening: "early evening", flexible: "flexible time" };

/** Consultation request → lead (source consultation_form) + appointment (status requested). */
export async function POST(req: NextRequest) {
  const admin = createAdminClient();
  if (!admin) return consultationWithoutDb(req);
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (body.company_website || Number(body.elapsedMs ?? 0) < MIN_FILL_MS) return NextResponse.json({ inquiryId: "ESI-RECEIVED" });

  const ip = clientIp(req.headers);
  const ipHash = hashIp(ip);
  const ua = (req.headers.get("user-agent") ?? "").slice(0, 400);
  if (!(await rateLimit(admin, `consult:${ipHash}`, 5, 3600))) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  if (!(await verifyCaptcha(body.captchaToken, ip))) return NextResponse.json({ error: "Please complete the security check." }, { status: 400 });

  const parsed = consultationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, { status: 422 });
  const d = parsed.data;
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  if (d.requestedDate < tomorrow) return NextResponse.json({ error: "Choose a date from tomorrow onward.", fieldErrors: { requestedDate: "Choose a later date" } }, { status: 422 });

  const user = await getUser().catch(() => null);
  const svc = getService(d.service);
  const { data: svcRow } = await admin.from("services").select("id").eq("slug", d.service).maybeSingle();
  const eventId = typeof body.eventId === "string" && /^sched_[\w-]{8,64}$/.test(body.eventId) ? body.eventId : `sched_${randomUUID()}`;
  const ownsEmail = user?.email?.toLowerCase() === d.email;

  const { data: lead, error } = await admin.from("leads").insert({
    source: "consultation_form", status: "inquiry_received", customer_id: ownsEmail ? user!.id : null,
    first_name: clean(d.firstName), last_name: clean(d.lastName), email: d.email, phone: d.phone,
    city: clean(d.city), state: "IN", property_address: clean(d.address) || null,
    service_id: svcRow?.id ?? null, service_slug: d.service, additional_notes: clean(d.notes) || null,
    submission_hash: sha256(`consult|${d.email}|${d.requestedDate}`), ip_hash: ipHash, user_agent: ua, conversion_event_id: eventId,
  }).select("id, inquiry_code").single();
  if (error || !lead) {
    console.error("[consultation] lead insert failed", error?.message);
    return NextResponse.json({ error: "We couldn't save your request. Please try again." }, { status: 500 });
  }

  await admin.from("appointments").insert({
    lead_id: lead.id, customer_id: ownsEmail ? user!.id : null, type: "consultation", status: "requested",
    requested_date: d.requestedDate, requested_window: d.requestedWindow, meeting_mode: d.meetingMode,
    address: [clean(d.address), clean(d.city)].filter(Boolean).join(", "), customer_notes: clean(d.notes) || null,
  });

  const cookieHeader = req.headers.get("cookie");
  const last = readCookieJson(cookieHeader, "esi_attr_last");
  const fbp = readCookie(cookieHeader, "_fbp");
  if (last) {
    await admin.from("campaign_attribution").insert({
      lead_id: lead.id, touch: "last", utm_source: last.utm_source, utm_medium: last.utm_medium, utm_campaign: last.utm_campaign,
      utm_term: last.utm_term, utm_content: last.utm_content, gclid: last.gclid, gbraid: last.gbraid, wbraid: last.wbraid,
      fbclid: last.fbclid, fbc: readCookie(cookieHeader, "_fbc") ?? last.fbc, fbp, landing_page: last.landing_page, referrer: last.referrer, captured_at: last.captured_at,
    });
  }
  await admin.from("consent_records").insert([
    { lead_id: lead.id, email: d.email, consent_type: "terms", granted: true, consent_text: TERMS_CONSENT_TEXT, source: "consultation_form", ip_hash: ipHash, user_agent: ua },
    { lead_id: lead.id, email: d.email, consent_type: "marketing_email", granted: d.marketingOptIn, consent_text: MARKETING_CONSENT_TEXT, source: "consultation_form", ip_hash: ipHash, user_agent: ua },
  ]);

  const conf = appointmentRequestEmail(d.firstName, d.requestedDate, WINDOW_LABEL[d.requestedWindow], lead.inquiry_code);
  const adm = adminLeadEmail({
    inquiryCode: lead.inquiry_code, firstName: d.firstName, lastName: d.lastName, email: d.email, phone: d.phone,
    service: svc?.name ?? d.service, city: d.city, address: d.address, description: `Consultation requested for ${d.requestedDate} (${d.requestedWindow}, ${d.meetingMode}). ${d.notes ?? ""}`,
    source: "Consultation form",
  });
  const adminTo = process.env.ADMIN_NOTIFY_EMAIL;
  await Promise.all([
    sendEmail(d.email, conf.subject, conf.html),
    sendWhatsAppAlert({
      kind: "Consultation request", reference: lead.inquiry_code, name: `${d.firstName} ${d.lastName}`, phone: d.phone, email: d.email,
      service: svc?.name ?? d.service, city: d.city,
      details: `Requested: ${d.requestedDate} (${WINDOW_LABEL[d.requestedWindow]}, ${d.meetingMode})${d.address ? `\nAddress: ${d.address}` : ""}${d.notes ? `\n${d.notes}` : ""}`,
    }).then((r) => admin.from("lead_activities").insert({ lead_id: lead.id, type: "notifications_sent", details: { whatsapp: r.status } })),
    adminTo ? sendEmail(adminTo.split(","), `Consultation request: ${adm.subject.replace(/^New lead: /, "")}`, adm.html, d.email) : Promise.resolve(),
    body.adConsent === true
      ? sendMetaEvent({ eventName: "Schedule", eventId, sourceUrl: req.headers.get("referer") ?? req.url, email: d.email, phone: d.phone, firstName: d.firstName, lastName: d.lastName, city: d.city, ip, userAgent: ua, fbp })
      : Promise.resolve(),
  ]);

  return NextResponse.json({ inquiryId: lead.inquiry_code, eventId }, { status: 201 });
}

const MODE_LABEL: Record<string, string> = { onsite: "On-site visit", phone: "Phone call", video: "Video call" };

/** No database configured: validate, then deliver the booking request to the team by WhatsApp/email. */
async function consultationWithoutDb(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (body.company_website || Number(body.elapsedMs ?? 0) < MIN_FILL_MS) return NextResponse.json({ inquiryId: "ESI-RECEIVED" });
  const ip = clientIp(req.headers);
  if (!memRateLimit(`consult:${hashIp(ip)}`, 5, 3600)) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  if (!(await verifyCaptcha(body.captchaToken, ip))) return NextResponse.json({ error: "Please complete the security check." }, { status: 400 });
  const parsed = consultationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, { status: 422 });
  const d = parsed.data;
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  if (d.requestedDate < tomorrow) return NextResponse.json({ error: "Choose a date from tomorrow onward.", fieldErrors: { requestedDate: "Choose a later date" } }, { status: 422 });
  const ref = referenceCode();
  const svc = getService(d.service);
  const delivered = await deliverLead({
    kind: "Consultation request", reference: ref, name: `${clean(d.firstName)} ${clean(d.lastName)}`, phone: d.phone, email: d.email,
    service: svc?.name ?? d.service, city: clean(d.city),
    details: [
      `Requested date: ${d.requestedDate} (${WINDOW_LABEL[d.requestedWindow]})`,
      `Meeting: ${MODE_LABEL[d.meetingMode] ?? d.meetingMode}`,
      d.address ? `Address: ${clean(d.address)}` : "",
      d.notes ? `Notes: ${clean(d.notes)}` : "",
    ].filter(Boolean).join("\n"),
  }, d.email);
  if (!delivered) return NextResponse.json({ error: UNDELIVERED_MESSAGE }, { status: 503 });
  return NextResponse.json({ inquiryId: ref, eventId: typeof body.eventId === "string" ? body.eventId : null }, { status: 201 });
}
