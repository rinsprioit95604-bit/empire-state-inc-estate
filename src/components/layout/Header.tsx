"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { services } from "@/content/services";
import { cities } from "@/content/locations";

const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services", menu: "services" as const },
  { href: "/projects", label: "Projects" },
  { href: "/locations", label: "Service Areas", menu: "areas" as const },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menu, setMenu] = useState<null | "services" | "areas">(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close menus on route change
    setMobileOpen(false);
    setMenu(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setMobileOpen(false), setMenu(null));
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const open = (m: typeof menu) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(m);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setMenu(null), 140);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        overHero ? "bg-transparent border-b border-transparent" : "bg-canvas/90 backdrop-blur-md border-b border-line"
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 btn btn-gold z-[70]">Skip to content</a>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" aria-label="Empire State Inc. — home" className="shrink-0">
          <Logo variant="light" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 whitespace-nowrap text-[0.94rem] text-fg/85">
            {nav.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href} className="relative"
                  onMouseEnter={item.menu ? () => open(item.menu!) : undefined}
                  onMouseLeave={item.menu ? scheduleClose : undefined}>
                  <div className="flex items-center">
                    <Link href={item.href} aria-current={active ? "page" : undefined}
                      className={`px-3 py-2 transition-colors hover:text-fg ${active ? "text-fg" : ""}`}>
                      {item.label}
                    </Link>
                    {item.menu && (
                      <button type="button" aria-expanded={menu === item.menu} aria-controls={`menu-${item.menu}`}
                        aria-label={`Show ${item.label} menu`} onClick={() => setMenu(menu === item.menu ? null : item.menu!)}
                        className="-ml-2 p-1.5 text-fg/60 hover:text-fg">
                        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                      </button>
                    )}
                  </div>
                  {active && <span className="absolute inset-x-3 -bottom-[0.95rem] h-px bg-gold" aria-hidden />}
                  <AnimatePresence>
                    {item.menu && menu === item.menu && (
                      <motion.div id={`menu-${item.menu}`}
                        initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.2, 0.7, 0.1, 1] }}
                        className={`absolute left-0 top-full pt-4 ${item.menu === "services" ? "w-[38rem]" : "w-[30rem]"}`}>
                        <div className="rounded-sm border border-line bg-canvas p-5 shadow-2xl">
                          {item.menu === "services" ? (
                            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                              {services.map((s) => (
                                <li key={s.slug}>
                                  <Link href={`/services/${s.slug}`} className="block py-1.5 text-fg/80 hover:text-accent-fg">{s.name}</Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                              {cities.map((c) => (
                                <li key={c.slug}>
                                  <Link href={`/locations/${c.slug}`} className="flex justify-between py-1.5 text-fg/80 hover:text-accent-fg">
                                    {c.name}<span className="text-fg/40 text-xs">{c.county.replace(" County", "")}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <PhoneLink className="hidden xl:inline-flex btn btn-outline-light !min-h-11 !px-4 text-sm" />
          <Link href="/estimate" className="hidden sm:inline-flex btn btn-gold !min-h-11 !px-5 text-sm">Get Free Estimate</Link>
          <button type="button" className="lg:hidden p-2.5 text-fg" aria-expanded={mobileOpen} aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen((v) => !v)}>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6">
              {mobileOpen ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 7h18M3 12h18M3 17h12" />}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav id="mobile-nav" aria-label="Mobile"
            initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-x-0 top-[4.5rem] bottom-0 overflow-y-auto bg-canvas border-t border-line">
            <div className="container-x py-6">
              <ul className="divide-y divide-line">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="block py-4 font-display text-2xl text-fg">{item.label}</Link>
                    {item.menu === "services" && (
                      <ul className="grid grid-cols-1 gap-1 pb-4 sm:grid-cols-2">
                        {services.map((s) => (
                          <li key={s.slug}><Link href={`/services/${s.slug}`} className="block py-1.5 text-fg/70">{s.name}</Link></li>
                        ))}
                      </ul>
                    )}
                    {item.menu === "areas" && (
                      <ul className="flex flex-wrap gap-x-6 gap-y-1 pb-4">
                        {cities.map((c) => (
                          <li key={c.slug}><Link href={`/locations/${c.slug}`} className="block py-1.5 text-fg/70">{c.name}</Link></li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-6 grid gap-3">
                <Link href="/estimate" className="btn btn-gold">Get Free Estimate</Link>
                <PhoneLink className="btn btn-outline-light" />
                <Link href="/login" className="btn btn-outline-light">Customer login</Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
