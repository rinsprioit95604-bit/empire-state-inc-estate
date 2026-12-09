import { Suspense } from "react";
import type { Metadata } from "next";
import { ThankYou } from "./ThankYou";

export const metadata: Metadata = {
  title: "Thank you — request received",
  robots: { index: false, follow: false },
  alternates: { canonical: "/estimate/thank-you" },
};

export default function ThankYouPage() {
  return (
    <section className="bg-canvas pb-24 pt-40 text-fg">
      <div className="container-x max-w-3xl">
        <Suspense fallback={<p className="text-fg/70">Loading your confirmation…</p>}>
          <ThankYou />
        </Suspense>
      </div>
    </section>
  );
}
