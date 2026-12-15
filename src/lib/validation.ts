import { z } from "zod";
import { services } from "@/content/services";
import { budgetRanges, propertyTypes, startOptions, timelineOptions } from "@/content/site";

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[^\d+]/g, ""))
  .refine((v) => /^(\+?1)?\d{10}$/.test(v), "Enter a 10-digit US phone number");

const name = (label: string) => z.string().trim().min(1, `${label} is required`).max(80, `${label} is too long`);

export const serviceSlugs = services.map((s) => s.slug) as [string, ...string[]];

export const estimateStep1 = z.object({
  firstName: name("First name"),
  lastName: name("Last name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  phone,
});

const US_STATES = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "));

export const estimateStep2 = z.object({
  propertyAddress: z.string().trim().min(3, "Enter the property address").max(200),
  city: z.string().trim().min(2, "Enter the city").max(80),
  state: z.string().trim().length(2, "Use the 2-letter state code").transform((s) => s.toUpperCase())
    .refine((s) => US_STATES.has(s), "Enter a valid US state code (e.g. IN, TX, NY)"),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a 5-digit ZIP code"),
  propertyType: z.enum(propertyTypes as [string, ...string[]], { message: "Choose a property type" }),
  propertyUse: z.enum(["residential", "commercial"]),
});

export const estimateStep3 = z.object({
  service: z.enum(serviceSlugs, { message: "Choose a service" }),
  description: z.string().trim().min(20, "Tell us a little more (at least 20 characters)").max(5000),
  budget: z.enum(budgetRanges as [string, ...string[]], { message: "Choose a budget range" }),
  desiredStart: z.enum(startOptions as [string, ...string[]], { message: "Choose a start date" }),
  timeline: z.enum(timelineOptions as [string, ...string[]], { message: "Choose a timeline" }),
});

export const estimateStep4 = z.object({
  notes: z.string().trim().max(5000).optional().default(""),
  preferredContact: z.enum(["phone", "email", "text", "any"]),
  acceptTerms: z.literal(true, { message: "Please agree to the Privacy Policy and Terms to continue" }),
  marketingOptIn: z.boolean().default(false),
});

export const estimateSchema = estimateStep1.merge(estimateStep2).merge(estimateStep3).merge(estimateStep4);
export type EstimateInput = z.infer<typeof estimateSchema>;

export const UPLOAD_LIMITS = {
  maxFiles: 8,
  maxBytes: 10 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"],
};

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z.union([phone, z.literal("")]).optional(),
  subject: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(5, "Please enter a message").max(5000),
  acceptPrivacy: z.literal(true, { message: "Please agree to the Privacy Policy" }),
});

export const consultationSchema = estimateStep1.extend({
  service: z.enum(serviceSlugs, { message: "Choose a service" }),
  city: z.string().trim().min(2, "Enter the city").max(80),
  address: z.string().trim().max(200).optional().default(""),
  requestedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  requestedWindow: z.enum(["morning", "midday", "afternoon", "evening", "flexible"]),
  meetingMode: z.enum(["onsite", "phone", "video"]),
  notes: z.string().trim().max(2000).optional().default(""),
  acceptTerms: z.literal(true, { message: "Please agree to the Privacy Policy and Terms to continue" }),
  marketingOptIn: z.boolean().default(false),
});

export const MARKETING_CONSENT_TEXT =
  "Yes, send me occasional emails from Empire State Inc. about home projects and offers. I can unsubscribe at any time.";
export const TERMS_CONSENT_TEXT =
  "I agree to the Privacy Policy and Terms & Conditions, and to be contacted about this request by my preferred method.";

/** Flattens Zod issues into { field: message } for form display. */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
