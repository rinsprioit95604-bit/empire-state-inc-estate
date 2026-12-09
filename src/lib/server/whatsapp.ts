import "server-only";

/**
 * WhatsApp lead alerts via the official Meta WhatsApp Cloud API.
 *
 * WhatsApp only lets a business start a conversation with an APPROVED TEMPLATE. So:
 *  - If WHATSAPP_TEMPLATE_NAME is set, we send that template with 6 body variables (see WHATSAPP_SETUP.md).
 *  - Otherwise we send a plain text message, which WhatsApp delivers only if the recipient messaged the
 *    business number in the last 24 hours (fine for testing, not reliable for production).
 * Never throws: a failed alert must not fail the customer's submission. Result is logged on the lead.
 */
export type WhatsAppResult = { status: "sent" | "skipped" | "failed"; id?: string; error?: string };

export type LeadAlert = {
  kind: "Estimate request" | "Consultation request" | "Contact message";
  name: string;
  phone?: string;
  email: string;
  service?: string;
  city?: string;
  reference?: string;
  details?: string;
};

const API_VERSION = process.env.WHATSAPP_API_VERSION ?? "v21.0";
const clip = (s: string | undefined, n: number) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, n) || "-";

function recipients() {
  return (process.env.WHATSAPP_NOTIFY_TO ?? "")
    .split(",")
    .map((n) => n.replace(/[^\d]/g, ""))
    .filter((n) => n.length >= 10);
}

export function formatAlertText(a: LeadAlert) {
  return [
    `🏠 *New ${a.kind}* — Empire State Inc.`,
    a.reference ? `Ref: ${a.reference}` : null,
    `Name: ${a.name}`,
    a.phone ? `Phone: ${a.phone}` : null,
    `Email: ${a.email}`,
    a.service ? `Service: ${a.service}` : null,
    a.city ? `City: ${a.city}` : null,
    a.details ? `\n${clip(a.details, 700)}` : null,
  ].filter(Boolean).join("\n");
}

export async function sendWhatsAppAlert(a: LeadAlert): Promise<WhatsAppResult> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = recipients();
  if (!token || !phoneId || to.length === 0) {
    console.info(`[whatsapp:skipped] ${a.kind} ${a.reference ?? ""} (WHATSAPP_* env not set)`);
    return { status: "skipped" };
  }

  const template = process.env.WHATSAPP_TEMPLATE_NAME;
  const lang = process.env.WHATSAPP_TEMPLATE_LANG ?? "en_US";
  const results: WhatsAppResult[] = [];

  for (const number of to) {
    const body = template
      ? {
          messaging_product: "whatsapp",
          to: number,
          type: "template",
          template: {
            name: template,
            language: { code: lang },
            components: [{
              type: "body",
              // Template variables {{1}}..{{6}}: type, name, phone, service, city, reference
              parameters: [
                clip(a.kind, 60), clip(a.name, 80), clip(a.phone ?? a.email, 40),
                clip(a.service, 80), clip(a.city, 60), clip(a.reference, 40),
              ].map((text) => ({ type: "text", text })),
            }],
          },
        }
      : { messaging_product: "whatsapp", to: number, type: "text", text: { preview_url: false, body: formatAlertText(a) } };

    try {
      const res = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      });
      const json = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } };
      if (!res.ok) {
        console.error("[whatsapp] send failed", res.status, json.error?.message);
        results.push({ status: "failed", error: json.error?.message ?? `HTTP ${res.status}` });
      } else {
        results.push({ status: "sent", id: json.messages?.[0]?.id });
      }
    } catch (e) {
      results.push({ status: "failed", error: (e as Error).message });
    }
  }
  return results.find((r) => r.status === "sent") ?? results[0];
}
