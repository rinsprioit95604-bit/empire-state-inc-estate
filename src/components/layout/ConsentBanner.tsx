"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readConsent, writeConsent } from "@/lib/analytics";

/** Cookie choices. Nothing is pre-selected; "Reject non-essential" is as prominent as "Accept all". */
export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads localStorage after mount
    if (!readConsent().decided) setOpen(true);
    const reopen = () => {
      const c = readConsent();
      setAnalytics(c.analytics);
      setMarketing(c.marketing);
      setCustom(true);
      setOpen(true);
    };
    window.addEventListener("esi:open-consent", reopen);
    return () => window.removeEventListener("esi:open-consent", reopen);
  }, []);

  if (!open) return null;

  const save = (c: { analytics: boolean; marketing: boolean }) => {
    writeConsent(c);
    setOpen(false);
  };

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="consent-title"
      className="fixed inset-x-3 bottom-3 z-[60] md:left-auto md:right-6 md:bottom-6 md:max-w-md band-dark bg-canvas-alt text-fg border border-line rounded-sm p-5 shadow-2xl">
      <h2 id="consent-title" className="font-sans text-base font-semibold">Your cookie choices</h2>
      <p className="mt-2 text-sm text-fg/75">
        We use essential cookies to run this site. With your permission, we&apos;d also use analytics and advertising
        cookies to understand visits and measure our ads. See our <Link href="/cookie-policy" className="underline">Cookie Policy</Link>.
      </p>
      {custom && (
        <fieldset className="mt-4 space-y-3 text-sm">
          <legend className="sr-only">Cookie categories</legend>
          <label className="flex items-start gap-3"><input type="checkbox" checked disabled className="mt-1 accent-[#c5a46d]" /> <span><b>Essential</b> — required for forms, sign-in and security.</span></label>
          <label className="flex items-start gap-3"><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1 accent-[#c5a46d]" /> <span><b>Analytics</b> — anonymous usage measurement (Google Analytics).</span></label>
          <label className="flex items-start gap-3"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-1 accent-[#c5a46d]" /> <span><b>Advertising</b> — measure and personalize ads (Google Ads, Meta).</span></label>
        </fieldset>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-gold !min-h-10 !py-2 text-sm" onClick={() => save({ analytics: true, marketing: true })}>Accept all</button>
        <button className="btn btn-outline-light !min-h-10 !py-2 text-sm" onClick={() => save({ analytics: false, marketing: false })}>Reject non-essential</button>
        {custom ? (
          <button className="btn btn-outline-light !min-h-10 !py-2 text-sm" onClick={() => save({ analytics, marketing })}>Save choices</button>
        ) : (
          <button className="text-sm underline px-2" onClick={() => setCustom(true)}>Customize</button>
        )}
      </div>
    </div>
  );
}

export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("esi:open-consent"))}>
      Cookie settings
    </button>
  );
}
