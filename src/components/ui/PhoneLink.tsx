"use client";

import Link from "next/link";
import { company, telHref } from "@/content/company";
import { track } from "@/lib/analytics";

/**
 * Click-to-call button. Until a real phone number is configured in company.ts it links to the
 * contact page instead of rendering a fake number, so the button is never non-functional.
 */
export function PhoneLink({ className = "", label }: { className?: string; label?: string }) {
  if (!telHref || !company.phone) {
    return (
      <Link href="/contact" className={className}>
        <PhoneIcon />
        Contact our team
      </Link>
    );
  }
  return (
    <a href={telHref} className={className}
      onClick={() => track("phone_click", { phone_location: label ?? "header" }, { eventId: undefined })}>
      <PhoneIcon />
      {label ?? company.phone}
    </a>
  );
}

function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}
