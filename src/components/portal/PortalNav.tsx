"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/requests", label: "Estimate requests" },
  { href: "/dashboard/appointments", label: "Appointments" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/documents", label: "Documents" },
  { href: "/dashboard/messages", label: "Messages" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/profile", label: "Profile & settings" },
];

export function PortalNav() {
  const path = usePathname();
  return (
    <nav aria-label="Customer portal">
      <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((i) => {
          const active = i.href === "/dashboard" ? path === i.href : path.startsWith(i.href);
          return (
            <li key={i.href} className="shrink-0">
              <Link href={i.href} aria-current={active ? "page" : undefined}
                className={`block rounded-xs border-l-2 px-3 py-2 text-[0.95rem] ${active ? "border-gold bg-white font-semibold" : "border-transparent text-stone-dark hover:bg-white/60 hover:text-charcoal"}`}>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
