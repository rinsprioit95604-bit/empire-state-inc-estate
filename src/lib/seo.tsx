import type { Metadata } from "next";
import { company } from "@/content/company";
import { publicEnv } from "@/lib/env";

const abs = (path: string) => new URL(path, publicEnv.siteUrl).toString();

export function pageMetadata({ title, description, path, image }: { title: string; description: string; path: string; image?: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: abs(path), images: image ? [{ url: image }] : undefined },
    twitter: { title, description },
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify escapes quotes; additionally neutralise "</script" sequences.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * Organization / HomeAndConstructionBusiness schema. Only verified fields are emitted:
 * no address, phone, hours, ratings or reviews until they exist in company.ts.
 * LocalBusiness type is used only once a phone or address is available (Google requires contact info).
 */
export function organizationSchema() {
  const sameAs = Object.values(company.social).filter(Boolean);
  const eligibleLocal = Boolean(company.phoneE164 || company.address);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": eligibleLocal ? "HomeAndConstructionBusiness" : "Organization",
    "@id": abs("/#organization"),
    name: company.name,
    url: abs("/"),
    logo: abs("/icon.svg"),
    description: company.description,
    areaServed: { "@type": "State", name: "Indiana", containedInPlace: { "@type": "Country", name: "United States" } },
  };
  if (company.phoneE164) data.telephone = company.phoneE164;
  if (company.email) data.email = company.email;
  if (sameAs.length) data.sameAs = sameAs;
  if (company.address) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: company.address.street,
      addressLocality: company.address.city,
      addressRegion: company.address.state,
      postalCode: company.address.zip,
      addressCountry: "US",
    };
  }
  return data;
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function serviceSchema({ name, description, path, areas }: { name: string; description: string; path: string; areas: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    serviceType: name,
    description,
    url: abs(path),
    provider: { "@id": abs("/#organization") },
    areaServed: areas.map((c) => ({ "@type": "City", name: `${c}, IN` })),
  };
}

/**
 * Note: Google currently shows FAQ rich results only for authoritative government/health sites.
 * We still render FAQs as visible content but do NOT emit FAQPage markup (brief: "only where eligible").
 */
export const FAQ_SCHEMA_ELIGIBLE = false;
