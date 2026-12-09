/**
 * Stock photography from Unsplash (free for commercial use under the Unsplash License).
 * These are INSPIRATION photos, not Empire State Inc. projects — every place they appear shows an
 * "Inspiration photo" label and the photographer credit. Replace with real project photos as they come in.
 * Images are served from Unsplash's CDN (hotlinking is how Unsplash asks images to be used).
 */
export type PhotoCategory = "Kitchens" | "Bathrooms" | "Living spaces" | "Basements" | "Exteriors" | "Outdoor living" | "Patio heating" | "Construction";

export type Photo = {
  id: string; // images.unsplash.com path segment
  alt: string;
  category: PhotoCategory;
  credit: string;
  page: string; // unsplash.com/photos/... (for attribution)
  tall?: boolean; // masonry hint
};

export const photos: Photo[] = [
  // Kitchens
  { id: "photo-1600684388091-627109f3cd60", alt: "Modern kitchen with matte black cabinets and wood flooring", category: "Kitchens", credit: "Sven Brandsma", page: "https://unsplash.com/photos/modern-kitchen-with-black-cabinets-3hEGHI4b4gg" },
  { id: "photo-1484154218962-a197022b5858", alt: "Bright kitchen with stainless refrigerator and white cabinets", category: "Kitchens", credit: "Naomi Hébert", page: "https://unsplash.com/photos/gray-steel-3-door-refrigerator-near-modular-kitchen-MP0bgaS_d1c", tall: true },
  { id: "photo-1507089947368-19c1da9775ae", alt: "White kitchen with island and pendant lighting", category: "Kitchens", credit: "Aaron Huber", page: "https://unsplash.com/photos/white-kitchen-room-set-G7sE2S4Lab4" },
  { id: "photo-1628797285815-453c1d0d21e3", alt: "Rustic kitchen with wooden island and stools", category: "Kitchens", credit: "Sosey Interiors", page: "https://unsplash.com/photos/rustic-kitchen-with-wooden-island-and-stools-YABErdnJPGc" },
  { id: "photo-1565538810643-b5bdb714032a", alt: "Kitchen island with wooden bar stools", category: "Kitchens", credit: "Christian Mackie", page: "https://unsplash.com/photos/two-brown-wooden-bar-stools-cc0Gg3BegjE", tall: true },
  // Bathrooms
  { id: "photo-1584622650111-993a426fbf0a", alt: "Modern bathroom with walk-in shower and vanity", category: "Bathrooms", credit: "Lotus Design N Print", page: "https://unsplash.com/photos/modern-bathroom-with-shower-and-vanity-g51F6-WYzyU", tall: true },
  { id: "photo-1631889993959-41b4e9c6e3c5", alt: "Bathroom with bathtub, sink and toilet", category: "Bathrooms", credit: "Backbone", page: "https://unsplash.com/photos/a-bathroom-with-a-toilet-sink-and-bathtub-L4iRkKL5dng" },
  { id: "photo-1629079447777-1e605162dc8d", alt: "White ceramic vessel sink with round mirror", category: "Bathrooms", credit: "Steven Ungermann", page: "https://unsplash.com/photos/white-ceramic-sink-with-mirror-1AF5hP6F4tI" },
  { id: "photo-1763485956310-55f3c0e822d5", alt: "Bathroom with stone tile and wooden vanity", category: "Bathrooms", credit: "Peter Muniz", page: "https://unsplash.com/photos/modern-bathroom-with-stone-tiles-and-wooden-vanity-9OKuf13OidA" },
  // Living spaces
  { id: "photo-1583847268964-b28dc8f51f92", alt: "Living room with large window and neutral furniture", category: "Living spaces", credit: "Minh Pham", page: "https://unsplash.com/photos/a-living-room-filled-with-furniture-and-a-large-window-OtXADkUh3-I" },
  { id: "photo-1618221195710-dd6b41faaea6", alt: "White and wood living room", category: "Living spaces", credit: "Spacejoy", page: "https://unsplash.com/photos/white-and-brown-living-room-set-9M66C_w_ToM", tall: true },
  { id: "photo-1616047006789-b7af5afb8c20", alt: "Living room with tan leather sectional sofa", category: "Living spaces", credit: "Spacejoy", page: "https://unsplash.com/photos/living-room-with-tan-leather-sectional-sofa-umAXneH4GhA" },
  { id: "photo-1774199496664-a9690967be5a", alt: "Living room with fireplace and tall windows", category: "Living spaces", credit: "Clay Banks", page: "https://unsplash.com/photos/modern-living-room-with-fireplace-and-large-windows-IE0m2PUI4Fg" },
  // Basements
  { id: "photo-1646592474103-cfd22d1d9e34", alt: "Finished lower-level room with white walls and wood floors", category: "Basements", credit: "Point3D Commercial Imaging Ltd.", page: "https://unsplash.com/photos/an-empty-room-with-white-walls-and-wooden-floors-TcnHgP7Nf5I" },
  { id: "photo-1646592491741-e79ae5953486", alt: "Finished room with staircase and hardwood floors", category: "Basements", credit: "Point3D Commercial Imaging Ltd.", page: "https://unsplash.com/photos/an-empty-room-with-a-staircase-and-hard-wood-floors-vBBr-MOWhaY" },
  { id: "photo-1765959617888-30837a158667", alt: "Cozy family room with fireplace and bookshelves", category: "Basements", credit: "Smart Renovations", page: "https://unsplash.com/photos/cozy-living-room-with-fireplace-and-bookshelves-YBxrveqHAFU", tall: true },
  // Exteriors
  { id: "photo-1570129477492-45c003edd2be", alt: "Gray two-story house with front lawn", category: "Exteriors", credit: "todd kent", page: "https://unsplash.com/photos/gray-wooden-house-178j8tJrNlc" },
  { id: "photo-1600596542815-ffad4c1539a9", alt: "Modern white home exterior under blue sky", category: "Exteriors", credit: "Frames For Your Heart", page: "https://unsplash.com/photos/white-concrete-building-under-blue-sky-during-daytime-mR1CIDduGLc" },
  { id: "photo-1568605114967-8130f3a36994", alt: "Brown and black wooden house with landscaped yard", category: "Exteriors", credit: "vu anh", page: "https://unsplash.com/photos/brown-and-black-wooden-house-TiVPTYCG_3E", tall: true },
  { id: "photo-1580587771525-78b9dba3b914", alt: "Contemporary house with large windows", category: "Exteriors", credit: "Ярослав Алексеенко", page: "https://unsplash.com/photos/white-and-brown-concrete-building-under-blue-sky-during-daytime-_TPTXZd9mOo" },
  { id: "photo-1583608205776-bfd35f0d9f83", alt: "Gray house with stone chimney and front porch", category: "Exteriors", credit: "Sieuwert Otterloo", page: "https://unsplash.com/photos/grey-house-in-fort-myers-aren8nutd1Q" },
  // Outdoor living
  { id: "photo-1792630862573-ad495551bb59", alt: "Wooden deck with railings on the back of a gray house", category: "Outdoor living", credit: "Josh Lemmon", page: "https://unsplash.com/photos/wooden-deck-on-grey-house-k0onCXQ07H8" },
  { id: "photo-1783334418846-fe2a0420229b", alt: "Modern house with wide wooden patio and outdoor dining", category: "Outdoor living", credit: "Patrick PETIT", page: "https://unsplash.com/photos/modern-house-with-a-wide-wooden-patio-and-outdoor-dining-v8BI9z8wkaI", tall: true },
  { id: "photo-1760304932568-8dd71389b129", alt: "Wooden outdoor sofa with cushions on a deck", category: "Outdoor living", credit: "Haberdoedas", page: "https://unsplash.com/photos/wooden-outdoor-sofa-with-colorful-cushions-on-deck-q0SviS4Ze9M" },
  // Patio heating
  { id: "photo-1761534602786-ebebdd9e9c0d", alt: "Outdoor patio seating area with a patio heater", category: "Patio heating", credit: "Jonathan Phillips", page: "https://unsplash.com/photos/outdoor-patio-seating-area-with-heater-and-trees-_0awKSBzl3Q", tall: true },
  { id: "photo-1779249245434-9c4fec8aebed", alt: "Patio heater glowing with warm flames at night", category: "Patio heating", credit: "Aswin", page: "https://unsplash.com/photos/outdoor-patio-heater-glowing-with-warm-flames-in-the-dark-S4_kGi_yAd0" },
  { id: "photo-1783477108548-ed63e5766c42", alt: "Patio heater glowing against a sunset sky", category: "Patio heating", credit: "Jason Zeis", page: "https://unsplash.com/photos/a-patio-heater-glows-orange-against-a-sunset-sky-cETf6NiTzg4" },
  { id: "photo-1767623486330-dc32ba02f5cc", alt: "Warming hands by an outdoor patio heater at night", category: "Patio heating", credit: "Vien Dinh", page: "https://unsplash.com/photos/person-warming-hands-by-outdoor-patio-heater-at-night-itFCQ-lB4d0" },
  // Construction
  { id: "photo-1587582423116-ec07293f0395", alt: "Construction worker in hard hat on a building frame", category: "Construction", credit: "Josh Olalde", page: "https://unsplash.com/photos/construction-worker-in-hard-hat-on-building-frame-X1P1_EDNnok" },
  { id: "photo-1785585508871-ba4cf66d6728", alt: "New house construction with wood framing and scaffolding", category: "Construction", credit: "Troy Mortier", page: "https://unsplash.com/photos/new-house-construction-with-wooden-framing-and-scaffolding-kwcP_lkK4SQ", tall: true },
  { id: "photo-1503387762-592deb58ef4e", alt: "Architect drafting plans with pencil and ruler", category: "Construction", credit: "Daniel McCullough", page: "https://unsplash.com/photos/an-architect-working-on-a-draft-with-a-pencil-and-ruler-HtBlQdxfG9k" },
  { id: "photo-1504307651254-35680f356dfd", alt: "Two builders working on a site", category: "Construction", credit: "Etienne Girardet", page: "https://unsplash.com/photos/two-men-working-sgYamIzhAhg" },
  { id: "photo-1618832515490-e181c4794a45", alt: "Kitchen under renovation with protected cabinets", category: "Construction", credit: "immo RENOVATION", page: "https://unsplash.com/photos/kitchen-renovation-with-white-cabinets-UqNEbyRQ660" },
];

