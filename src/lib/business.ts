/**
 * Sofa Soirée — single source of truth for the website AND the AI concierge.
 *
 * Contact details, address, hours, rating and Instagram are the business's
 * real details. Catalogue names, starting prices, fabric tiers, lead times and
 * add-on pricing are REALISTIC DEMO DATA for the client presentation — replace
 * them with the showroom's confirmed figures before launch.
 */

export const BUSINESS = {
  name: "Sofa Soirée",
  plainName: "Sofa Soiree",
  descriptor: "Luxury Furniture",
  positioning: "Best quality and affordable sofas in your town",
  category: "Furniture manufacturer & custom sofa showroom",
  address: {
    street: "Shop No. 10, PIA Main Boulevard",
    area: "Near Choudary Chowk, Block D, Phase 1, Johar Town",
    city: "Lahore",
    postalCode: "54770",
    country: "Pakistan",
  },
  phoneDisplay: "0310-4828884",
  phoneIntl: "+92 310 4828884",
  phoneHref: "tel:+923104828884",
  whatsappNumber: "923104828884",
  hoursLabel: "Open daily until 11:00 PM",
  closingHour: 23,
  timeZone: "Asia/Karachi",
  rating: 5.0,
  reviewCount: 18,
  instagramUrl: "https://www.instagram.com/sofa_soiree?igsh=OXNraXFubGgzZ3hx&utm_source=qr",
  instagramHandle: "@sofa_soiree",
} as const;

export const FULL_ADDRESS = `${BUSINESS.address.street}, ${BUSINESS.address.area}, ${BUSINESS.address.city} ${BUSINESS.address.postalCode}, ${BUSINESS.address.country}`;

