import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PROTECTED = ["/dashboard", "/admin", "/staff"];
const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid"];

/**
 * Runs before routing:
 * 1. Refreshes the Supabase session cookie.
 * 2. Redirects unauthenticated visitors away from portal routes (first line of defence only —
 *    every portal page re-checks the user and role on the server, and RLS enforces data access).
 * 3. Captures ad-click parameters into a first-party cookie so attribution survives navigation,
 *    the multi-step estimate form and account registration.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED.some((p) => path === p || path.startsWith(`${p}/`));

  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    if (isProtected && !data.user) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.search = `?next=${encodeURIComponent(path)}`;
      return NextResponse.redirect(login);
    }
  } else if (isProtected) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = "";
    return NextResponse.redirect(login);
  }

  // Attribution capture (last non-direct touch wins; first touch kept separately).
  const params = request.nextUrl.searchParams;
  if (ATTRIBUTION_KEYS.some((k) => params.has(k))) {
    const data: Record<string, string> = {};
    for (const k of ATTRIBUTION_KEYS) {
      const v = params.get(k);
      if (v) data[k] = v.slice(0, 300);
    }
    data.landing_page = (request.nextUrl.pathname + request.nextUrl.search).slice(0, 1000);
    data.referrer = (request.headers.get("referer") ?? "").slice(0, 1000);
    data.captured_at = new Date().toISOString();
    if (data.fbclid) data.fbc = `fb.1.${Date.now()}.${data.fbclid}`;
    const value = encodeURIComponent(JSON.stringify(data));
    const cookieOpts = { path: "/", sameSite: "lax" as const, secure: request.nextUrl.protocol === "https:", maxAge: 60 * 60 * 24 * 90 };
    response.cookies.set("esi_attr_last", value, cookieOpts);
    if (!request.cookies.get("esi_attr_first")) response.cookies.set("esi_attr_first", value, cookieOpts);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|robots.txt|sitemap.xml|models/|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|woff2|glb|mp4)$).*)"],
};
