"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function ThankYou() {
  const params = useSearchParams();
  const inquiry = params.get("inquiry");
  const eventId = params.get("event");
  const service = params.get("service") ?? undefined;
  const valid = inquiry && /^ESI-[A-Z0-9]{6,12}$/.test(inquiry);

  useEffect(() => {
    // Conversion fires once per event id, even if the page is refreshed.
    if (valid && eventId) track("generate_lead", { form_name: "estimate", service, inquiry_id: inquiry }, { eventId, once: true });
  }, [valid, eventId, inquiry, service]);

  return (
    <>
      <p className="dimension">Request received</p>
      <h1 className="t-h1 mt-6">Thank you. We&apos;ve got your request.</h1>
      {valid && inquiry !== "ESI-RECEIVED" && (
        <div className="mt-10 border-l-2 border-gold pl-6">
          <p className="text-warm/70">Your inquiry ID</p>
          <p className="mt-1 font-display text-4xl tracking-wide text-gold">{inquiry}</p>
          <p className="mt-2 text-sm text-warm/60">Keep this for your records. It&apos;s also in your confirmation email.</p>
        </div>
      )}
      <p className="t-lead mt-10 text-warm/80">
        Our team will review your project and contact you by your preferred method to schedule a consultation. Any estimate is
        prepared after we assess the project — we don&apos;t quote fixed prices before then.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/register" className="btn btn-gold">Create an account to track it</Link>
        <Link href="/projects" className="btn btn-outline-light">Browse our projects</Link>
      </div>
    </>
  );
}
