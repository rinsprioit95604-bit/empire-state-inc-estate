import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Terms & Conditions", description: "Terms that apply to use of the Empire State Inc. website and customer portal.", path: "/terms" });

export default function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions" path="/terms" updated="December 9, 2026" sections={[
      { h: "Using this website", p: ["By using this website you agree to these terms. If you do not agree, please do not use the site."] },
      { h: "Estimates and information", p: ["Information on this website is general and for planning purposes. Submitting an estimate request does not create a contract. Any estimate is prepared after we assess your project and is subject to a separate written agreement. Prices, timelines and availability are not guaranteed until confirmed in a signed contract."] },
      { h: "Illustrations", p: ["Renderings, drawings and sample layouts on this site are illustrations and do not represent completed projects unless clearly identified as such."] },
      { h: "Customer accounts", p: ["You are responsible for keeping your login credentials secure and for activity under your account. Provide accurate information and notify us of any unauthorized use. We may suspend accounts that are misused."] },
      { h: "Uploads", p: ["When you upload photos or documents, you confirm you have the right to share them and grant us permission to use them to evaluate and perform your project. Do not upload unlawful content or files containing malware."] },
      { h: "Acceptable use", p: [["Do not attempt to access data or accounts that are not yours.", "Do not interfere with the site's security, operation or other users.", "Do not submit false, spam or automated requests."]] },
      { h: "Intellectual property", p: ["Content on this website, including text, design, logos and graphics, belongs to Empire State Inc. or its licensors and may not be copied without permission."] },
      { h: "Limitation of liability", p: ["To the extent permitted by law, the website is provided “as is” without warranties, and we are not liable for indirect or consequential damages arising from use of the site. Construction services are governed by your written contract."] },
      { h: "Governing law", p: ["These terms are governed by the laws of the State of Indiana."] },
      { h: "Changes", p: ["We may update these terms. The “Last updated” date shows the current version."] },
    ]} />
  );
}
