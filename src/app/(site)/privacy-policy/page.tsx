import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "How Empire State Inc. collects, uses and protects your personal information.", path: "/privacy-policy" });

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" path="/privacy-policy" updated="December 9, 2026" sections={[
      { h: "Who we are", p: ["Empire State Inc. (\"we\", \"us\") provides home construction and remodeling services in central Indiana. This policy explains how we handle personal information collected through this website and our customer portal."] },
      { h: "Information we collect", p: [[
        "Contact details you provide: name, email, phone number and preferred contact method.",
        "Project details: property address, property type, project description, budget range, timeline, and any photos or documents you upload.",
        "Account information if you register: login email, profile details and saved addresses.",
        "Advertising attribution: campaign parameters in the link you used to reach us (such as utm_source, gclid or fbclid) and the landing page, stored with your inquiry.",
        "Technical data: browser type and a one-way hashed version of your IP address used for security and spam prevention. We do not store raw IP addresses with inquiries.",
        "Cookies and similar technologies, as described in our Cookie Policy.",
      ]] },
      { h: "How we use information", p: [[
        "To respond to your requests, prepare estimates, schedule consultations and deliver services.",
        "To operate your customer account and keep you updated on project status.",
        "To send marketing emails only if you opted in; every marketing email includes an unsubscribe link.",
        "To measure the effectiveness of our advertising, when you allow advertising cookies.",
        "To protect our website from fraud, spam and abuse, and to comply with legal obligations.",
      ]] },
      { h: "Sharing", p: ["We do not sell your personal information. We share it only with service providers who help us operate (for example hosting, database, email delivery and, with your consent, analytics and advertising platforms such as Google and Meta), with subcontractors as needed to perform your project, or when required by law. When sending conversion data to advertising platforms, contact details are hashed before transmission."] },
      { h: "Retention", p: ["We keep inquiry and project records for as long as needed to provide services, meet warranty and legal obligations, and resolve disputes. You may ask us to delete information we are not required to keep."] },
      { h: "Your choices", p: [[
        "Update your profile and contact preferences from your customer dashboard.",
        "Change cookie preferences any time with the “Cookie settings” link in the footer.",
        "Unsubscribe from marketing emails using the link in any marketing email.",
        "Contact us to request access to, correction of, or deletion of your personal information.",
      ]] },
      { h: "Security", p: ["We use encryption in transit, access controls, row-level database security and private file storage. No method of transmission or storage is completely secure, but we work to protect your information."] },
      { h: "Children", p: ["Our services are intended for adults. We do not knowingly collect information from children under 13."] },
      { h: "Contact", p: ["Questions about this policy can be sent through our contact page. [Company legal name, mailing address and privacy contact email to be added.]"] },
    ]} />
  );
}
