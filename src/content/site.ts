/** Shared marketing copy: process steps, general FAQs, advantages, estimate form options. */

export const processSteps = [
  { n: 1, title: "Initial Consultation", body: "We talk through your goals, timeline and budget range — by phone, video or at your home." },
  { n: 2, title: "Project Assessment", body: "We visit the property, measure, and check structure, systems and site conditions." },
  { n: 3, title: "Estimate & Planning", body: "You receive a detailed written estimate and a plan for design, selections and permits." },
  { n: 4, title: "Project Scheduling", body: "We confirm start dates, order long-lead materials and line up trades and inspections." },
  { n: 5, title: "Construction & Remodeling", body: "Our team builds with daily cleanup, regular updates and a single point of contact." },
  { n: 6, title: "Final Inspection", body: "We walk the finished project with you, complete the punch list and close out permits." },
];

/**
 * Advantages shown in "Why Choose Us". These describe HOW the company works (process commitments),
 * not unverified credentials. Credential claims (license, insurance, years, warranty) are rendered
 * separately and only when present in company.ts.
 */
export const advantages = [
  { title: "Written, itemized estimates", body: "Every estimate is in writing and broken down, so you can see where your money goes." },
  { title: "One accountable project lead", body: "A single point of contact coordinates every trade and keeps you informed." },
  { title: "Changes approved in writing", body: "No surprise invoices: any change in scope is priced and approved before work proceeds." },
  { title: "Respect for your home", body: "Floor protection, dust control and daily cleanup are standard on every job site." },
  { title: "Online project portal", body: "Track requests, appointments, project status and documents from your customer dashboard." },
  { title: "Indiana only", body: "We work exclusively in Indiana, so we know its homes, building codes and weather — from lake-effect snow to Ohio River humidity." },
];

export const generalFaqs = [
  { q: "Is the estimate really free?", a: "Yes. Submitting a request and the initial consultation are free and carry no obligation." },
  { q: "Can you give me a price over the phone?", a: "We can discuss typical ranges, but an accurate estimate requires seeing the property and understanding your selections. We won't promise a fixed price before an assessment." },
  { q: "Which areas do you serve?", a: "We serve homeowners throughout the state of Indiana, including Indianapolis, Carmel, Fishers, Noblesville, Fort Wayne, Evansville, South Bend, Hammond, Gary, Bloomington, Lafayette and Muncie. We do not take projects outside Indiana." },
  { q: "Do you pull permits?", a: "Yes. When a project requires permits, we prepare the applications and coordinate inspections with the local building department." },
  { q: "How do I track my project?", a: "Create a free customer account to see your requests, appointments, project status, documents and messages in one place." },
  { q: "What happens after I submit an estimate request?", a: "You receive a confirmation with your inquiry ID. Our team reviews the details and contacts you by your preferred method to schedule a consultation." },
];

export const budgetRanges = ["Under $10,000", "$10,000 – $25,000", "$25,000 – $50,000", "$50,000 – $100,000", "$100,000 – $250,000", "$250,000+", "Not sure yet"];
export const startOptions = ["As soon as possible", "Within 1–3 months", "Within 3–6 months", "6+ months", "Just exploring"];
export const timelineOptions = ["Flexible", "Under 1 month", "1–3 months", "3–6 months", "6–12 months", "12+ months"];
export const propertyTypes = ["Single-family home", "Townhome / condo", "Multi-family", "Vacant lot", "Commercial property", "Other"];

export const blogCategories = [
  { slug: "home-construction", name: "Home Construction" },
  { slug: "kitchen-remodeling", name: "Kitchen Remodeling" },
  { slug: "bathroom-renovation", name: "Bathroom Renovation" },
  { slug: "home-improvement", name: "Home Improvement" },
  { slug: "interior-design", name: "Interior Design" },
  { slug: "construction-planning", name: "Construction Planning" },
  { slug: "home-maintenance", name: "Home Maintenance" },
];
