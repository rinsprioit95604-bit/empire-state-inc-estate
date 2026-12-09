/**
 * Service catalogue. Seeded into `public.services` (see scripts/generate-seed.mts) so the admin CMS
 * can take over editing in Phase 4. Remove any service the company does not actually provide.
 */
export type ServiceFaq = { q: string; a: string };
export type Service = {
  slug: string;
  name: string;
  short: string;
  intro: string;
  includes: string[];
  planning: { title: string; body: string }[];
  faqs: ServiceFaq[];
  visual: "house" | "kitchen" | "bath" | "basement" | "addition" | "roof" | "floor" | "interior" | "exterior" | "deck" | "paint" | "window" | "tools";
  seoTitle: string;
  seoDescription: string;
};

export const services: Service[] = [
  {
    slug: "new-home-construction",
    name: "New Home Construction",
    short: "Custom and semi-custom homes built from the foundation up, managed by one accountable team.",
    intro:
      "Building a new home involves hundreds of decisions — lot conditions, floor plan, structure, systems, finishes and permits. We coordinate design, scheduling, trades and inspections so you always know what happens next and what it costs.",
    includes: [
      "Lot and site evaluation before design begins",
      "Plan development with your architect or a design partner",
      "Permitting and inspection coordination",
      "Foundation, framing, roofing and envelope",
      "Mechanical, electrical and plumbing coordination",
      "Interior finishes, cabinetry and trim",
      "Final walkthrough and punch list",
    ],
    planning: [
      { title: "Budget early, refine often", body: "We build a line-item budget at the planning stage and update it as selections are made, so allowances never surprise you." },
      { title: "Indiana weather windows", body: "Foundation and framing schedules account for freeze–thaw cycles and spring rain so work is sequenced realistically." },
    ],
    faqs: [
      { q: "Do you build on a lot I already own?", a: "Yes. We start with a site evaluation covering access, utilities, soils and setbacks before any design work, so the plan fits the lot." },
      { q: "Can I bring my own house plans?", a: "Yes. We review existing plans for buildability and cost, and flag anything that may need revision before permitting." },
    ],
    visual: "house",
    seoTitle: "New Home Construction in Central Indiana | Empire State Inc.",
    seoDescription: "Custom new home construction across Indiana. Clear budgets, managed schedules, one accountable team.",
  },
  {
    slug: "general-home-construction",
    name: "General Home Construction",
    short: "Structural work, framing, rebuilds and general contracting for residential projects of any size.",
    intro:
      "Not every project fits a neat category. We act as your general contractor for structural repairs, rebuilds after damage, framing changes and multi-trade projects that need one team to coordinate the work.",
    includes: [
      "Structural framing and load-bearing wall changes (engineered where required)",
      "Damage rebuilds and repairs",
      "Multi-trade coordination under one contract",
      "Permit applications and inspection scheduling",
      "Site protection and daily cleanup",
    ],
    planning: [
      { title: "Engineering where it matters", body: "Load-bearing changes are designed with a licensed engineer when required, and documented for inspection." },
      { title: "One point of contact", body: "A single project lead coordinates every trade so you are not managing subcontractors yourself." },
    ],
    faqs: [
      { q: "Can you remove a load-bearing wall?", a: "Often, yes — with a properly sized beam and, where required, an engineer's design and a permit. We assess the structure first." },
      { q: "Do you handle insurance-related rebuilds?", a: "We can provide documentation and scope details to support your claim. Your insurer makes coverage decisions." },
    ],
    visual: "tools",
    seoTitle: "General Contractor for Home Construction | Empire State Inc.",
    seoDescription: "Residential general contracting in Indiana: structural work, rebuilds and multi-trade projects managed by one accountable team.",
  },
  {
    slug: "whole-home-remodeling",
    name: "Whole Home Remodeling",
    short: "Reimagine layout, flow and finishes across your entire home in one coordinated project.",
    intro:
      "A whole-home remodel lets you fix layout problems, update systems and unify finishes at once — usually with less disruption and better value than a string of separate projects.",
    includes: [
      "Layout and space planning",
      "Wall removal and open-concept conversions",
      "Kitchen, bath and living-area updates in one schedule",
      "Electrical, plumbing and HVAC updates as needed",
      "Consistent flooring, trim, paint and lighting throughout",
    ],
    planning: [
      { title: "Phased or all at once", body: "We help you decide whether to stay in the home with phased work or move out for a faster schedule." },
      { title: "Hidden conditions", body: "Older homes can reveal surprises behind walls. We discuss contingency up front rather than after demolition." },
    ],
    faqs: [
      { q: "Can we live in the house during the remodel?", a: "Sometimes. It depends on scope — kitchens, the only bathroom, or whole-floor work may make a temporary move more practical. We plan this with you." },
      { q: "How do you keep the budget under control?", a: "Selections and allowances are defined before work starts, and any change is priced and approved in writing before it proceeds." },
    ],
    visual: "interior",
    seoTitle: "Whole Home Remodeling in Indianapolis & Hamilton County",
    seoDescription: "Whole-home remodeling for Indiana homeowners. Layout changes, system updates and unified finishes in one managed project.",
  },
  {
    slug: "kitchen-remodeling",
    name: "Kitchen Remodeling",
    short: "Functional, beautiful kitchens — from cabinet and counter updates to full layout changes.",
    intro:
      "The kitchen is the hardest-working room in the house. We plan around how you actually cook and gather, then handle cabinetry, surfaces, plumbing, electrical, lighting and ventilation as one coordinated project.",
    includes: [
      "Layout planning and work-triangle optimization",
      "Custom, semi-custom and stock cabinetry installation",
      "Countertops, backsplash and tile",
      "Islands, pantries and storage solutions",
      "Lighting, electrical circuits and appliance hookups",
      "Ventilation and range-hood installation",
    ],
    planning: [
      { title: "Order lead times", body: "Cabinets and specialty counters can take weeks to arrive. We order early and schedule demolition around delivery." },
      { title: "Temporary kitchen", body: "We help set up a temporary prep area so daily life keeps moving during construction." },
    ],
    faqs: [
      { q: "How long does a kitchen remodel take?", a: "It depends on scope and material lead times. After a site visit we give you a schedule specific to your project — we don't quote generic timelines." },
      { q: "Can you move plumbing or gas lines?", a: "Yes, with licensed trades and permits where required. Moving an island sink or range is common in layout changes." },
    ],
    visual: "kitchen",
    seoTitle: "Kitchen Remodeling in Central Indiana | Empire State Inc.",
    seoDescription: "Kitchen remodeling across Indiana: cabinetry, counters, layout changes and lighting, fully managed.",
  },
  {
    slug: "bathroom-remodeling",
    name: "Bathroom Remodeling",
    short: "Spa-inspired primary baths, refreshed hall baths and accessible, low-maintenance designs.",
    intro:
      "Bathrooms pack plumbing, waterproofing, ventilation, tile and fixtures into a small space — so details matter. We build bathrooms that look great and stay dry for the long term.",
    includes: [
      "Walk-in showers and tub-to-shower conversions",
      "Waterproofing systems behind tile",
      "Vanities, fixtures and storage",
      "Tile floors and walls, heated floors",
      "Ventilation sized to the room",
      "Accessibility features such as grab-bar blocking and curbless entries",
    ],
    planning: [
      { title: "Waterproofing first", body: "Proper membranes and slopes are what keep a shower working for decades — we never skip them." },
      { title: "Aging in place", body: "Small decisions now, like blocking for future grab bars, make a bathroom easier to use later." },
    ],
    faqs: [
      { q: "Can you convert a tub to a walk-in shower?", a: "Yes. We assess drain location, floor structure and waterproofing needs and design the conversion accordingly." },
      { q: "Do you offer accessible bathroom designs?", a: "Yes — wider entries, curbless showers, seating and grab-bar support can be built into most remodels." },
    ],
    visual: "bath",
    seoTitle: "Bathroom Remodeling in Central Indiana | Empire State Inc.",
    seoDescription: "Bathroom remodeling across Indianapolis and Hamilton County: walk-in showers, tile, vanities and proper waterproofing.",
  },
  {
    slug: "basement-finishing",
    name: "Basement Finishing",
    short: "Turn unused basement space into living rooms, guest suites, offices or entertainment areas.",
    intro:
      "Many Indiana homes have basements with real potential. A good finish starts with moisture management, egress and insulation — then adds the rooms you want.",
    includes: [
      "Moisture assessment before framing",
      "Insulated framing and drywall",
      "Egress windows where bedrooms are planned",
      "Bathrooms, wet bars and kitchenettes",
      "Lighting, electrical and HVAC extensions",
      "Durable, moisture-tolerant flooring",
    ],
    planning: [
      { title: "Dry before finished", body: "We identify and address water issues before covering walls, so the finish lasts." },
      { title: "Bedrooms need egress", body: "A legal sleeping room needs a code-compliant egress opening. We plan for it from day one." },
    ],
    faqs: [
      { q: "My basement gets damp. Can it still be finished?", a: "Often yes, once the cause is addressed. We assess grading, drainage and walls first and recommend fixes before finishing." },
      { q: "Can you add a bathroom in the basement?", a: "Usually. It depends on drain depth; some layouts need an ejector pump. We evaluate this during the site visit." },
    ],
    visual: "basement",
    seoTitle: "Basement Finishing in Indianapolis & Hamilton County",
    seoDescription: "Basement finishing in Indiana with moisture management, egress, bathrooms and living space planned the right way.",
  },
  {
    slug: "home-additions",
    name: "Home Additions",
    short: "Add bedrooms, family rooms, sunrooms or second stories that look like they were always there.",
    intro:
      "An addition is often the best way to gain space without moving. We match rooflines, siding and interior finishes so the new space blends with the original home.",
    includes: [
      "Feasibility review: zoning setbacks, HOA rules and utilities",
      "Bump-outs, room additions and sunrooms",
      "Second-story and over-garage additions",
      "Foundation, framing and roof tie-ins",
      "Matched exterior and interior finishes",
    ],
    planning: [
      { title: "Check the rules first", body: "Setbacks, lot coverage and HOA covenants can shape what is possible — we check them before design." },
      { title: "Seamless tie-ins", body: "The roof and wall connections are where additions succeed or leak. We detail them carefully." },
    ],
    faqs: [
      { q: "Do I need HOA approval for an addition?", a: "Many Hamilton County neighborhoods have HOA architectural review. We help prepare drawings for submittal." },
      { q: "Can my home support a second story?", a: "It depends on the existing foundation and framing. An engineer's evaluation determines what reinforcement is needed." },
    ],
    visual: "addition",
    seoTitle: "Home Additions in Central Indiana | Empire State Inc.",
    seoDescription: "Room additions, sunrooms and second stories across Indiana, designed to match your home.",
  },
  {
    slug: "roofing-services",
    name: "Roofing Services",
    short: "Roof replacement, repairs and roofing for additions and new construction.",
    intro:
      "Your roof protects everything else. We inspect the full system — decking, flashing, ventilation and drainage — not just the shingles.",
    includes: [
      "Roof inspections and condition reports",
      "Full replacement and tear-off",
      "Leak diagnosis and repair",
      "Flashing, ventilation and ice-and-water protection",
      "Gutters and downspouts coordination",
    ],
    planning: [
      { title: "Ventilation matters", body: "Balanced intake and exhaust ventilation helps prevent ice dams and extends shingle life in Indiana winters." },
      { title: "Storm damage", body: "After hail or wind events, we document conditions so you can work with your insurer." },
    ],
    faqs: [
      { q: "Should I repair or replace my roof?", a: "It depends on age, extent of damage and decking condition. We inspect and explain the options with photos." },
      { q: "Do you help with storm-damage claims?", a: "We provide inspection documentation and scope details. Coverage decisions are made by your insurance company." },
    ],
    visual: "roof",
    seoTitle: "Roofing Services in Central Indiana | Empire State Inc.",
    seoDescription: "Roof replacement, repair and inspections for homes across Indiana.",
  },
  {
    slug: "flooring-installation",
    name: "Flooring Installation",
    short: "Hardwood, luxury vinyl, tile and carpet installed over properly prepared subfloors.",
    intro:
      "Great flooring starts underneath. We level and prepare subfloors, manage transitions and moisture, then install materials suited to each room.",
    includes: [
      "Hardwood and engineered wood",
      "Luxury vinyl plank and tile",
      "Porcelain and ceramic tile",
      "Subfloor repair and leveling",
      "Stair treads, trim and transitions",
    ],
    planning: [
      { title: "Acclimation", body: "Wood products need time to adjust to your home's humidity before installation — we schedule for it." },
      { title: "Right floor, right room", body: "Basements and baths need moisture-tolerant products; we help you choose accordingly." },
    ],
    faqs: [
      { q: "Can new flooring go over my existing floor?", a: "Sometimes. It depends on the existing material, height changes at doors and subfloor condition. We check before recommending." },
      { q: "What flooring works best in basements?", a: "Moisture-tolerant options such as luxury vinyl or tile are usually better choices than solid hardwood below grade." },
    ],
    visual: "floor",
    seoTitle: "Flooring Installation in Central Indiana | Empire State Inc.",
    seoDescription: "Hardwood, LVP and tile flooring installation with proper subfloor preparation for Indiana homes.",
  },
  {
    slug: "interior-renovation",
    name: "Interior Renovation",
    short: "Update living rooms, bedrooms, trim, built-ins, lighting and layout throughout your home.",
    intro:
      "Interior renovations refresh the rooms you live in every day — opening sightlines, adding built-in storage, improving lighting and modernizing finishes.",
    includes: [
      "Drywall, trim and millwork",
      "Built-ins, fireplaces and feature walls",
      "Lighting plans and fixture upgrades",
      "Staircase and railing updates",
      "Doors, hardware and closet systems",
    ],
    planning: [
      { title: "Lighting in layers", body: "Combining ambient, task and accent lighting changes how a room feels more than almost any other upgrade." },
      { title: "Sequence the trades", body: "Electrical and drywall come before trim and paint — we schedule so nothing has to be redone." },
    ],
    faqs: [
      { q: "Can you build custom built-ins?", a: "Yes — bookcases, entertainment walls, mudroom lockers and window seats are common interior projects." },
      { q: "Do you handle small interior projects?", a: "Tell us about your project. If it is outside our scope, we will say so honestly." },
    ],
    visual: "interior",
    seoTitle: "Interior Renovation in Central Indiana | Empire State Inc.",
    seoDescription: "Interior renovation in Indianapolis and Hamilton County: built-ins, trim, lighting, layout updates and finishes.",
  },
  {
    slug: "exterior-renovation",
    name: "Exterior Renovation",
    short: "Siding, trim, porches, entries and curb-appeal upgrades built for Indiana weather.",
    intro:
      "Exterior work protects your home from the elements and sets the first impression. We focus on proper weather barriers, flashing and durable materials.",
    includes: [
      "Siding replacement and repair",
      "Exterior trim, soffit and fascia",
      "Front porches and entry upgrades",
      "Weather barrier and flashing details",
      "Exterior lighting coordination",
    ],
    planning: [
      { title: "Behind the siding", body: "Housewrap and flashing details matter as much as the siding you see. We inspect sheathing when it is exposed." },
      { title: "HOA palettes", body: "Many neighborhoods restrict colors and materials. We help confirm approvals before ordering." },
    ],
    faqs: [
      { q: "What siding holds up best in Indiana?", a: "Fiber cement, quality vinyl and engineered wood all perform well when installed correctly. We compare cost and maintenance with you." },
      { q: "Can you replace rotted trim?", a: "Yes. We find and fix the cause of the moisture, not just the damaged boards." },
    ],
    visual: "exterior",
    seoTitle: "Exterior Renovation & Siding in Central Indiana",
    seoDescription: "Siding, trim, porches and exterior renovation for homes across Indiana.",
  },
  {
    slug: "deck-and-patio-construction",
    name: "Deck & Patio Construction",
    short: "Decks, covered patios and outdoor living spaces designed for Indiana's seasons.",
    intro:
      "Outdoor space extends your living area for much of the year. We design decks and patios with proper footings, ledger attachment, drainage and materials that suit your maintenance preferences.",
    includes: [
      "Composite and wood decks",
      "Covered patios and pergolas",
      "Paver and concrete patios (with trusted partners)",
      "Railings, stairs and lighting",
      "Permits and footing inspections",
    ],
    planning: [
      { title: "Frost-depth footings", body: "Footings must go below the local frost line to prevent heaving — something we never cut corners on." },
      { title: "Composite vs wood", body: "We compare upfront cost against long-term maintenance so you can decide with clear numbers." },
    ],
    faqs: [
      { q: "Do decks require a permit?", a: "Most attached decks and many freestanding ones do. We handle permit applications and inspections." },
      { q: "Can you add a roof over my patio?", a: "Yes, a covered patio or pergola can often tie into the existing roof. We assess structure and drainage first." },
    ],
    visual: "deck",
    seoTitle: "Deck & Patio Construction in Central Indiana",
    seoDescription: "Custom decks, covered patios and outdoor living spaces across Indiana.",
  },
  {
    slug: "outdoor-patio-heater-installation",
    name: "Outdoor Patio Heater Installation",
    short: "Gas and electric patio heaters installed safely so you can use your deck or patio from early spring into late fall.",
    intro:
      "Indiana evenings cool off fast, even in summer. A properly installed patio heater lets you keep using your deck, patio or covered porch in shoulder seasons. We help you choose the right heater for the space, run the gas line or electrical circuit, and mount it with safe clearances.",
    includes: [
      "Site visit to measure the space and check clearances",
      "Wall-, ceiling- and post-mounted electric infrared heaters",
      "Natural gas and propane heaters, including new gas line runs by licensed trades",
      "Dedicated electrical circuits, weatherproof switches and smart controls",
      "Installation under covered patios, pergolas and porch roofs",
      "Coordination with deck, patio and pergola projects",
    ],
    planning: [
      { title: "Clearances come first", body: "Every heater has minimum distances to ceilings, walls and furniture. We plan placement around the manufacturer's requirements and local code." },
      { title: "Gas or electric?", body: "Electric infrared works well under covered spaces and is simple to control; gas puts out more heat for open patios. We compare running costs and installation with you." },
    ],
    faqs: [
      { q: "Can a heater go under my covered patio?", a: "Usually, yes — electric infrared heaters are designed for this. We confirm ceiling height and clearances during the visit." },
      { q: "Do you run the gas line or wiring?", a: "Yes. Gas lines and dedicated circuits are installed by licensed trades, with permits where required." },
    ],
    visual: "deck",
    seoTitle: "Outdoor Patio Heater Installation in Indiana",
    seoDescription: "Gas and electric patio heater installation for decks, patios and covered porches across Indiana. Safe clearances, licensed gas and electrical work.",
  },
  {
    slug: "painting-services",
    name: "Painting Services",
    short: "Interior and exterior painting with careful prep, clean lines and durable finishes.",
    intro:
      "Paint is only as good as the preparation underneath. We repair, sand, caulk and prime before applying finishes suited to each surface.",
    includes: [
      "Interior walls, ceilings and trim",
      "Exterior siding and trim",
      "Cabinet painting and refinishing",
      "Drywall repair and surface preparation",
      "Color consultation support",
    ],
    planning: [
      { title: "Exterior season", body: "Exterior paint needs suitable temperatures and dry conditions — we schedule within the right window." },
      { title: "Older homes", body: "Homes built before 1978 may contain lead paint; work follows lead-safe practices where applicable." },
    ],
    faqs: [
      { q: "Do you paint cabinets?", a: "Yes. Proper cleaning, deglossing and primer are key to a durable cabinet finish." },
      { q: "When is the best time for exterior painting?", a: "Late spring through early fall usually offers the right temperatures and humidity in Indiana." },
    ],
    visual: "paint",
    seoTitle: "Interior & Exterior Painting in Central Indiana",
    seoDescription: "Professional interior and exterior painting with thorough preparation for homes across Indianapolis and Hamilton County.",
  },
  {
    slug: "window-and-door-installation",
    name: "Window & Door Installation",
    short: "Energy-efficient windows, entry doors and patio doors installed and flashed correctly.",
    intro:
      "New windows and doors can improve comfort, efficiency and security — but only when they are installed square, sealed and flashed properly.",
    includes: [
      "Replacement and new-construction windows",
      "Entry, storm and patio doors",
      "Flashing and air-sealing",
      "Interior and exterior trim",
      "Egress window installation",
    ],
    planning: [
      { title: "Installation is half the value", body: "A premium window installed poorly will leak. We follow manufacturer and flashing best practices." },
      { title: "Lead times", body: "Custom sizes take time to manufacture; we measure precisely and order early." },
    ],
    faqs: [
      { q: "Full-frame or insert replacement windows?", a: "It depends on the condition of the existing frames. We inspect and recommend the right method for each opening." },
      { q: "Can you install egress windows for a basement?", a: "Yes, including excavation, window well and the code-required opening size." },
    ],
    visual: "window",
    seoTitle: "Window & Door Installation in Central Indiana",
    seoDescription: "Window, entry door and patio door installation with proper flashing for homes across Indiana.",
  },
  {
    slug: "custom-home-improvement",
    name: "Custom Home Improvement",
    short: "Mudrooms, laundry rooms, home offices, garages and projects that don't fit a standard box.",
    intro:
      "Some of the most useful projects are the specific ones — a mudroom that finally works, a home office with real storage, a garage that doubles as a workshop. Tell us what you need.",
    includes: [
      "Mudrooms and drop zones",
      "Laundry rooms",
      "Home offices and studios",
      "Garage improvements",
      "Accessibility and aging-in-place modifications",
    ],
    planning: [
      { title: "Start with the problem", body: "We begin with what isn't working today, then design around it." },
      { title: "Honest scoping", body: "If a project isn't a good fit for us, we'll tell you upfront." },
    ],
    faqs: [
      { q: "Is my project too small?", a: "Describe it in the estimate form. We'll let you know honestly whether it fits our services." },
      { q: "Can you make my home more accessible?", a: "Yes — ramps, wider doorways, bathroom modifications and first-floor living conversions are common requests." },
    ],
    visual: "tools",
    seoTitle: "Custom Home Improvement Projects | Empire State Inc.",
    seoDescription: "Mudrooms, laundry rooms, home offices, garages and accessibility upgrades for Indiana homes.",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
