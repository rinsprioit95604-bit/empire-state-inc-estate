import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

export function clientIp(headers: Headers) {
  return (headers.get("x-forwarded-for")?.split(",")[0] ?? headers.get("x-real-ip") ?? "0.0.0.0").trim();
}

/** Salted hash so we can rate-limit and spot abuse without storing raw IP addresses. */
export function hashIp(ip: string) {
  const salt = process.env.IP_HASH_SALT ?? "esi-dev-salt-change-me";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export const sha256 = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

/** DB-backed fixed-window limiter (works across serverless instances). Fails open if the DB call errors. */
export async function rateLimit(admin: SupabaseClient, key: string, max: number, windowSeconds: number) {
  const { data, error } = await admin.rpc("check_rate_limit", { _key: key, _max: max, _window_seconds: windowSeconds });
  if (error) {
    console.error("[rate-limit] check failed", error.message);
    return true;
  }
  return data === true;
}

/** Verifies a Cloudflare Turnstile token. When no secret is configured, CAPTCHA is skipped. */
export async function verifyCaptcha(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}

/** Minimum time a human needs to fill the form; faster submissions are almost always bots. */
export const MIN_FILL_MS = 4000;

export function readCookieJson(cookieHeader: string | null, name: string): Record<string, string> | null {
  if (!cookieHeader) return null;
  const m = cookieHeader.match(new RegExp(`(?:^|; )${name}=([^;]+)`));
  if (!m) return null;
  try {
    return JSON.parse(decodeURIComponent(m[1]));
  } catch {
    return null;
  }
}

export function readCookie(cookieHeader: string | null, name: string) {
  return cookieHeader?.match(new RegExp(`(?:^|; )${name}=([^;]+)`))?.[1];
}

/** Strip control characters; React escapes output, this keeps stored data and emails clean. */
export const clean = (s: string | undefined | null) => (s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();

export function safeFileName(name: string) {
  const base = name.normalize("NFKD").replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").slice(-80);
  return base || "file";
}

/** Checks the file's magic bytes so a renamed executable can't pass as an image/PDF. */
export function sniffMime(buf: Uint8Array): string | null {
  const b = buf;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return "application/pdf";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  const brand = String.fromCharCode(...b.slice(4, 12));
  if (brand.startsWith("ftyp") && /heic|heix|hevc|mif1|msf1|heif/.test(String.fromCharCode(...b.slice(8, 12)))) return "image/heic";
  return null;
}
