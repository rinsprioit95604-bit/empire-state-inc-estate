import "server-only";
import { sha256 } from "./security";

/**
 * Meta Conversions API. Sends the server-side copy of a browser Pixel event using the SAME event_id,
 * so Meta deduplicates them. Only runs when META_CAPI_ACCESS_TOKEN + NEXT_PUBLIC_META_PIXEL_ID are set
 * AND the visitor granted marketing consent (passed in by the caller).
 */
export async function sendMetaEvent(opts: {
  eventName: "Lead" | "Contact" | "Schedule" | "CompleteRegistration";
  eventId: string;
  sourceUrl: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  zip?: string;
  city?: string;
  ip?: string;
  userAgent?: string;
  fbc?: string;
  fbp?: string;
  customData?: Record<string, unknown>;
}) {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (!token || !pixel) return { status: "skipped" as const };

  const user_data: Record<string, unknown> = {
    client_ip_address: opts.ip,
    client_user_agent: opts.userAgent,
    fbc: opts.fbc,
    fbp: opts.fbp,
  };
  if (opts.email) user_data.em = [sha256(opts.email)];
  if (opts.phone) user_data.ph = [sha256(opts.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "1$1"))];
  if (opts.firstName) user_data.fn = [sha256(opts.firstName)];
  if (opts.lastName) user_data.ln = [sha256(opts.lastName)];
  if (opts.zip) user_data.zp = [sha256(opts.zip.slice(0, 5))];
  if (opts.city) user_data.ct = [sha256(opts.city.replace(/\s/g, ""))];
  user_data.st = [sha256("in")];
  user_data.country = [sha256("us")];

  const body = {
    data: [{
      event_name: opts.eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: opts.eventId,
      action_source: "website",
      event_source_url: opts.sourceUrl,
      user_data,
      custom_data: opts.customData,
    }],
    ...(process.env.META_CAPI_TEST_EVENT_CODE ? { test_event_code: process.env.META_CAPI_TEST_EVENT_CODE } : {}),
  };
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { status: "failed" as const, error: await res.text() };
    return { status: "sent" as const };
  } catch (e) {
    return { status: "failed" as const, error: (e as Error).message };
  }
}
