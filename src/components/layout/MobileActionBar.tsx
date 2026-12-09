import Link from "next/link";
import { PhoneLink } from "@/components/ui/PhoneLink";

/**
 * Phone-only bottom bar: the two actions a homeowner on a phone wants, always one thumb away.
 * Hidden from md up, where the header already shows the phone number and estimate button.
 */
export function MobileActionBar() {
  return (
    <>
      <div aria-hidden className="h-[calc(4.25rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-canvas/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden"
      >
        <PhoneLink label="Call now" className="btn btn-outline min-h-12 w-full px-3" />
        <Link href="/estimate" className="btn btn-gold min-h-12 w-full px-3">Free Estimate</Link>
      </nav>
    </>
  );
}
