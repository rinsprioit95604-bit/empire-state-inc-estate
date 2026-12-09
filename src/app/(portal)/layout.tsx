import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { PortalNav } from "@/components/portal/PortalNav";
import { signOutAction } from "@/app/(site)/(auth)/actions";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas-alt">
      <a href="#portal-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 btn btn-gold z-[70]">Skip to content</a>
      <header className="band-dark sticky top-0 z-40 border-b border-line bg-canvas">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Link href="/" aria-label="Empire State Inc. website"><Logo /></Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/estimate" className="btn btn-gold hidden !min-h-10 !py-2 text-sm sm:inline-flex">New project request</Link>
            <form action={signOutAction}><button type="submit" className="btn btn-outline-light !min-h-10 !py-2 text-sm">Sign out</button></form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[15rem_1fr]">
        <PortalNav />
        <main id="portal-main" className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
