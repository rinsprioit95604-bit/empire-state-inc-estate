import { LegalPage } from "@/components/ui/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Accessibility Statement", description: "Empire State Inc.'s commitment to an accessible website.", path: "/accessibility" });

export default function AccessibilityPage() {
  return (
    <LegalPage title="Accessibility Statement" path="/accessibility" updated="December 9, 2026" sections={[
      { h: "Our commitment", p: ["We want everyone to be able to use our website. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA."] },
      { h: "What we've done", p: [[
        "Semantic HTML with headings, landmarks and a skip-to-content link.",
        "Full keyboard navigation with visible focus indicators.",
        "Form fields with labels, clear error messages and announcements for assistive technology.",
        "Color contrast checked against WCAG AA for text.",
        "Animations and 3D scenes respect your device's “reduce motion” setting, with static alternatives.",
        "Interactive components such as the before-and-after slider work with a keyboard.",
      ]] },
      { h: "Known limitations", p: ["The 3D house renderings are decorative and are hidden from screen readers; their content is described in the surrounding text. Some uploaded documents provided by third parties may not be fully accessible."] },
      { h: "Feedback", p: ["If you have difficulty using any part of this website, please tell us through the contact page and we will provide the information in another way and work to fix the issue."] },
    ]} />
  );
}
