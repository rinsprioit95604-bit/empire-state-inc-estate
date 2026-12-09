"use client";

/**
 * Browser-side conversion tracking.
 * - Every event goes to `window.dataLayer` so GTM can route it to GA4, Google Ads and Meta.
 * - If the Meta Pixel was loaded directly (marketing consent + pixel id), the matching standard event
 *   is also sent with the same `eventID` the server uses for Conversions API → Meta deduplicates.
 * - Conversions fire once per inquiry/event id (guarded in sessionStorage) to avoid double counting
 *   on refresh or back-navigation.
 */
type Consent = { analytics: boolean; marketing: boolean; decided: boolean };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export const CONSENT_KEY = "esi_consent_v1";

export function readConsent(): Consent {
  if (typeof window === "undefined") return { analytics: false, marketing: false, decided: false };
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return { analytics: false, marketing: false, decided: false };
    const c = JSON.parse(raw);
    return { analytics: !!c.analytics, marketing: !!c.marketing, decided: true };
  } catch {
    return { analytics: false, marketing: false, decided: false };
  }
}

export function writeConsent(c: { analytics: boolean; marketing: boolean }) {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ ...c, at: new Date().toISOString() }));
  } catch {
    /* storage unavailable — consent applies for this page view only */
  }
  applyConsent(c);
  window.dispatchEvent(new CustomEvent("esi:consent", { detail: c }));
}

export function applyConsent(c: { analytics: boolean; marketing: boolean }) {
  window.dataLayer = window.dataLayer || [];
  const gtag = (...args: unknown[]) => window.dataLayer!.push(args);
  gtag("consent", "update", {
    analytics_storage: c.analytics ? "granted" : "denied",
    ad_storage: c.marketing ? "granted" : "denied",
    ad_user_data: c.marketing ? "granted" : "denied",
    ad_personalization: c.marketing ? "granted" : "denied",
  });
}

export function newEventId(prefix = "evt") {
  const rnd = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
  return `${prefix}_${rnd}`;
}

const META_EVENT: Record<string, string> = {
  generate_lead: "Lead",
  contact: "Contact",
  schedule: "Schedule",
  sign_up: "CompleteRegistration",
  view_service: "ViewContent",
  phone_click: "Contact",
};

export function track(event: string, params: Record<string, unknown> = {}, opts: { eventId?: string; once?: boolean } = {}) {
  if (typeof window === "undefined") return;
  if (opts.once && opts.eventId) {
    const key = `esi_fired_${opts.eventId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, event_id: opts.eventId, ...params });

  const metaName = META_EVENT[event];
  if (metaName && typeof window.fbq === "function" && readConsent().marketing) {
    window.fbq("track", metaName, params, opts.eventId ? { eventID: opts.eventId } : undefined);
  }
}

/** Ad-click attribution captured by the proxy into a first-party cookie. */
export function readAttribution(): Record<string, string> | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|; )esi_attr_last=([^;]+)/);
  if (!m) return null;
  try {
    return JSON.parse(decodeURIComponent(m[1]));
  } catch {
    return null;
  }
}
