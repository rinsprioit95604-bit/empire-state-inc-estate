/**
 * Service-area content. Empire State Inc. serves homeowners throughout Indiana; these are the cities with
 * dedicated local pages. No office is claimed in any of them (set `hasOffice` only if that becomes true). Each city × service page has its own written copy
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

const coreCities: City[] = [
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

/**
 * Additional Indiana service areas (statewide service). Each page has its own copy and FAQs.
 * No office is claimed in any of these cities.
 */
const moreCities: City[] = [
  {
    slug: "fort-wayne", name: "Fort Wayne", county: "Allen County", hasOffice: false,
    intro: "Fort Wayne, Indiana's second-largest city, mixes historic neighborhoods near downtown with mid-century ranches and newer subdivisions on the north and southwest sides.",
    housing: "Many Fort Wayne homes date from the 1920s through the 1960s — solid brick and frame houses that often need updated systems, better insulation and modern layouts.",
    nearby: ["Muncie", "Indianapolis", "South Bend"],
    pages: {
      "home-construction": {
        headline: "New Home Construction in Fort Wayne, IN",
        body: ["Fort Wayne's growth on the north side and in surrounding Allen County creates good opportunities for new custom homes, from subdivision lots to larger rural parcels.", "We evaluate each lot's drainage, utilities and access first, then plan foundations and framing around northeast Indiana's long winters."],
        considerations: ["Low-lying lots near the three rivers need careful grading and drainage planning", "Rural Allen County parcels may require well and septic coordination", "Winter construction schedules account for frozen ground and snow"],
        faqs: [{ q: "Can you build on a rural lot outside Fort Wayne?", a: "Yes. We include site access, utility runs and well/septic needs in planning so the budget reflects the property." }, { q: "Do you build during Fort Wayne winters?", a: "Interior and enclosed work continues through winter; foundations and exterior work are scheduled around freezing conditions." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Fort Wayne, IN",
        body: ["Fort Wayne's older brick and frame homes have great character and often great bones. Remodeling usually means opening up closed floor plans and modernizing wiring, plumbing and insulation.", "We plan structural changes carefully and price any hidden-condition work in writing before it proceeds."],
        considerations: ["Older homes may have plaster walls and outdated wiring behind them", "Insulation and air-sealing upgrades improve winter comfort noticeably", "Original hardwood and trim can often be restored rather than replaced"],
        faqs: [{ q: "Can you modernize an older Fort Wayne home without losing its character?", a: "Yes — we discuss which original details to keep and plan updates around them." }, { q: "Will my home need an electrical upgrade?", a: "Many older homes do. We check the panel and wiring during the assessment and include it in the estimate." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Fort Wayne, IN",
        body: ["Mid-century Fort Wayne kitchens are often compact and closed off. Popular updates include removing a wall to the dining room, adding an island and improving storage and lighting.", "We coordinate cabinetry, counters, electrical and ventilation so your kitchen is out of service for as short a time as possible."],
        considerations: ["Removing walls in older homes may require a beam and permit", "Older kitchens often lack dedicated appliance circuits", "Range hoods should vent outside, which may need new ductwork"],
        faqs: [{ q: "Can my small Fort Wayne kitchen get an island?", a: "Often, if we open an adjacent wall or reconfigure the layout. We check clearances during the visit." }, { q: "How long will I be without a kitchen?", a: "It depends on scope and material lead times; we give you a project-specific schedule after the assessment." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Fort Wayne, IN",
        body: ["Many Fort Wayne homes still have original small bathrooms. We modernize them with better layouts, proper waterproofing and ventilation that handles humid summers and cold winters.", "Where years of moisture have damaged subfloors, we repair the structure before tile goes down."],
        considerations: ["Vintage tile baths may hide aging drain and supply lines", "Exhaust fans sized to the room prevent mildew", "Tub-to-shower conversions improve accessibility"],
        faqs: [{ q: "Can you add a second bathroom to my Fort Wayne home?", a: "Often — basements, large closets or bedroom space can work depending on plumbing access." }, { q: "Do you replace old pipes during the remodel?", a: "It's the ideal time to do it while walls are open; we'll show you the condition and options." }],
      },
    },
  },
  {
    slug: "evansville", name: "Evansville", county: "Vanderburgh County", hasOffice: false,
    intro: "Evansville sits on the Ohio River in southwest Indiana. Its homes range from historic brick houses near downtown to post-war ranches and newer east-side neighborhoods.",
    housing: "Hot, humid summers and the river setting make moisture control, ventilation and drainage especially important for Evansville homes.",
    nearby: ["Bloomington", "Indianapolis", "Lafayette"],
    pages: {
      "home-construction": {
        headline: "New Home Construction in Evansville, IN",
        body: ["New construction in the Evansville area ranges from east-side subdivisions to larger lots in surrounding Vanderburgh County.", "Because parts of the region sit near the Ohio River floodplain, we review flood maps, grading and foundation type before design is finalized."],
        considerations: ["Floodplain status can affect foundation design and insurance", "Humid summers call for good moisture barriers and ventilation", "Clay soils need proper drainage around foundations"],
        faqs: [{ q: "Do you check flood zones before building in Evansville?", a: "Yes. We review flood maps and site elevation early because they shape foundation design and costs." }, { q: "What foundation works best in the Evansville area?", a: "It depends on the lot, soils and flood zone. We recommend the right approach after a site evaluation." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Evansville, IN",
        body: ["Evansville remodels often combine layout updates with moisture fixes — improving ventilation, replacing damaged materials and upgrading insulation.", "In historic homes near downtown, we work to preserve original brick, trim and woodwork where possible."],
        considerations: ["Signs of past water intrusion should be fixed before finishing walls", "Dehumidification and ventilation improve comfort in humid summers", "Historic exteriors may need careful material matching"],
        faqs: [{ q: "My older Evansville home feels damp. Can a remodel help?", a: "Yes — we identify moisture sources and improve ventilation, drainage and vapor control as part of the work." }, { q: "Can you match old brick or trim?", a: "We source matching or compatible materials and discuss options when an exact match isn't available." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Evansville, IN",
        body: ["Evansville kitchen projects frequently open small kitchens to living areas and add durable, easy-care surfaces suited to busy households.", "We plan cabinetry, countertops, lighting and ventilation together so the finished space works every day."],
        considerations: ["Moisture-resistant cabinet materials hold up better near sinks", "Good range ventilation reduces humidity and odors", "Older floors may need leveling before new cabinets"],
        faqs: [{ q: "Which countertops hold up best?", a: "Quartz is popular for durability and low maintenance; we compare options and costs with you." }, { q: "Can you work around my existing appliances?", a: "Yes, if they fit the new layout — we'll confirm dimensions during planning." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Evansville, IN",
        body: ["In Evansville's humid climate, bathroom remodels live or die by waterproofing and ventilation. We build showers with proper membranes and size exhaust fans to the room.", "We also help homeowners plan accessible bathrooms with curbless showers and grab-bar support."],
        considerations: ["Properly ducted exhaust fans prevent mold and peeling paint", "Waterproof membranes behind tile protect framing", "Accessible features can be built in from the start"],
        faqs: [{ q: "How do you prevent mold in a new bathroom?", a: "Correct waterproofing, sloped shower pans and an exhaust fan vented outdoors are the key steps we include." }, { q: "Can you build a curbless shower?", a: "Often yes; it depends on floor structure and drain location, which we assess on site." }],
      },
    },
  },
  {
    slug: "south-bend", name: "South Bend", county: "St. Joseph County", hasOffice: false,
    intro: "South Bend, home to the University of Notre Dame, has a large stock of early-1900s homes plus mid-century neighborhoods and newer builds in surrounding St. Joseph County.",
    housing: "Northern Indiana's lake-effect snow means roofs, ice-dam prevention and insulation get extra attention on South Bend projects.",
    nearby: ["Fort Wayne", "Hammond", "Gary"],
    pages: {
      "home-construction": {
        headline: "New Home Construction in South Bend, IN",
        body: ["New homes in the South Bend area are built for heavy winter snow loads, with roof framing, insulation and ventilation designed for northern Indiana conditions.", "We handle site evaluation, permitting and inspections from foundation to final walkthrough."],
        considerations: ["Roof framing must meet local snow-load requirements", "Air-sealing and insulation reduce winter heating costs", "Frost-depth footings protect against heaving"],
        faqs: [{ q: "How do you design for South Bend snow?", a: "We follow local snow-load requirements and detail roofs and ventilation to reduce ice dams." }, { q: "Can you build infill homes in older South Bend neighborhoods?", a: "Yes. We plan designs that meet zoning requirements and fit neighborhood character." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in South Bend, IN",
        body: ["South Bend's century-old homes often need updated electrical, plumbing and insulation along with layout changes for modern living.", "We open walls carefully, document what we find, and price any additional work before proceeding."],
        considerations: ["Older homes may contain lead paint, requiring lead-safe practices", "Knob-and-tube wiring may need replacement", "Attic insulation upgrades help prevent ice dams"],
        faqs: [{ q: "Do you follow lead-safe practices in older homes?", a: "Yes — homes built before 1978 may contain lead paint, and we follow lead-safe work practices where applicable." }, { q: "Can you help with ice dams during a remodel?", a: "We improve attic insulation and ventilation, which addresses the most common causes of ice dams." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in South Bend, IN",
        body: ["South Bend kitchen remodels range from restoring vintage charm in older homes to complete open-concept transformations.", "We coordinate structural changes, cabinetry, surfaces and lighting into one schedule with one point of contact."],
        considerations: ["Load-bearing walls in older homes need engineered beams", "Older plumbing may need rerouting for a new layout", "Under-cabinet lighting brightens deep, older kitchens"],
        faqs: [{ q: "Can you keep a vintage look with modern function?", a: "Yes — classic cabinet styles and finishes can be paired with modern appliances and storage." }, { q: "Do you handle permits?", a: "Yes, we prepare permit applications and coordinate inspections when required." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in South Bend, IN",
        body: ["Many South Bend homes have a single small bathroom. We remodel existing baths for better function and help add a second bathroom where space allows.", "Warm floors and good ventilation are popular upgrades for northern Indiana winters."],
        considerations: ["Heated floors add comfort in cold months", "Adding a bathroom depends on drain and vent access", "Original cast-iron drains may need replacement"],
        faqs: [{ q: "Can you add heated floors?", a: "Yes, electric floor heat can be installed under tile with a dedicated circuit and thermostat." }, { q: "Is adding a second bathroom possible?", a: "Often, depending on plumbing access; we evaluate options during the site visit." }],
      },
    },
  },
  {
    slug: "hammond", name: "Hammond", county: "Lake County", hasOffice: false,
    intro: "Hammond, in northwest Indiana's Calumet Region beside the Illinois state line, has dense neighborhoods of brick and frame homes, many built in the early and mid-1900s.",
    housing: "Lake-effect weather off Lake Michigan brings heavy snow and wind, so roofing, siding, windows and insulation are common Hammond priorities.",
    nearby: ["Gary", "South Bend", "Lafayette"],
    pages: {
      "home-construction": {
        headline: "Home Construction in Hammond, IN",
        body: ["Hammond construction is often infill — building on narrow city lots or replacing older structures — where careful planning around neighbors, utilities and setbacks matters.", "We manage demolition, permits, utility coordination and construction under one contract."],
        considerations: ["Narrow lots require careful staging and material delivery planning", "Teardowns need utility disconnects and demolition permits", "Designs must account for lake-effect wind and snow loads"],
        faqs: [{ q: "Can you build on a narrow Hammond city lot?", a: "Yes. We design for the lot's width and setbacks and plan site logistics in advance." }, { q: "Do you handle demolition of an existing structure?", a: "Yes, including permits and utility disconnects, before new construction begins." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Hammond, IN",
        body: ["Hammond's brick bungalows and two-story homes are well built but often need updated kitchens, baths, electrical and insulation.", "We help owners modernize while respecting the solid construction these homes are known for."],
        considerations: ["Masonry homes need appropriate methods for wall changes", "Window and insulation upgrades cut drafts from lake winds", "Basements may need waterproofing before finishing"],
        faqs: [{ q: "Can you remodel a brick bungalow?", a: "Yes. We plan around masonry walls and update interiors, systems and finishes." }, { q: "Should I waterproof my basement before finishing it?", a: "If there are signs of moisture, yes — we assess and recommend fixes first." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Hammond, IN",
        body: ["Hammond kitchens in older homes tend to be narrow. Smart layouts, taller cabinets and better lighting can make them far more functional.", "Where possible, we open kitchens to dining areas for a more connected feel."],
        considerations: ["Galley layouts benefit from full-height storage", "Older electrical panels may need capacity upgrades", "Opening walls in brick homes requires structural planning"],
        faqs: [{ q: "How can a narrow kitchen feel bigger?", a: "Lighter finishes, layered lighting, and removing a partition wall where feasible all help." }, { q: "Will I need a panel upgrade?", a: "Some older homes do; we check capacity during the assessment." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Hammond, IN",
        body: ["We update Hammond bathrooms with modern fixtures, waterproof showers and efficient ventilation, often within the original compact footprint.", "Accessible upgrades are a frequent request for long-time homeowners planning to stay put."],
        considerations: ["Compact baths benefit from wall-hung vanities and glass panels", "Grab-bar blocking can be added during framing", "Older drain lines may need replacement"],
        faqs: [{ q: "Can you make my bathroom safer for aging in place?", a: "Yes — curbless or low-threshold showers, seating and grab bars can be included." }, { q: "Can you remodel within my existing layout?", a: "Yes, keeping fixtures in place usually saves cost; we'll discuss when moving them is worth it." }],
      },
    },
  },
  {
    slug: "gary", name: "Gary", county: "Lake County", hasOffice: false,
    intro: "Gary, on the southern shore of Lake Michigan, includes lakeside neighborhoods like Miller Beach as well as many older homes ready for renovation.",
    housing: "Lake-effect snow, wind and humidity from the lake make durable exteriors, roofing and moisture management important for Gary homes.",
    nearby: ["Hammond", "South Bend", "Lafayette"],
    pages: {
      "home-construction": {
        headline: "Home Construction in Gary, IN",
        body: ["New construction and rebuilds in Gary often involve infill lots or replacing structures that are beyond repair.", "We evaluate each site's soils, drainage and utilities, and design for the wind and snow that come off Lake Michigan."],
        considerations: ["Sandy soils near the lakeshore affect foundation design", "Wind exposure near the lake calls for robust roofing and siding details", "Existing utility connections should be inspected before tying in"],
        faqs: [{ q: "Do sandy lakeshore soils change how you build?", a: "They can affect foundation and drainage design; we assess the site before finalizing plans." }, { q: "Can you rebuild on a lot with a damaged house?", a: "Yes. We handle demolition, permits and new construction in one coordinated project." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Gary, IN",
        body: ["Many Gary homes are excellent candidates for full renovation — new systems, layouts and finishes inside a sound structure.", "We start with an honest assessment of structure, roof and systems, then prioritize work so the budget goes where it matters most."],
        considerations: ["Roof and envelope repairs come before interior finishes", "Older systems may need full replacement", "Phased plans can spread renovation costs over time"],
        faqs: [{ q: "Can you renovate a home that needs a lot of work?", a: "Yes. We assess it thoroughly and help you prioritize the most important repairs first." }, { q: "Can work be done in phases?", a: "Often yes — we can plan phases so each step leaves the home in good, usable condition." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Gary, IN",
        body: ["Gary kitchen remodels range from cost-conscious refreshes to complete rebuilds with new layouts, cabinetry and appliances.", "We help you choose durable materials that fit your budget and the home."],
        considerations: ["Stock cabinetry can deliver great results on a budget", "Replacing old plumbing during the remodel prevents future leaks", "Efficient lighting lowers energy use"],
        faqs: [{ q: "Can you remodel a kitchen on a tight budget?", a: "Yes — we'll suggest where to save (like stock cabinets) and where to invest." }, { q: "Do you supply appliances?", a: "We can coordinate appliance selection and installation or install ones you purchase." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Gary, IN",
        body: ["We rebuild Gary bathrooms with proper waterproofing and ventilation — essential near the lake's humidity — and finishes that are easy to maintain.", "Subfloor and framing repairs are handled before new tile and fixtures go in."],
        considerations: ["Damaged subfloors are common under old tubs and toilets", "Exhaust fans vented outside reduce moisture problems", "Low-maintenance surfaces save time and money"],
        faqs: [{ q: "What if the floor under my tub is damaged?", a: "We repair or replace the subfloor and framing as part of the remodel and explain any added cost first." }, { q: "Which finishes are easiest to maintain?", a: "Porcelain tile, solid-surface or large-format panels and quality grout are good low-maintenance choices." }],
      },
    },
  },
  {
    slug: "bloomington", name: "Bloomington", county: "Monroe County", hasOffice: false,
    intro: "Bloomington, home to Indiana University, sits in the rolling hills of south-central Indiana's limestone country, with historic homes near campus and newer neighborhoods on its edges.",
    housing: "Hilly lots and limestone bedrock shape excavation, drainage and foundation decisions for Bloomington projects.",
    nearby: ["Indianapolis", "Evansville", "Muncie"],
    pages: {
      "home-construction": {
        headline: "New Home Construction in Bloomington, IN",
        body: ["Building in Bloomington often means sloped or wooded lots. Thoughtful siting can create walkout basements and great views while managing drainage.", "Shallow limestone in some areas can affect excavation, so we evaluate the site before finalizing foundation plans."],
        considerations: ["Sloped lots suit walkout basement designs", "Rock near the surface can affect excavation cost", "Stormwater on hillsides must be directed away from foundations"],
        faqs: [{ q: "Can you build on a sloped Bloomington lot?", a: "Yes. Slopes often allow walkout basements; we plan grading and drainage carefully." }, { q: "What if there's rock under my lot?", a: "We assess site conditions early so any excavation challenges are reflected in the plan and budget." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Bloomington, IN",
        body: ["Bloomington remodels include updating historic homes near campus, refreshing mid-century houses and renovating rental properties.", "We tailor finishes and scope to how the home will be used — family home, rental or long-term investment."],
        considerations: ["Rental properties benefit from durable, easy-to-clean finishes", "Historic homes may have original details worth preserving", "Basement finishes on hillsides need good moisture control"],
        faqs: [{ q: "Do you renovate rental properties?", a: "Yes. We recommend durable finishes and plan schedules around lease turnovers." }, { q: "Can you preserve original features in an older home?", a: "Yes — we discuss which details to keep, restore or replicate." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Bloomington, IN",
        body: ["Bloomington homeowners often want kitchens that connect to outdoor living and natural light — larger windows, patio doors and open layouts.", "We plan structure, cabinetry and lighting together for a cohesive result."],
        considerations: ["Adding windows or patio doors may require new headers", "Natural light can reduce the need for daytime lighting", "Islands need adequate clearance for traffic flow"],
        faqs: [{ q: "Can you add a patio door off my kitchen?", a: "Usually, with a properly sized header and permit; we'll assess the wall during the visit." }, { q: "Can you design a kitchen for entertaining?", a: "Yes — islands with seating, beverage areas and open sightlines are common requests." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Bloomington, IN",
        body: ["From compact baths in older homes near campus to spacious primary suites, we remodel Bloomington bathrooms with lasting waterproofing and thoughtful storage.", "We also update rental bathrooms for durability and fast turnover."],
        considerations: ["Durable fixtures reduce maintenance in rentals", "Good ventilation prevents moisture problems", "Accessible features can be planned for long-term living"],
        faqs: [{ q: "What's a good rental bathroom upgrade?", a: "Durable tile, a quality shower valve, solid vanity and good ventilation hold up well for tenants." }, { q: "Can you enlarge a small bathroom?", a: "Sometimes by borrowing space from a closet or hallway; we evaluate options on site." }],
      },
    },
  },
  {
    slug: "lafayette", name: "Lafayette", county: "Tippecanoe County", hasOffice: false,
    intro: "Lafayette sits on the Wabash River across from West Lafayette and Purdue University, with historic homes near downtown and growing neighborhoods on the city's east and south sides.",
    housing: "Lafayette's mix of historic homes, mid-century houses and new subdivisions means projects range from careful restorations to new construction.",
    nearby: ["Indianapolis", "Muncie", "Hammond"],
    pages: {
      "home-construction": {
        headline: "New Home Construction in Lafayette, IN",
        body: ["Lafayette's growth has created demand for new homes in subdivisions and on larger parcels in Tippecanoe County.", "We coordinate lot evaluation, plans, permits and every trade through one project lead."],
        considerations: ["Subdivision covenants may set material and size standards", "Lots near the Wabash need floodplain review", "Rural parcels may require well and septic"],
        faqs: [{ q: "Do you build in Tippecanoe County outside the city?", a: "Yes, including rural lots, with utilities and site access planned up front." }, { q: "Can you work with my subdivision's covenants?", a: "Yes. We review covenants early and design to meet them." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Lafayette, IN",
        body: ["In Lafayette's historic neighborhoods, remodels balance character with modern comfort — updated systems, better insulation and improved layouts.", "In newer homes, we replace builder-grade finishes and add functional spaces like mudrooms and offices."],
        considerations: ["Historic homes may have original millwork worth keeping", "Newer homes often benefit from upgraded lighting and storage", "Home offices need good lighting and electrical planning"],
        faqs: [{ q: "Can you add a home office?", a: "Yes — converting a spare room or bonus space with built-ins, lighting and outlets is a common project." }, { q: "Do you remodel historic homes?", a: "Yes, with care to preserve or replicate original details where you want them." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Lafayette, IN",
        body: ["Lafayette kitchen projects range from historic-home kitchens that need complete rebuilding to updates of newer builder-grade kitchens.", "We focus on workflow, storage and lighting so the kitchen fits how you cook and gather."],
        considerations: ["Older homes may need new subfloors and leveling", "Pantry walls can replace underused breakfast nooks", "Ventilation should match your range's output"],
        faqs: [{ q: "Should I refinish or replace my cabinets?", a: "If the boxes are sound and the layout works, refinishing can save money; we'll assess them." }, { q: "Can you add a walk-in pantry?", a: "Often, by reworking adjacent space; we'll look at options during the visit." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Lafayette, IN",
        body: ["We remodel Lafayette bathrooms from vintage hall baths to modern primary suites, with waterproofing, ventilation and finishes built to last.", "Walk-in showers and double vanities are among the most requested upgrades."],
        considerations: ["Tub-to-shower conversions need correct drain and waterproofing", "Double vanities may require plumbing changes", "Better lighting at the mirror improves daily use"],
        faqs: [{ q: "Can you convert my tub to a walk-in shower?", a: "Yes, we handle the plumbing, waterproofing and tile for the conversion." }, { q: "Can you fit a double vanity?", a: "If the space allows; we'll confirm dimensions and plumbing during planning." }],
      },
    },
  },
  {
    slug: "muncie", name: "Muncie", county: "Delaware County", hasOffice: false,
    intro: "Muncie, home to Ball State University, has historic neighborhoods of early-1900s homes, mid-century houses and newer developments around Delaware County.",
    housing: "Muncie's older homes are often affordable and solidly built, making them strong candidates for remodeling and whole-home renovation.",
    nearby: ["Indianapolis", "Fort Wayne", "Fishers"],
    pages: {
      "home-construction": {
        headline: "New Home Construction in Muncie, IN",
        body: ["New construction in the Muncie area includes subdivision homes, rural Delaware County builds and infill lots within the city.", "We evaluate each site and manage permits, inspections and construction from start to finish."],
        considerations: ["Rural lots may need well and septic planning", "Infill designs should fit neighborhood character", "Energy-efficient envelopes lower long-term costs"],
        faqs: [{ q: "Do you build in rural Delaware County?", a: "Yes, with site access and utilities planned and priced up front." }, { q: "Can you build an energy-efficient home?", a: "Yes — we can plan insulation, air-sealing, windows and HVAC for efficiency." }],
      },
      "home-remodeling": {
        headline: "Home Remodeling in Muncie, IN",
        body: ["Muncie's historic homes can be transformed with updated systems, open layouts and modern finishes while keeping their character.", "We also renovate homes for investors and landlords near Ball State with durable, practical finishes."],
        considerations: ["Older wiring and plumbing often need replacement", "Rental renovations benefit from durable materials", "Original woodwork can often be restored"],
        faqs: [{ q: "Do you renovate investment properties?", a: "Yes. We focus on durable finishes and efficient schedules to reduce vacancy time." }, { q: "Can you update an older Muncie home's systems?", a: "Yes — electrical, plumbing and HVAC updates are often part of our remodels." }],
      },
      "kitchen-remodeling": {
        headline: "Kitchen Remodeling in Muncie, IN",
        body: ["Muncie kitchen remodels often open older, closed kitchens to living areas and add modern storage, surfaces and lighting.", "We help you balance budget and finishes so the investment fits your goals."],
        considerations: ["Wall removal may require structural support", "Budget-friendly cabinet lines can look high-end", "New circuits may be needed for modern appliances"],
        faqs: [{ q: "Can you open my kitchen to the living room?", a: "Often yes; if the wall is load-bearing we install an appropriately sized beam with a permit." }, { q: "How do I keep costs down?", a: "Keeping plumbing in place and choosing stock or semi-custom cabinets are the biggest savings." }],
      },
      "bathroom-remodeling": {
        headline: "Bathroom Remodeling in Muncie, IN",
        body: ["We remodel Muncie bathrooms with reliable waterproofing, good ventilation and finishes suited to family homes or rentals.", "Accessible designs are available for homeowners planning to age in place."],
        considerations: ["Older homes may need drain and vent updates", "Durable finishes suit rental bathrooms", "Curbless showers improve accessibility"],
        faqs: [{ q: "Can you remodel a bathroom in a rental property?", a: "Yes, with durable materials and a schedule that minimizes vacancy." }, { q: "Do you build accessible bathrooms?", a: "Yes — grab bars, seating and low-threshold showers can be included." }],
      },
    },
  },
];

export const cities: City[] = [...coreCities, ...moreCities];

export const getCity = (slug: string) => cities.find((c) => c.slug === slug);
export const isLocalService = (s: string): s is LocalService => s in localServices;
