/**
 * Service-area content. Empire State Inc. serves these cities; it does NOT claim an office in any of
 * them (set `hasOffice` only if that becomes true). Each city × service page has its own written copy
 * and FAQs to avoid duplicate "doorway" pages.
 */
export type LocalService = "home-construction" | "home-remodeling" | "kitchen-remodeling" | "bathroom-remodeling";

export const localServices: Record<LocalService, { label: string; serviceSlug: string }> = {
  "home-construction": { label: "Home Construction", serviceSlug: "new-home-construction" },
  "home-remodeling": { label: "Home Remodeling", serviceSlug: "whole-home-remodeling" },
  "kitchen-remodeling": { label: "Kitchen Remodeling", serviceSlug: "kitchen-remodeling" },
  "bathroom-remodeling": { label: "Bathroom Remodeling", serviceSlug: "bathroom-remodeling" },
};

type LocalPage = { headline: string; body: string[]; considerations: string[]; faqs: { q: string; a: string }[] };

export type City = {
  slug: string;
  name: string;
  county: string;
  hasOffice: boolean;
  intro: string;
  housing: string;
  nearby: string[];
  pages: Record<LocalService, LocalPage>;
};

export const cities: City[] = [
  {
    slug: "indianapolis",
    name: "Indianapolis",
    county: "Marion County",
    hasOffice: false,
    intro:
      "Indianapolis has one of the most varied housing stocks in the state — early-1900s bungalows and foursquares, mid-century ranches and newer infill. We tailor each project to the age and construction of the home in front of us.",
    housing:
      "Many older Indianapolis homes have plaster walls, original wiring or full basements, while newer builds on the north and south sides follow modern framing and energy codes.",
    nearby: ["Carmel", "Fishers", "Noblesville"],
    pages: {
      "home-construction": {
        headline: "New Home Construction in Indianapolis, IN",
        body: [
          "Building in Indianapolis often means infill lots in established neighborhoods, teardown-and-rebuild projects, or open parcels on the edges of the city. Each comes with different utility, access and zoning considerations.",
          "We evaluate the lot first — existing structures, sewer and water connections, setbacks and drainage — before design begins, so the plan you fall in love with is one that can actually be permitted and built.",
        ],
        considerations: [
          "Infill lots may require matching neighborhood character and setbacks",
          "Teardowns need demolition permits and utility disconnects coordinated in advance",
          "Older sewer laterals are inspected before tying in new construction",
        ],
        faqs: [
          { q: "Can you build on an infill lot in an older Indianapolis neighborhood?", a: "Yes. Infill projects need careful attention to setbacks, height, drainage and neighboring properties, and we account for these in planning." },
          { q: "Who handles permits for a new home in Indianapolis?", a: "We prepare and submit permit applications to the city and coordinate the required inspections throughout construction." },
        ],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Indianapolis, IN",
        body: [
          "Remodeling an Indianapolis home frequently means updating decades-old systems while preserving character — keeping original trim or hardwood where possible, while adding modern electrical, insulation and open layouts.",
          "We open walls carefully, assess what's behind them and price any hidden-condition work transparently before proceeding.",
        ],
        considerations: [
          "Plaster and lath walls require a different approach than drywall",
          "Knob-and-tube or outdated wiring may need replacement during a remodel",
          "Homes built before 1978 may contain lead paint and require lead-safe practices",
        ],
        faqs: [
          { q: "Can you keep the original character of my older Indianapolis home?", a: "Yes. We discuss which original features you want to preserve — trim, doors, floors — and plan the remodel around them." },
          { q: "What happens if you find outdated wiring?", a: "We document it, explain options, and provide a written change order before any additional work is done." },
        ],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Indianapolis, IN",
        body: [
          "Older Indianapolis kitchens were often designed as closed rooms. Many homeowners now want to open them to dining or living areas, add an island, and bring lighting and circuits up to modern needs.",
          "We plan structural changes, new circuits and ventilation together so the finished kitchen works as well as it looks.",
        ],
        considerations: [
          "Opening a wall may require a beam and structural review",
          "Modern appliances often need dedicated circuits older panels lack",
          "Range hoods should vent outdoors, which may require new ducting",
        ],
        faqs: [
          { q: "Can you open my closed kitchen to the dining room?", a: "Often, yes. If the wall is load-bearing, we size a beam and handle the structural work and permit." },
          { q: "Will I need an electrical panel upgrade?", a: "Some older homes do. We check panel capacity during the site visit and include any upgrade in the estimate." },
        ],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Indianapolis, IN",
        body: [
          "Indianapolis bathrooms range from vintage tile baths in early-century homes to builder-grade baths in newer subdivisions. We modernize layout, waterproofing and ventilation while matching the style of your home.",
          "Where floors or subfloors have suffered from years of moisture, we repair the structure before installing new tile.",
        ],
        considerations: [
          "Older baths may have cast-iron drains or galvanized supply lines worth replacing",
          "Subfloor water damage is common under aging tubs and toilets",
          "Small footprints benefit from careful layout and storage planning",
        ],
        faqs: [
          { q: "Should I replace old galvanized pipes during a bathroom remodel?", a: "It's usually the best time to do it, since walls are already open. We'll show you the condition and let you decide." },
          { q: "Can a small Indianapolis bathroom feel bigger?", a: "Curbless showers, glass panels, wall-hung vanities and good lighting can make a compact bathroom feel much more open." },
        ],
      },
    },
  },
  {
    slug: "carmel",
    name: "Carmel",
    county: "Hamilton County",
    hasOffice: false,
    intro:
      "Carmel homeowners often invest in high-end finishes and thoughtful design. Many neighborhoods have active HOAs with architectural review, and we plan approvals into the schedule from the start.",
    housing:
      "Carmel's housing ranges from established 1970s–1990s subdivisions ready for updates to newer custom homes and estate properties.",
    nearby: ["Indianapolis", "Fishers", "Noblesville"],
    pages: {
      "home-construction": {
        headline: "Custom Home Construction in Carmel, IN",
        body: [
          "Building a custom home in Carmel means meeting both city requirements and, in many neighborhoods, HOA design guidelines covering materials, rooflines and color palettes.",
          "We work with your architect and the HOA early so drawings move through review smoothly and construction can start on schedule.",
        ],
        considerations: [
          "HOA architectural committees often review plans before permits are issued",
          "Premium finishes may carry longer lead times that affect scheduling",
          "Lot grading and drainage must be planned to protect neighboring properties",
        ],
        faqs: [
          { q: "Do you coordinate with Carmel HOAs for new construction?", a: "Yes. We help prepare plan sets, material samples and elevations for HOA review before construction begins." },
          { q: "Can you build with luxury finishes?", a: "Yes. We source and install high-end materials and build realistic lead times into the schedule." },
        ],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Carmel, IN",
        body: [
          "Many Carmel homes built in the 1980s and 1990s have solid bones but dated layouts — formal rooms that go unused, closed kitchens and tired finishes.",
          "We rework floor plans for how families live today, often converting formal living or dining rooms into offices, open great rooms or expanded kitchens.",
        ],
        considerations: [
          "Formal rooms can be repurposed into offices or flex space",
          "Two-story foyers and great rooms may need lighting and HVAC improvements",
          "Exterior changes may require HOA approval",
        ],
        faqs: [
          { q: "Can you convert our unused formal living room?", a: "Yes — common conversions include home offices, playrooms or opening the space to the kitchen." },
          { q: "Do interior remodels need HOA approval in Carmel?", a: "Interior-only work usually doesn't, but exterior changes often do. We'll help you check your covenants." },
        ],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Carmel, IN",
        body: [
          "Carmel kitchen projects often focus on large islands, statement lighting, professional-style appliances and seamless connection to outdoor living areas.",
          "We coordinate custom cabinetry, stone fabrication and appliance specifications so every piece fits precisely on installation day.",
        ],
        considerations: [
          "Professional ranges may need upgraded gas lines and high-capacity ventilation",
          "Large stone slabs require precise templating and careful handling",
          "Integrated appliances must be specified before cabinetry is built",
        ],
        faqs: [
          { q: "Can you install a professional-grade range?", a: "Yes. We confirm gas supply, electrical requirements and ventilation needs, including make-up air where required." },
          { q: "How do you handle custom cabinetry lead times?", a: "We finalize the design early and schedule demolition around confirmed delivery so your kitchen isn't torn out longer than necessary." },
        ],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Carmel, IN",
        body: [
          "Primary bathroom remodels in Carmel commonly replace large garden tubs with walk-in showers, add double vanities, and introduce heated floors and better lighting.",
          "We handle the plumbing reconfiguration, waterproofing and tile work needed for a spa-inspired result.",
        ],
        considerations: [
          "Removing a garden tub frees space for a larger walk-in shower",
          "Heated floors need dedicated circuits and thermostat placement",
          "Frameless glass requires precise measurement after tile is complete",
        ],
        faqs: [
          { q: "Can you replace our garden tub with a large shower?", a: "Yes. This is one of the most requested primary bathroom changes, and it often improves both space and usability." },
          { q: "Are heated bathroom floors worth it?", a: "Many homeowners love them in Indiana winters. We'll explain the costs and options during planning." },
        ],
      },
    },
  },
  {
    slug: "fishers",
    name: "Fishers",
    county: "Hamilton County",
    hasOffice: false,
    intro:
      "Fishers has grown quickly, and many families are now updating homes built in the 1990s and 2000s or adding space as their households grow.",
    housing:
      "Most Fishers homes are suburban builds from the past few decades, frequently with unfinished basements and builder-grade finishes ready for an upgrade.",
    nearby: ["Noblesville", "Carmel", "Indianapolis"],
    pages: {
      "home-construction": {
        headline: "Home Construction in Fishers, IN",
        body: [
          "New construction in Fishers often involves lots in developing subdivisions or larger parcels toward the edges of the city, each with its own covenants and utility setups.",
          "We review subdivision requirements, utility availability and site conditions before finalizing your plan.",
        ],
        considerations: [
          "Subdivision covenants may set minimum square footage or material standards",
          "Larger parcels may involve well, septic or extended utility runs",
          "Stormwater and grading requirements apply to new construction",
        ],
        faqs: [
          { q: "Can you build in a Fishers subdivision with covenants?", a: "Yes. We review the covenants early and design to meet them." },
          { q: "What if my lot doesn't have city utilities?", a: "We evaluate utility options during site assessment and include them in planning and budgeting." },
        ],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Fishers, IN",
        body: [
          "For many Fishers homeowners, remodeling means replacing builder-grade finishes, improving storage and creating more functional family spaces.",
          "We often combine projects — kitchen, mudroom and flooring, for example — into one coordinated remodel to reduce disruption.",
        ],
        considerations: [
          "Builder-grade trim, doors and lighting are easy wins for a refreshed look",
          "Mudrooms and drop zones help busy households stay organized",
          "Combining projects can reduce total disruption and cost",
        ],
        faqs: [
          { q: "Can you update everything at once?", a: "Yes. A combined remodel can be scheduled so trades work efficiently and you only go through construction once." },
          { q: "What upgrades make the biggest difference?", a: "Lighting, flooring, paint and kitchen updates typically transform builder-grade homes the most." },
        ],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Fishers, IN",
        body: [
          "Fishers kitchens built in the last few decades often have good layouts but dated surfaces. Many projects replace counters, cabinets and lighting, or extend the kitchen into a breakfast nook.",
          "We help you decide when a refresh is enough and when a layout change is worth the investment.",
        ],
        considerations: [
          "Cabinet refacing or painting can be an option if boxes are in good condition",
          "Breakfast nooks can become larger islands or pantry walls",
          "Under-cabinet and recessed lighting dramatically improve work areas",
        ],
        faqs: [
          { q: "Should I replace or refinish my kitchen cabinets?", a: "If the cabinet boxes are sound and the layout works, refinishing can be cost-effective. We'll assess them on site." },
          { q: "Can you add an island to my existing kitchen?", a: "Often yes, if clearances allow. We check walkway widths and utility routing during planning." },
        ],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Fishers, IN",
        body: [
          "Fishers bathroom projects often include upgrading kids' and guest baths with durable finishes, and transforming primary baths with larger showers and better storage.",
          "We pick materials that hold up to daily family use and are easy to clean.",
        ],
        considerations: [
          "Durable porcelain tile and quartz resist wear in busy family baths",
          "Better exhaust fans reduce moisture and mildew",
          "Storage solutions keep shared bathrooms organized",
        ],
        faqs: [
          { q: "What finishes work best for a kids' bathroom?", a: "Porcelain tile, quartz tops and solid-surface or tile showers are durable and easy to maintain." },
          { q: "Can you remodel two bathrooms at the same time?", a: "Yes, as long as the household still has a working bathroom. We'll plan the sequence with you." },
        ],
      },
    },
  },
  {
    slug: "noblesville",
    name: "Noblesville",
    county: "Hamilton County",
    hasOffice: false,
    intro:
      "Noblesville blends a historic downtown with newer subdivisions and rural properties. Projects range from careful updates of older homes to new builds and large additions.",
    housing:
      "Homes near downtown Noblesville can be a century old, while surrounding areas include recent subdivisions and acreage properties.",
    nearby: ["Fishers", "Carmel", "Indianapolis"],
    pages: {
      "home-construction": {
        headline: "Home Construction in Noblesville, IN",
        body: [
          "Noblesville offers options from subdivision lots to acreage outside town. Rural lots can bring extra planning around wells, septic systems, driveways and site access.",
          "We assess site conditions and utility needs early so the budget reflects what the property actually requires.",
        ],
        considerations: [
          "Acreage properties may need well and septic planning",
          "Long driveways and site access affect material delivery and cost",
          "Subdivision lots follow covenants and HOA rules",
        ],
        faqs: [
          { q: "Do you build on rural or acreage lots near Noblesville?", a: "Yes. We include site access, utilities and septic/well coordination in our planning." },
          { q: "How do you budget site work on a rural property?", a: "We evaluate the property first, then itemize site work like driveways, utilities and grading in the estimate." },
        ],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Noblesville, IN",
        body: [
          "Remodeling in Noblesville can mean preserving the character of an older home near downtown or modernizing a newer suburban build.",
          "We adapt our approach to the home's age and construction, respecting original details while improving comfort and function.",
        ],
        considerations: [
          "Older homes may have uneven floors or framing that needs correction",
          "Historic character details can often be preserved or replicated",
          "Insulation and air-sealing improvements boost comfort in older homes",
        ],
        faqs: [
          { q: "Can you remodel an older home near downtown Noblesville?", a: "Yes. We assess framing, systems and character features before planning, and discuss what to preserve." },
          { q: "Can you improve comfort in a drafty older home?", a: "Air-sealing, insulation and window upgrades during a remodel can make a noticeable difference." },
        ],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Noblesville, IN",
        body: [
          "Noblesville kitchen remodels range from farmhouse-inspired designs in older homes to sleek updates in newer builds.",
          "We design around your cooking habits and entertaining style, with storage, workflow and lighting planned from the start.",
        ],
        considerations: [
          "Farmhouse sinks need cabinet bases designed for their weight and size",
          "Older homes may need floor leveling before new cabinets go in",
          "Pantry and storage planning reduces countertop clutter",
        ],
        faqs: [
          { q: "Can you design a farmhouse-style kitchen?", a: "Yes. We can incorporate apron sinks, open shelving, painted cabinetry and other farmhouse elements." },
          { q: "What if my kitchen floor isn't level?", a: "We check and correct leveling before installing cabinets so countertops and appliances sit properly." },
        ],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Noblesville, IN",
        body: [
          "Whether it's a vintage bath in an older Noblesville home or a builder-grade bath in a newer subdivision, we focus on solid waterproofing, good ventilation and finishes that suit the house.",
          "We also help homeowners plan accessible bathrooms for aging in place.",
        ],
        considerations: [
          "Accessible designs can include curbless showers and grab-bar blocking",
          "Older homes may need updated venting and drain lines",
          "Septic-served homes benefit from water-efficient fixtures",
        ],
        faqs: [
          { q: "Can you make my bathroom easier to use as we get older?", a: "Yes — curbless showers, seating, wider doorways and grab-bar support can be part of the design." },
          { q: "Do you work on homes with septic systems?", a: "Yes. We'll recommend fixtures and plan plumbing appropriately for septic-served homes." },
        ],
      },
    },
  },
];

export const getCity = (slug: string) => cities.find((c) => c.slug === slug);
export const isLocalService = (s: string): s is LocalService => s in localServices;
