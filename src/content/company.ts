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
    "Full-service home construction, remodeling and renovation for homeowners in communities across Indiana.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  // Contact — provided by Empire State Inc. on 2026-12-09
  phone: "(559) 488-9180" as string | null,
  phoneE164: "+15594889180" as string | null,
  email: "Admin@Empirestateinc.com" as string | null,

  // Business address — provided by Empire State Inc. on 2026-12-09.
  // Set to null to hide it (e.g. if customers are not received at this address).
  address: {
    street: "3615 Orchard Dr, Apt 1",
    city: "Hammond",
    state: "IN",
    zip: "46323",
  } as null | {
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

  serviceArea: ["Indianapolis", "Carmel", "Fishers", "Noblesville", "Fort Wayne", "Evansville", "South Bend", "Hammond", "Gary", "Bloomington", "Lafayette", "Muncie"],
  state: "Indiana",
  stateCode: "IN",
} as const;

/**
 * True while the site still shows sample project illustrations or lacks verified credentials.
 * Set USES_SAMPLE_PROJECTS to false once real project photos replace the Unsplash inspiration photos (src/content/photos.ts).
 */
export const USES_SAMPLE_PROJECTS = true;
export const isDemoMode = USES_SAMPLE_PROJECTS || company.phone === null || company.email === null;

export const telHref = company.phoneE164 ? `tel:${company.phoneE164}` : null;
