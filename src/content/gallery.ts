import type { SceneKind } from "@/components/gallery/Scene";

/**
 * DEMONSTRATION gallery: illustrated before/after concepts showing the kinds of transformations
 * Empire State Inc. offers. Every item is labelled "Illustration" in the UI. Replace with real,
 * photographed projects (before + after taken from the same angle) as they are completed.
 */
export type GalleryItem = {
  id: string;
  title: string;
  category: "Kitchens" | "Bathrooms" | "Living spaces" | "Basements" | "Exteriors" | "Outdoor living" | "Utility spaces";
  kind: SceneKind;
  palette: number;
  changes: string[];
};

export const galleryItems: GalleryItem[] = [
  { id: "kitchen-open", title: "Open-plan kitchen with island", category: "Kitchens", kind: "kitchen", palette: 0, changes: ["Dated oak cabinets replaced", "Waterfall island with pendants", "Larger window for daylight"] },
  { id: "kitchen-sage", title: "Two-tone kitchen refresh", category: "Kitchens", kind: "kitchen", palette: 1, changes: ["Painted cabinetry", "Quartz counters", "Layered lighting"] },
  { id: "bath-spa", title: "Spa-style walk-in shower", category: "Bathrooms", kind: "bath", palette: 0, changes: ["Tub-to-shower conversion", "Floor-to-ceiling tile", "Floating vanity"] },
  { id: "bath-modern", title: "Modern hall bath update", category: "Bathrooms", kind: "bath", palette: 1, changes: ["Pink tile removed", "Waterproofed shower", "New vanity and mirror"] },
  { id: "living-open", title: "Living room with fireplace wall", category: "Living spaces", kind: "living", palette: 0, changes: ["Wall removed for open flow", "Window wall added", "Hardwood replaces carpet"] },
  { id: "living-light", title: "Bright family room", category: "Living spaces", kind: "living", palette: 1, changes: ["Larger windows", "Built-in media wall", "New flooring"] },
  { id: "basement-family", title: "Finished basement family room", category: "Basements", kind: "basement", palette: 0, changes: ["Moisture fixed before framing", "Insulated walls and ceiling", "Wet bar and lighting"] },
  { id: "basement-guest", title: "Basement guest suite", category: "Basements", kind: "basement", palette: 1, changes: ["Egress window", "Recessed lighting", "Durable LVP flooring"] },
  { id: "exterior-farmhouse", title: "Modern farmhouse exterior", category: "Exteriors", kind: "exterior", palette: 0, changes: ["New siding and roof", "Black-framed windows", "Landscape lighting"] },
  { id: "exterior-sage", title: "Curb-appeal makeover", category: "Exteriors", kind: "exterior", palette: 1, changes: ["Fresh siding color", "New garage door", "Landscaping"] },
  { id: "deck-covered", title: "Covered composite deck", category: "Outdoor living", kind: "deck", palette: 0, changes: ["Cracked slab removed", "Composite decking", "Pergola with string lights"] },
  { id: "deck-patio", title: "Outdoor living retreat", category: "Outdoor living", kind: "deck", palette: 1, changes: ["Frost-depth footings", "Built-in seating", "Railing upgrade"] },
  { id: "bedroom-primary", title: "Primary bedroom with built-ins", category: "Living spaces", kind: "bedroom", palette: 0, changes: ["Accent wall", "Custom wardrobe", "Statement pendant"] },
  { id: "bedroom-calm", title: "Calm guest bedroom", category: "Living spaces", kind: "bedroom", palette: 1, changes: ["New flooring", "Closet system", "Larger window"] },
  { id: "mudroom-lockers", title: "Mudroom with lockers", category: "Utility spaces", kind: "mudroom", palette: 0, changes: ["Built-in lockers and bench", "Durable tile floor", "Hooks and storage cubbies"] },
  { id: "mudroom-entry", title: "Family drop zone", category: "Utility spaces", kind: "mudroom", palette: 1, changes: ["Clutter cleared", "Painted cabinetry", "Shoe storage"] },
  { id: "laundry-cabinets", title: "Laundry room with folding counter", category: "Utility spaces", kind: "laundry", palette: 0, changes: ["Upper cabinets", "Folding counter", "Tall broom closet"] },
  { id: "laundry-bright", title: "Bright laundry upgrade", category: "Utility spaces", kind: "laundry", palette: 1, changes: ["Finished walls and floor", "Hidden plumbing", "Storage tower"] },
];

export const galleryCategories = ["All", "Kitchens", "Bathrooms", "Living spaces", "Basements", "Exteriors", "Outdoor living", "Utility spaces"] as const;