const mapsQuery = encodeURIComponent(`Sofa Soiree, PIA Main Boulevard, Johar Town, Lahore`);
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
export const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
export const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(FULL_ADDRESS)}&z=15&output=embed`;
export const REVIEWS_URL = MAPS_URL;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${BUSINESS.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/* ------------------------------------------------------------------------ */
/* Formatting                                                               */
/* ------------------------------------------------------------------------ */

const pkr = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });
export const formatPKR = (n: number) => `PKR ${pkr.format(Math.round(n / 500) * 500)}`;

/* ------------------------------------------------------------------------ */
/* Catalogue (demo pricing)                                                 */
/* ------------------------------------------------------------------------ */

export type Category = {
  id: string;
  name: string;
  from: number;
  note: string;
};

export const CATEGORIES: Category[] = [
  { id: "three-seater", name: "3-Seater Sofas", from: 85_000, note: "Track, rolled or curved arms; 78–90 in wide" },
  { id: "loveseat", name: "2-Seater Loveseats", from: 65_000, note: "Apartment-friendly, 58–68 in wide" },
  { id: "l-shape", name: "L-Shape Sectionals", from: 145_000, note: "5–7 seats, left or right chaise" },
  { id: "u-shape", name: "U-Shape & Corner Sectionals", from: 210_000, note: "Built to your room's exact corners" },
  { id: "sofa-set", name: "Sofa Sets (3+2+1 / 3+2+1+1)", from: 165_000, note: "6- and 7-seater living-room sets" },
  { id: "curved", name: "Curved & Designer Sofas", from: 185_000, note: "Crescent, kidney and boucle cloud shapes" },
  { id: "chesterfield", name: "Chesterfield Sofas", from: 135_000, note: "Deep button-tufting, velvet or leatherette" },
  { id: "armchair", name: "Accent Armchairs", from: 38_000, note: "Wingbacks, tub chairs and loungers" },
  { id: "sofa-cum-bed", name: "Sofa Cum Beds", from: 75_000, note: "Pull-out or click-clack mechanism" },
  { id: "ottoman", name: "Ottomans & Poufs", from: 15_000, note: "Matching or contrast fabric" },
];

export type Product = {
  id: string;
  name: string;
  category: string;
  from: number;
  photo: PhotoKey;
  aspect: number; // width / height of the hung frame
  blurb: string;
  dimensions: string;
  fabrics: string;
  leadTime: string;
  finish: "gilt" | "walnut" | "ebony";
};

export const PRODUCTS: Product[] = [
  {
    id: "soiree-sectional",
    name: "The Soirée Sectional",
    category: "L-Shape Sectional",
    from: 165_000,
    photo: "sectionalLounge",
    aspect: 4 / 3,
    blurb: "A deep, low L-shape for long evenings — loose back cushions, a chaise on either side.",
    dimensions: "From 110 × 72 in · seat depth 24 in",
    fabrics: "Linen-look, chenille, bouclé",
    leadTime: "12–15 working days",
    finish: "gilt",
  },
  {
    id: "emerald-three",
    name: "Emerald Velvet Three",
    category: "3-Seater Sofa",
    from: 95_000,
    photo: "velvetLiving",
    aspect: 3 / 4,
    blurb: "Our signature silhouette in jewel-tone velvet, with tapered walnut legs.",
    dimensions: "84 × 36 × 32 in",
    fabrics: "Velvet in 24 colours",
    leadTime: "10–12 working days",
    finish: "walnut",
  },
  {
    id: "crescent-curve",
    name: "Crescent Curved Sofa",
    category: "Curved & Designer",
    from: 195_000,
    photo: "curvedCream",
    aspect: 4 / 5,
    blurb: "A sculpted half-moon that turns a corner of the room into a conversation.",
    dimensions: "From 96 in across the arc",
    fabrics: "Bouclé, textured weave, velvet",
    leadTime: "14–18 working days",
    finish: "gilt",
  },
  {
    id: "heritage-chesterfield",
    name: "Heritage Chesterfield",
    category: "Chesterfield",
    from: 145_000,
    photo: "chesterfield",
    aspect: 1,
    blurb: "Hand-tufted, rolled-arm classic with a deep oxblood finish.",
    dimensions: "86 × 38 × 30 in",
    fabrics: "Premium leatherette, velvet",
    leadTime: "14–16 working days",
    finish: "ebony",
  },
  {
    id: "cloud-armchair",
    name: "Cloud Bouclé Lounger",
    category: "Accent Armchair",
    from: 42_000,
    photo: "boucleChair",
    aspect: 3 / 4,
    blurb: "A wrap-around reading chair, soft as it looks.",
    dimensions: "34 × 32 × 30 in",
    fabrics: "Bouclé, sherpa, velvet",
    leadTime: "8–10 working days",
    finish: "walnut",
  },
  {
    id: "daybreak-daybed",
    name: "Daybreak Daybed",
    category: "Daybed / Sofa Cum Bed",
    from: 78_000,
    photo: "daybed",
    aspect: 4 / 3,
    blurb: "A sweeping scroll-arm daybed — lounge by day, guest bed by night.",
    dimensions: "78 × 30 in sleeping surface",
    fabrics: "Linen-look, velvet",
    leadTime: "10–12 working days",
    finish: "ebony",
  },
];

/* ------------------------------------------------------------------------ */
/* Atelier configurator (demo pricing)                                      */
/* ------------------------------------------------------------------------ */

export type FabricTier = "Classic" | "Premium" | "Signature";
export type FabricKind = "velvet" | "boucle" | "linen" | "chenille" | "leather";

export type Fabric = {
  id: string;
  name: string;
  kind: FabricKind;
  tier: FabricTier;
  color: string;
  shade: string; // darker tone for shading
};

export const TIER_UPLIFT: Record<FabricTier, number> = { Classic: 0, Premium: 0.12, Signature: 0.22 };

export const FABRICS: Fabric[] = [
  { id: "emerald-velvet", name: "Emerald Velvet", kind: "velvet", tier: "Premium", color: "#1f6b5a", shade: "#0e3a31" },
  { id: "champagne-velvet", name: "Champagne Velvet", kind: "velvet", tier: "Premium", color: "#cdb68a", shade: "#8e7750" },
  { id: "cognac-leather", name: "Cognac Leatherette", kind: "leather", tier: "Signature", color: "#9a5a2e", shade: "#5c3018" },
  { id: "ivory-boucle", name: "Ivory Bouclé", kind: "boucle", tier: "Signature", color: "#ece4d4", shade: "#b9ad97" },
  { id: "sand-linen", name: "Sand Linen", kind: "linen", tier: "Classic", color: "#cbb99b", shade: "#8f7d61" },
  { id: "midnight-velvet", name: "Midnight Teal Velvet", kind: "velvet", tier: "Premium", color: "#18414b", shade: "#0a2229" },
  { id: "blush-velvet", name: "Blush Velvet", kind: "velvet", tier: "Premium", color: "#d6a29a", shade: "#9b6a62" },
  { id: "mocha-chenille", name: "Mocha Chenille", kind: "chenille", tier: "Classic", color: "#7a5a46", shade: "#4a3326" },
  { id: "sage-chenille", name: "Sage Chenille", kind: "chenille", tier: "Classic", color: "#93a184", shade: "#5c6a50" },
  { id: "oat-boucle", name: "Oat Bouclé", kind: "boucle", tier: "Signature", color: "#cfc0a6", shade: "#968670" },
  { id: "stone-linen", name: "Stone Linen", kind: "linen", tier: "Classic", color: "#a7a29a", shade: "#6c675f" },
  { id: "royal-velvet", name: "Royal Navy Velvet", kind: "velvet", tier: "Premium", color: "#243a63", shade: "#111d36" },
  { id: "ochre-velvet", name: "Ochre Velvet", kind: "velvet", tier: "Premium", color: "#c4912f", shade: "#7d5a17" },
  { id: "ebony-leather", name: "Ebony Leatherette", kind: "leather", tier: "Signature", color: "#2a2724", shade: "#0f0e0d" },
];

export type ShapeId = "loveseat" | "three" | "sectional" | "curved";
export const SHAPES: { id: ShapeId; label: string; base: number; seats: string }[] = [
  { id: "loveseat", label: "Loveseat", base: 65_000, seats: "2 seats" },
  { id: "three", label: "3-Seater", base: 85_000, seats: "3 seats" },
  { id: "sectional", label: "L-Sectional", base: 145_000, seats: "5–6 seats" },
  { id: "curved", label: "Curved", base: 185_000, seats: "4 seats" },
];

export type LegId = "brass" | "walnut" | "ebony";
export const LEGS: { id: LegId; label: string; add: number; color: string; shade: string }[] = [
  { id: "walnut", label: "Walnut", add: 0, color: "#6b4528", shade: "#3d2614" },
  { id: "brass", label: "Brushed brass", add: 6_500, color: "#d4b25b", shade: "#8c6c25" },
  { id: "ebony", label: "Matte ebony", add: 3_500, color: "#1d1b19", shade: "#000000" },
];

export function estimatePrice(shape: ShapeId, fabric: Fabric, leg: LegId) {
  const s = SHAPES.find((x) => x.id === shape)!;
  const l = LEGS.find((x) => x.id === leg)!;
  return s.base * (1 + TIER_UPLIFT[fabric.tier]) + l.add;
}

/* ------------------------------------------------------------------------ */
/* Photography (Unsplash licence — free for commercial use)                 */
/* ------------------------------------------------------------------------ */

const U = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const PHOTOS = {
  heroSofa: { src: U("1555041469-a586c61ea9bc"), alt: "Emerald velvet three-seater sofa with walnut legs against a soft white wall" },
  velvetMirror: { src: U("1755325541565-aca7a68f6e66"), alt: "Channel-tufted green velvet banquette reflected in an ornate gilt mirror" },
  velvetLiving: { src: U("1699901524286-41a46a4cd5c8"), alt: "Green velvet sofa styled with a low wooden coffee table and plants" },
  velvetClose: { src: U("1759647020668-648cd90ddce4"), alt: "Close-up of plush green velvet cushions" },
  tealChair: { src: U("1581325368274-24798f7da015"), alt: "Teal velvet chair with polished brass nailhead trim" },
  boucleDusk: { src: U("1768946131536-39b5f3ec329d"), alt: "Rounded bouclé sofa catching a shaft of evening light" },
  curvedLiving: { src: U("1605610973140-02080d1905ec"), alt: "White curved sofa set arranged around a round coffee table" },
  curvedCream: { src: U("1768144092684-c1a5dd6c7aad"), alt: "Cream curved sofa in a warm, wood-panelled living room" },
  armchairMarble: { src: U("1785535573662-417e82193598"), alt: "White bouclé armchair beside a lamp and a marble feature wall" },
  sectionalSun: { src: U("1787539386477-5324beb6eec7"), alt: "Ivory sectional sofa with marble coffee tables in a sunlit room" },
  sectionalLounge: { src: U("1651764126724-5af9b63ec825"), alt: "Beige L-shaped sectional with a round wooden coffee table and vase" },
  linenWindows: { src: U("1758565811178-6341e9999f48"), alt: "Light linen sofa facing floor-to-ceiling windows and greenery" },
  beigeRoom: { src: U("1505693070124-1cce01268b88"), alt: "Beige sectional sofa in a bright family living room" },
  leatherTan: { src: U("1691480152351-4b3f2c89ccff"), alt: "Tan leather sofa with button-tufted seat" },
  chesterfield: { src: U("1762320893556-71850b0e0f57"), alt: "Oxblood leather Chesterfield sofa with deep button tufting" },
  leatherShadow: { src: U("1779144639439-00e6d853fd6f"), alt: "Brown leather sofa striped with dramatic window shadows" },
  boucleChair: { src: U("1758915753395-a5dddea1d813"), alt: "Sculptural grey bouclé armchair with an accent cushion" },
  daybed: { src: U("1637846048269-9c04d7b1ab6a"), alt: "Ivory scroll-arm daybed with bolster cushions" },
  emeraldArch: { src: U("1676136449197-babffb1125f0"), alt: "Emerald arched wall niche with a pendant floor lamp and a chartreuse loveseat" },
  tealMoody: { src: U("1795239456318-deefdc5f5430"), alt: "Teal sofa in a moody concrete-walled lounge" },
  tealWood: { src: U("1630585308572-f53438fc684f"), alt: "Teal sofa against warm timber panelling" },
  nightLounge: { src: U("1758448755778-90ebf4d0f1e7"), alt: "Luxurious living room at night with a large sectional and glowing chandelier" },
  oliveDim: { src: U("1772208392372-fc6b62e37a2b"), alt: "Olive sofa in a softly lit room" },
  daybedGlow: { src: U("1790598193911-969c2669e14d"), alt: "Cream daybed glowing in low evening light" },
  sketches: { src: U("1770970831074-6e88b6cc260b"), alt: "Fabric swatches and design sketches laid out on a table" },
  woodwork: { src: U("1641893979088-87d4d9604c36"), alt: "Craftsman cutting a hardwood frame component" },
  workshopChair: { src: U("1762803841091-c5327f7aed37"), alt: "Freshly upholstered armchair in the workshop" },
  swatchHands: { src: U("1781888699751-15f2b304693c"), alt: "Hands choosing between upholstery fabric samples" },
  corduroy: { src: U("1769142218868-a7c6d52c197e"), alt: "Green corduroy upholstery with hand-sewn tufting buttons" },
} as const;

export type PhotoKey = keyof typeof PHOTOS;

/* ------------------------------------------------------------------------ */
/* Lookbook                                                                 */
/* ------------------------------------------------------------------------ */

export type Collection = {
  id: string;
  name: string;
  mood: string;
  description: string;
  from: number;
  tint: string; // folder plastic tint
  ink: string; // label ink
  prints: PhotoKey[];
  swatches: string[];
};

export const COLLECTIONS: Collection[] = [
  {
    id: "velvet",
    name: "Velvet Soirée",
    mood: "Jewel tones · brass · lamplight",
    description: "Deep pile velvets in emerald, teal and champagne, finished with brass feet and piping — our after-dark signature.",
    from: 95_000,
    tint: "rgba(31, 107, 90, 0.38)",
    ink: "#0b3a33",
    prints: ["velvetMirror", "tealChair", "velvetClose"],
    swatches: ["#1f6b5a", "#18414b", "#cdb68a", "#c4912f"],
  },
  {
    id: "boucle",
    name: "Bouclé Cloud",
    mood: "Curves · texture · calm",
    description: "Sculpted, rounded silhouettes wrapped in nubby bouclé — soft modernism for quiet corners.",
    from: 120_000,
    tint: "rgba(236, 228, 212, 0.42)",
    ink: "#5b4d38",
    prints: ["boucleDusk", "curvedLiving", "armchairMarble"],
    swatches: ["#ece4d4", "#cfc0a6", "#a7a29a", "#7a5a46"],
  },
  {
    id: "linen",
    name: "Linen Daylight",
    mood: "Sunlit · relaxed · family",
    description: "Breathable linen-look weaves and deep sectionals made for Lahore summers and Sunday lunches.",
    from: 85_000,
    tint: "rgba(203, 185, 155, 0.36)",
    ink: "#4f4330",
    prints: ["sectionalSun", "linenWindows", "beigeRoom"],
    swatches: ["#cbb99b", "#a7a29a", "#93a184", "#ece4d4"],
  },
  {
    id: "leather",
    name: "Leather Atelier",
    mood: "Cognac · tufting · heritage",
    description: "Chesterfields and club silhouettes in rich cognac, oxblood and ebony leatherette.",
    from: 135_000,
    tint: "rgba(154, 90, 46, 0.34)",
    ink: "#4a2410",
    prints: ["chesterfield", "leatherTan", "leatherShadow"],
    swatches: ["#9a5a2e", "#5c2a1c", "#2a2724", "#c49a6c"],
  },
];

/* ------------------------------------------------------------------------ */
/* Sample reviews (DEMO PLACEHOLDERS — swap for real Google reviews)        */
/* ------------------------------------------------------------------------ */

export const SAMPLE_REVIEWS = [
  { initials: "A.R.", area: "DHA, Lahore", text: "They matched the exact emerald from a photo I had. The finishing is better than the imported piece I almost bought." },
  { initials: "S.K.", area: "Johar Town", text: "Visited at 10 PM after work and they were still happy to walk us through every fabric. L-shape delivered on time." },
  { initials: "H.M.", area: "Model Town", text: "Custom sizing for our narrow lounge was no problem. Firm seats, beautiful piping, honest price." },
  { initials: "F.A.", area: "Bahria Town", text: "Ordered entirely on WhatsApp — measurements, swatches, approval photos. Smoothest furniture order we've had." },
  { initials: "Z.N.", area: "Gulberg", text: "The curved sofa is the centrepiece of our drawing room now. Everyone asks where it's from." },
];
