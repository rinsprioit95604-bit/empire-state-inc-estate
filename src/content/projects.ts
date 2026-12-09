/**
 * DEMONSTRATION ONLY. These sample entries show how the portfolio will look. They are rendered with
 * illustrations and a visible "Illustration" badge, and must be replaced with real completed projects
 * (managed in the admin CMS in Phase 4) before launch.
 */
export type SampleProject = {
  slug: string;
  name: string;
  city: string;
  category: string;
  kind: "exterior" | "kitchen" | "bath" | "basement" | "deck";
  description: string;
};

export const sampleProjects: SampleProject[] = [
  { slug: "sample-modern-farmhouse", name: "Sample: Modern farmhouse", city: "Carmel", category: "New Home Construction", kind: "exterior",
    description: "Example layout for a new-construction case study: lot, plan, build timeline and finished photographs." },
  { slug: "sample-open-kitchen", name: "Sample: Open-plan kitchen", city: "Indianapolis", category: "Kitchen Remodeling", kind: "kitchen",
    description: "Example layout for a kitchen remodel: wall removal, island, lighting and before/after photographs." },
  { slug: "sample-primary-bath", name: "Sample: Primary bath", city: "Fishers", category: "Bathroom Remodeling", kind: "bath",
    description: "Example layout for a bathroom remodel: tub-to-shower conversion and tile details." },
  { slug: "sample-basement", name: "Sample: Finished basement", city: "Noblesville", category: "Basement Finishing", kind: "basement",
    description: "Example layout for a basement finish: family room, bath and egress window." },
  { slug: "sample-deck", name: "Sample: Covered deck", city: "Fishers", category: "Deck & Patio Construction", kind: "deck",
    description: "Example layout for an outdoor living project." },
];
