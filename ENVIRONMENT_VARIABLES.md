# Environment Variables

Never commit real values. `NEXT_PUBLIC_*` values are embedded in browser code — put only public identifiers there.

| Variable | Required | Exposure | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | Public | Canonical URL used for metadata, sitemap, email links, auth redirects |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Public | Publishable (anon) key — safe because RLS protects data. `NEXT_PUBLIC_SUPABASE_ANON_KEY` also accepted |
| `SUPABASE_SECRET_KEY` | Yes | **Server only** | Service-role key used by form routes and admin scripts. Bypasses RLS. `SUPABASE_SERVICE_ROLE_KEY` also accepted |
| `IP_HASH_SALT` | Yes (prod) | **Server only** | Salt for hashing IP addresses for rate limiting/spam prevention |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Recommended | Public | Cloudflare Turnstile widget key. CAPTCHA is skipped when unset |
| `TURNSTILE_SECRET_KEY` | With above | **Server only** | Turnstile verification |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | No | Public | `true` shows "Continue with Google" (enable the provider in Supabase first) |
| `RESEND_API_KEY` | Recommended | **Server only** | Transactional email. When unset, emails are logged and skipped |
| `EMAIL_FROM` | With above | Server | e.g. `Empire State Inc. <hello@empirestateinc.com>` on a verified Resend domain |
| `ADMIN_NOTIFY_EMAIL` | Recommended | Server | Comma-separated recipients for new lead / consultation / message alerts |
| `NEXT_PUBLIC_GTM_ID` | For ads | Public | Google Tag Manager container (`GTM-XXXX`). Loads with Consent Mode v2 defaults = denied |
| `NEXT_PUBLIC_GA4_ID` | Reference | Public | GA4 measurement ID — configure the GA4 tag inside GTM |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Reference | Public | Google Ads ID — configure conversion tags inside GTM |
| `NEXT_PUBLIC_META_PIXEL_ID` | For Meta ads | Public | Meta Pixel ID. Loads only after advertising consent |
| `META_CAPI_ACCESS_TOKEN` | For Meta ads | **Server only** | Conversions API token (Events Manager → Settings) |
| `META_CAPI_TEST_EVENT_CODE` | No | Server | Sends CAPI events to Events Manager → Test events while validating |
| `WHATSAPP_ACCESS_TOKEN` | For WhatsApp alerts | **Server only** | Permanent System User token (Meta Business) |
| `WHATSAPP_PHONE_NUMBER_ID` | For WhatsApp alerts | Server | ID of the sending WhatsApp Business number |
| `WHATSAPP_NOTIFY_TO` | For WhatsApp alerts | Server | Recipient number(s), digits with country code, comma-separated, e.g. `15594889180` |
| `WHATSAPP_TEMPLATE_NAME` | Recommended | Server | Approved template (`new_lead_alert`); blank = plain text (24h window only) |
| `WHATSAPP_TEMPLATE_LANG` | No | Server | Template language code, default `en_US` |

Vercel sets `VERCEL_ENV` automatically; non-production deployments are served with `robots.txt` disallowing all crawling.
