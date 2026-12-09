/**
 * Single source of truth for business facts.
 *
 * IMPORTANT: every value that has not been confirmed by Empire State Inc. is `null`.
 * Components hide null values, and structured data omits them. Never fill these with
 * guesses — replace them only with verified information from the company.
 */
export const company = {
  name: "Empire State Inc.",
  legalName: null as string | null,
  tagline: "Building Your Dream Home. Creating Your Future.",
  description:
    "Full-service home construction, remodeling and renovation for homeowners in Indianapolis, Carmel, Fishers and Noblesville, Indiana.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  // Contact — PENDING: provide real values
  phone: null as string | null, // display format, e.g. "(317) 555-0100"
  phoneE164: null as string | null, // e.g. "+13175550100"
  email: null as string | null,

  // Only set if the company has a real, staffed office address. Leave null for a service-area business.
  address: null as null | {
    street: string;
    city: string;
    state: string;
    zip: string;
  },
  hours: null as null | { days: string; opens: string; closes: string }[],

  // Credentials — shown ONLY when verified
  licenseNumber: null as string | null,
  insured: null as boolean | null,
  yearsInBusiness: null as number | null,
  foundedYear: null as number | null,
  warranty: null as string | null,
  certifications: [] as string[],

  social: {
    facebook: null as string | null,
    instagram: null as string | null,
    linkedin: null as string | null,
    youtube: null as string | null,
    googleBusinessProfile: null as string | null,
  },

  serviceArea: ["Indianapolis", "Carmel", "Fishers", "Noblesville"],
  state: "Indiana",
  stateCode: "IN",
} as const;

/** True while real company details are still missing — drives the visible demo notice. */
export const isDemoMode = company.phone === null || company.email === null;

export const telHref = company.phoneE164 ? `tel:${company.phoneE164}` : null;
