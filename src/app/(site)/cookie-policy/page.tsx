import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Cookie Policy", description: "Which cookies the Empire State Inc. website uses and how to control them.", path: "/cookie-policy" });

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Cookie Policy" path="/cookie-policy" updated="December 9, 2026" sections={[
      { h: "What cookies are", p: ["Cookies are small files stored by your browser. We also use similar technologies such as local storage."] },
      { h: "Essential cookies (always on)", p: [[
        "Sign-in session cookies (Supabase) that keep you logged in to the customer portal.",
        "esi_consent_v1 (local storage): remembers your cookie choices.",
        "esi_attr_first / esi_attr_last: remember the advertising campaign link you arrived from (for example utm parameters or a click ID) for up to 90 days, so we can attribute an inquiry to the campaign that produced it. These contain no contact information.",
        "Security services (such as CAPTCHA) may set cookies to block automated abuse.",
      ]] },
      { h: "Analytics cookies (optional)", p: ["With your permission, Google Analytics 4 (loaded via Google Tag Manager) measures how visitors use the site. Without permission, Google Consent Mode keeps analytics storage disabled."] },
      { h: "Advertising cookies (optional)", p: ["With your permission, Google Ads and the Meta Pixel measure ad performance and may be used for remarketing. Without permission these tags do not set advertising cookies."] },
      { h: "Your choices", p: ["Use the “Cookie settings” link in the footer at any time to change your choices. You can also block or delete cookies in your browser settings; essential features such as signing in may stop working."] },
    ]} />
  );
}
