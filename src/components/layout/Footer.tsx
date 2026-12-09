import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { CookieSettingsButton } from "@/components/layout/ConsentBanner";
import { company } from "@/content/company";
import { services } from "@/content/services";
import { cities } from "@/content/locations";

const legal = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/cookie-policy", label: "Cookie Policy" },
  { href: "/accessibility", label: "Accessibility" },
];

const socials = Object.entries(company.social).filter(([, url]) => Boolean(url)) as [string, string][];

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="band-dark bg-canvas text-fg/75">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-12 md:gap-12 md:py-16">
        <div className="col-span-2 md:col-span-4">
          <Logo variant="light" />
          <p className="mt-5 max-w-sm text-[0.95rem]">{company.description}</p>
          <div className="mt-6 space-y-2 text-[0.95rem]">
            <PhoneLink className="inline-flex items-center gap-2 text-fg hover:text-accent-fg" />
            {company.email && (
              <p><a href={`mailto:${company.email}`} className="text-fg hover:text-accent-fg">{company.email}</a></p>
            )}
            {company.address ? (
              <address className="not-italic">
                {company.address.street}<br />{company.address.city}, {company.address.state} {company.address.zip}
              </address>
            ) : (
              <p>Serving homeowners across Indiana.</p>
            )}
            {company.licenseNumber && <p>License #{company.licenseNumber}</p>}
          </div>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-4 text-sm">
              {socials.map(([name, url]) => (
                <li key={name}><a href={url} rel="noopener noreferrer" target="_blank" className="capitalize hover:text-accent-fg">{name.replace(/([A-Z])/g, " $1")}</a></li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Services" className="col-span-2 md:col-span-4">
          <h2 className="font-sans text-sm font-semibold text-fg">Services</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-[0.93rem]">
            {services.map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-accent-fg">{s.name}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Service areas" className="md:col-span-2">
          <h2 className="font-sans text-sm font-semibold text-fg">Service areas</h2>
          <ul className="mt-4 space-y-2 text-[0.93rem]">
            {cities.map((c) => (
              <li key={c.slug}><Link href={`/locations/${c.slug}`} className="hover:text-accent-fg">{c.name}, IN</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company" className="md:col-span-2">
          <h2 className="font-sans text-sm font-semibold text-fg">Company</h2>
          <ul className="mt-4 space-y-2 text-[0.93rem]">
            {[["About", "/about"], ["Our Process", "/process"], ["Why Choose Us", "/why-choose-us"], ["Projects", "/projects"], ["Before & After", "/before-after"], ["Blog", "/blog"], ["FAQ", "/faq"], ["Contact", "/contact"], ["Customer login", "/login"]].map(([l, h]) => (
              <li key={h}><Link href={h} className="hover:text-accent-fg">{l}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-3 py-6 text-sm md:flex-row md:items-center md:justify-between">
          <p>© <CopyrightYear /> {company.legalName ?? company.name} All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {legal.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-accent-fg">{l.label}</Link></li>)}
            <li><CookieSettingsButton className="hover:text-accent-fg" /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
