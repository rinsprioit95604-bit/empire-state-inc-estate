import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import { Analytics } from "@/components/layout/Analytics";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { JsonLd, organizationSchema } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={organizationSchema()} />
      <Header />
      <main id="main">{children}</main>
      <DemoNotice />
      <Footer />
      <MobileActionBar />
      <ConsentBanner />
      <Analytics />
      <SmoothScroll />
    </>
  );
}
