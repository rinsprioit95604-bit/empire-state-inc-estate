import { NextResponse, type NextRequest } from "next/server";
import { contactSchema, fieldErrors } from "@/lib/validation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { clean, clientIp, hashIp, MIN_FILL_MS, rateLimit, verifyCaptcha } from "@/lib/server/security";
import { contactAckEmail, layout, sendEmail } from "@/lib/server/email";
import { sendWhatsAppAlert } from "@/lib/server/whatsapp";
import { deliverLead, memRateLimit, referenceCode, UNDELIVERED_MESSAGE } from "@/lib/server/lead-fallback";

export async function POST(req: NextRequest) {
  const admin = createAdminClient();
  if (!admin) return contactWithoutDb(req);
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (body.company_website || Number(body.elapsedMs ?? 0) < MIN_FILL_MS) return NextResponse.json({ ok: true });

  const ip = clientIp(req.headers);
  const ipHash = hashIp(ip);
  if (!(await rateLimit(admin, `contact:${ipHash}`, 5, 3600))) {
    return NextResponse.json({ error: "Too many messages from your network. Please try again later." }, { status: 429 });
  }
  if (!(await verifyCaptcha(body.captchaToken, ip))) return NextResponse.json({ error: "Please complete the security check." }, { status: 400 });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, { status: 422 });
  const d = parsed.data;
  const user = await getUser().catch(() => null);

  const { error } = await admin.from("contact_messages").insert({
    customer_id: user?.id ?? null, name: clean(d.name), email: d.email, phone: d.phone || null,
    subject: clean(d.subject) || null, message: clean(d.message), ip_hash: ipHash,
  });
  if (error) {
    console.error("[contact] insert failed", error.message);
    return NextResponse.json({ error: "We couldn't save your message. Please try again." }, { status: 500 });
  }

  const ack = contactAckEmail(d.name.split(" ")[0]);
  const adminTo = process.env.ADMIN_NOTIFY_EMAIL;
  await Promise.all([
    sendEmail(d.email, ack.subject, ack.html),
    sendWhatsAppAlert({ kind: "Contact message", name: d.name, phone: d.phone || undefined, email: d.email, details: `${d.subject ? `${d.subject}\n` : ""}${d.message}` }),
    adminTo
      ? sendEmail(adminTo.split(","), `New contact message: ${d.subject || d.name}`,
          layout("New contact message", `<p style="font-size:14px"><b>${clean(d.name).replace(/</g, "&lt;")}</b> (${d.email}${d.phone ? `, ${d.phone}` : ""})</p><p style="white-space:pre-wrap;font-size:14px">${clean(d.message).replace(/</g, "&lt;")}</p>`), d.email)
      : Promise.resolve(),
  ]);
  return NextResponse.json({ ok: true }, { status: 201 });
}

/** No database configured: validate, then deliver the message to the team by WhatsApp/email. */
async function contactWithoutDb(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (body.company_website || Number(body.elapsedMs ?? 0) < MIN_FILL_MS) return NextResponse.json({ ok: true });
  const ip = clientIp(req.headers);
  if (!memRateLimit(`contact:${hashIp(ip)}`, 5, 3600)) {
    return NextResponse.json({ error: "Too many messages from your network. Please try again later." }, { status: 429 });
  }
  if (!(await verifyCaptcha(body.captchaToken, ip))) return NextResponse.json({ error: "Please complete the security check." }, { status: 400 });
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, { status: 422 });
  const d = parsed.data;
  const delivered = await deliverLead({
    kind: "Contact message", reference: referenceCode(), name: clean(d.name), phone: d.phone || undefined, email: d.email,
    details: `${d.subject ? `Subject: ${clean(d.subject)}\n` : ""}${clean(d.message)}`,
  }, d.email);
  if (!delivered) return NextResponse.json({ error: UNDELIVERED_MESSAGE }, { status: 503 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
