# WhatsApp Lead Alerts (Meta WhatsApp Cloud API)

Every estimate request, consultation request, contact form message and customer-portal message sends an alert to the
company's WhatsApp, for example:

```
🏠 New Estimate request — Empire State Inc.
Ref: ESI-3F9A12BC
Name: Jane Smith
Phone: 3175550142
Email: jane@example.com
Service: Kitchen Remodeling
City: Carmel, IN 46032
```

The alert is extra: the lead is always saved to the database and emailed first, so a WhatsApp problem never loses a lead.
Each lead's activity log records whether the WhatsApp alert was `sent`, `skipped` or `failed`.

## Important: the sending number must be different from the receiving number

The Cloud API sends **from** a WhatsApp Business number registered in Meta and **to** your phone.
A number registered on the Cloud API can't also be used in the normal WhatsApp app. So:

- **Receiving number** (your phone, e.g. +1 559 488 9180): keep using WhatsApp normally. Set it in `WHATSAPP_NOTIFY_TO`.
- **Sending number**: a separate number (a new SIM, a VoIP number that receives SMS/calls, or Meta's free **test number** for trying it out).

## Setup (about 30 minutes)

1. **Meta Business account:** go to business.facebook.com and create or select "Empire State Inc.".
2. **Developer app:** at developers.facebook.com → My Apps → Create App → type **Business** → add the **WhatsApp** product.
3. **Test first:** in WhatsApp → API Setup you get a free test number. Under "To", add **+1 559 488 9180** and confirm the code WhatsApp sends to that phone.
4. **Copy IDs** into environment variables:
   - `WHATSAPP_PHONE_NUMBER_ID` = "Phone number ID" shown on API Setup (a long number, not the phone number).
   - `WHATSAPP_NOTIFY_TO` = `15594889180` (country code + number, digits only; comma-separate several recipients).
5. **Permanent token** (the temporary token on API Setup expires in 24 hours):
   Business Settings → Users → **System users** → Add (Admin) → Assign assets: your app + WhatsApp account (full control) →
   **Generate token** with permissions `whatsapp_business_messaging` and `whatsapp_business_management`, expiry **Never**.
   Put it in `WHATSAPP_ACCESS_TOKEN` (server only — never in the browser or Git).
6. **Create the message template** (WhatsApp Manager → Message templates → Create):
   - Category: **Utility**, Name: `new_lead_alert`, Language: **English (US)**
   - Body (exactly 6 variables, in this order):

     ```
     New {{1}} for Empire State Inc.
     Name: {{2}}
     Contact: {{3}}
     Service: {{4}}
     Location: {{5}}
     Reference: {{6}}
     ```

   - Sample values: `Estimate request`, `Jane Smith`, `3175550142`, `Kitchen Remodeling`, `Carmel, IN`, `ESI-3F9A12BC`
   - Submit. Approval usually takes minutes to a few hours.
   - Set `WHATSAPP_TEMPLATE_NAME=new_lead_alert` and `WHATSAPP_TEMPLATE_LANG=en_US`.
7. **Go live:** add your real sending number under WhatsApp → Phone numbers, verify it, add a payment method
   (utility template messages are billed per message by Meta; check Meta's current WhatsApp pricing), and complete
   Business Verification if Meta asks. Update `WHATSAPP_PHONE_NUMBER_ID` to the real number's ID.
8. **Redeploy** on Vercel after setting the variables, then submit a test estimate.

## Without a template

If `WHATSAPP_TEMPLATE_NAME` is blank, the site sends a richer plain-text alert (including the project description).
WhatsApp only delivers plain text if the receiving phone has messaged the business number within the last 24 hours,
so use this only for testing.

## Troubleshooting

| Lead activity shows | Meaning / fix |
|---|---|
| `whatsapp: skipped` | One of `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_NOTIFY_TO` isn't set in Vercel |
| `failed` + "Recipient phone number not in allowed list" | Test number mode: add the recipient under API Setup → To |
| `failed` + "Template name does not exist" | Template not approved yet, or name/language mismatch |
| `failed` + "(#131047) Re-engagement message" | Plain-text mode outside the 24h window — create and set the template |
| `failed` + "Invalid OAuth access token" | Token expired (temporary token) — generate a permanent System User token |