export const photoCategories: PhotoCategory[] = ["Kitchens", "Bathrooms", "Living spaces", "Basements", "Exteriors", "Outdoor living", "Patio heating", "Construction"];

/** Which photo categories illustrate each service page's install gallery. */
export const servicePhotoCategories: Record<string, PhotoCategory[]> = {
  "new-home-construction": ["Construction", "Exteriors"],
  "general-home-construction": ["Construction"],
  "whole-home-remodeling": ["Living spaces", "Kitchens"],
  "kitchen-remodeling": ["Kitchens"],
  "bathroom-remodeling": ["Bathrooms"],
  "basement-finishing": ["Basements"],
  "home-additions": ["Construction", "Exteriors"],
  "roofing-services": ["Exteriors"],
  "flooring-installation": ["Living spaces", "Basements"],
  "interior-renovation": ["Living spaces"],
  "exterior-renovation": ["Exteriors"],
  "deck-and-patio-construction": ["Outdoor living", "Patio heating"],
  "outdoor-patio-heater-installation": ["Patio heating", "Outdoor living"],
  "painting-services": ["Living spaces", "Exteriors"],
  "window-and-door-installation": ["Exteriors", "Living spaces"],
  "custom-home-improvement": ["Living spaces", "Construction"],
};

export const photoSrc = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=72`;

export const photosFor = (cats: PhotoCategory[], n = 6) => photos.filter((p) => cats.includes(p.category)).slice(0, n);
export const photoById = (id: string) => photos.find((p) => p.id === id);
