import "server-only";

/**
 * WhatsApp lead alerts. Two providers, tried in this order:
 *  1. CallMeBot (WHATSAPP_CALLMEBOT_APIKEY): free, sends the FULL lead text to the owner's own WhatsApp
 *     number(s) in WHATSAPP_NOTIFY_TO. Setup: see WHATSAPP_SETUP.md. Use "number:apikey" pairs in
 *     WHATSAPP_NOTIFY_TO when several numbers each have their own key.
 *  2. The official Meta WhatsApp Cloud API (WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID).
 *
 * Meta notes:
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

function recipientEntries() {
  return (process.env.WHATSAPP_NOTIFY_TO ?? "")
    .split(",")
    .map((entry) => {
      const [num, key] = entry.split(":");
      return { number: (num ?? "").replace(/[^\d]/g, ""), key: key?.trim() || undefined };
    })
    .filter((r) => r.number.length >= 10);
}
const recipients = () => recipientEntries().map((r) => r.number);

async function sendViaCallMeBot(text: string): Promise<WhatsAppResult | null> {
  const defaultKey = process.env.WHATSAPP_CALLMEBOT_APIKEY?.trim();
  const targets = recipientEntries().map((r) => ({ number: r.number, key: r.key ?? defaultKey })).filter((r) => r.key);
  if (targets.length === 0) return null;
  const results: WhatsAppResult[] = [];
  for (const t of targets) {
    try {
      const base = process.env.WHATSAPP_CALLMEBOT_ENDPOINT ?? "https://api.callmebot.com/whatsapp.php";
      const url = `${base}?phone=%2B${t.number}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(t.key!)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      const body = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const ok = res.ok && !/error|invalid|not\s+(?:active|valid)|wrong/i.test(body);
      if (!ok) console.error("[whatsapp:callmebot] send failed", res.status, body.slice(0, 200));
      results.push(ok ? { status: "sent" } : { status: "failed", error: body.slice(0, 200) || `HTTP ${res.status}` });
    } catch (e) {
      results.push({ status: "failed", error: (e as Error).message });
    }
  }
  return results.find((r) => r.status === "sent") ?? results[0];
}

const prettyPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  const n = d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
  return n.length === 10 ? `+1 (${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}` : p;
};

export function formatAlertText(a: LeadAlert) {
  return [
    `🏠 *New ${a.kind}* — Empire State Inc.`,
    a.reference ? `Ref: ${a.reference}` : null,
    `Name: ${a.name}`,
    a.phone ? `Phone: ${prettyPhone(a.phone)}` : null,
    `Email: ${a.email}`,
    a.service ? `Service: ${a.service}` : null,
    a.city ? `City: ${a.city}` : null,
    a.details ? `\n${a.details.trim().slice(0, 2500)}` : null,
  ].filter(Boolean).join("\n");
}

export async function sendWhatsAppAlert(a: LeadAlert): Promise<WhatsAppResult> {
  const viaBot = await sendViaCallMeBot(formatAlertText(a));
  if (viaBot) return viaBot;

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
