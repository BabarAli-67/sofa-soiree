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
  positioning: "Best quality and affordable furniture in your town",
  category: "Luxury home furniture manufacturer & showroom",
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
/** Rounded to the nearest PKR 500 — for estimates and "from" figures. */
export const formatPKR = (n: number) => `PKR ${pkr.format(Math.round(n / 500) * 500)}`;
/** Exact to the rupee — for listed catalogue prices. */
export const formatPKRExact = (n: number) => `PKR ${pkr.format(Math.round(n))}`;

/* ------------------------------------------------------------------------ */
/* Showroom catalogue — the homepage "Shop by category" grid AND the AI    */
/* concierge both read this list, so a price changed here changes in both.  */
/*                                                                          */
/* Sofa Soirée furnishes the whole home: beds, sofa sets, L-shapes, dining  */
/* sets, lounge chairs and center tables. Names and listed prices (PKR,     */
/* December 2026) were collected from three Pakistani furniture retailers   */
/* as a reference catalogue for the demo. Replace them with Sofa Soirée's   */
/* own pieces and prices before launch. Photos are royalty-free stand-ins   */
/* matched to each piece's style and colour.                                */
/* ------------------------------------------------------------------------ */

export type ShowcaseCategoryId = "beds" | "sofa-sets" | "l-shape" | "dining-sets" | "chairs-tables";

export const SHOWCASE_CATEGORIES: { id: ShowcaseCategoryId; name: string }[] = [
  { id: "beds", name: "Beds" },
  { id: "sofa-sets", name: "Sofa Sets" },
  { id: "l-shape", name: "L-Shape / Corner" },
  { id: "dining-sets", name: "Dining Sets" },
  { id: "chairs-tables", name: "Chairs & Tables" },
];

export type Product = {
  id: string;
  name: string;
  category: ShowcaseCategoryId;
  /** Card label when it should be more specific than the tab name (e.g. "Center Table"). */
  tag?: string;
  /** Listed price in PKR, exact to the rupee. */
  price: number;
  photo: PhotoKey;
  /** One line on material, colour and size. */
  details: string;
  /** Pre-loads the Atelier sofa configurator (upholstered sofas only). */
  preset?: { shape: ShapeId; fabric: string };
  /** CSS object-position for the card crop, when the piece sits off-centre in the photo. */
  focus?: string;
};

export const PRODUCTS: Product[] = [
  // Beds
  {
    id: "luxury-royal-tufted-bed-set",
    name: "Luxury Royal Tufted Bed Set",
    category: "beds",
    price: 390_500,
    photo: "catRoyalTufted",
    details: "Ivory button-tufted headboard with a matching tufted bench",
  },
  {
    id: "imperial-noir-bed-set",
    name: "Imperial Noir Bed Set",
    category: "beds",
    price: 220_000,
    photo: "catImperialNoir",
    details: "Black channel-tufted headboard with gold trim",
  },
  {
    id: "royalease-pu-leather-bed",
    name: "Premium RoyalEase PU Leather Bed",
    category: "beds",
    price: 180_000,
    photo: "catRoyalEase",
    details: "White channel-stitched leatherette, gold-trimmed frame",
  },
  {
    id: "boucle-bed",
    name: "Boucle Bed",
    category: "beds",
    price: 136_999,
    photo: "catBoucleBed",
    details: "Cream bouclé with a rounded wraparound headboard",
  },
  // Sofa sets
  {
    id: "crescent-luxe-sofa-set",
    name: "Crescent Luxe Sofa Set",
    category: "sofa-sets",
    price: 232_000,
    photo: "catCrescentLuxe",
    details: "Ivory upholstery with chocolate accent cushions",
    preset: { shape: "three", fabric: "ivory-boucle" },
  },
  {
    id: "boucle-sofa-5-seater",
    name: "Bouclé Sofa 5-Seater",
    category: "sofa-sets",
    price: 199_999,
    photo: "catBoucleFive",
    details: "5 seats · cream bouclé, low modular profile",
    preset: { shape: "three", fabric: "ivory-boucle" },
  },
  {
    id: "velvetvista-chesterfield-set",
    name: "VelvetVista Chesterfield Velvet Sofa Set",
    category: "sofa-sets",
    price: 195_000,
    photo: "catVelvetVista",
    details: "Dove-grey velvet with deep button tufting",
    preset: { shape: "three", fabric: "stone-linen" },
  },
  {
    id: "alcide-sofa-set",
    name: "Alcide Sofa Set",
    category: "sofa-sets",
    price: 130_000,
    photo: "catAlcide",
    details: "Slate-blue upholstery · 3 + 1 + 1 seating",
    preset: { shape: "three", fabric: "royal-velvet" },
  },
  // Corner / L-shape
  {
    id: "silicon-brass-sectional",
    name: "Silicon Brass Sectional Sofa Set",
    category: "l-shape",
    price: 280_000,
    photo: "catSiliconBrass",
    details: "Tan leatherette L-sectional",
    preset: { shape: "sectional", fabric: "cognac-leather" },
  },
  {
    id: "mason-haven-sectional",
    name: "Mason Haven Sectional Sofa Set",
    category: "l-shape",
    price: 242_000,
    photo: "catMasonHaven",
    details: "Cream sectional with deep loose cushions",
    focus: "28% 50%",
    preset: { shape: "sectional", fabric: "ivory-boucle" },
  },
  {
    id: "velvet-sofa-5-seater",
    name: "5-Seater Velvet Sofa",
    category: "l-shape",
    price: 199_999,
    photo: "catGreyChaise",
    details: "5 seats · light-grey velvet with a chaise end",
    preset: { shape: "sectional", fabric: "stone-linen" },
  },
  {
    id: "sierra-l-shape-6-seater",
    name: "Sierra 6 Seater L Shape Sofa",
    category: "l-shape",
    price: 140_000,
    photo: "catSierra",
    details: "6 seats · sage upholstery with a chaise end",
    preset: { shape: "sectional", fabric: "sage-chenille" },
  },
  // Dining sets
  {
    id: "marble-top-dining-set",
    name: "Marble Top Dining Set",
    category: "dining-sets",
    price: 382_000,
    photo: "catMarbleTop",
    details: "Marble top with grey upholstered dining chairs",
  },
  {
    id: "oakford-dining-set",
    name: "Oakford Dining Set",
    category: "dining-sets",
    price: 310_000,
    photo: "catOakford",
    details: "White table with charcoal upholstered chairs",
  },
  {
    id: "royalwood-luxe-dining-set",
    name: "Royalwood Luxe Dining Set",
    category: "dining-sets",
    price: 195_000,
    photo: "catRoyalwood",
    details: "Walnut-finish table with grey upholstered chairs",
  },
  {
    id: "milano-luxe-dining-set",
    name: "Milano Luxe Dining Set",
    category: "dining-sets",
    price: 175_000,
    photo: "catMilano",
    details: "Marble-look top with curved cream dining chairs",
  },
  // Chairs & tables
  {
    id: "deblo-easy-chair",
    name: "Deblo Easy Chair",
    category: "chairs-tables",
    tag: "Lounge Chair",
    price: 82_225,
    photo: "tealChair",
    details: "Teal velvet with polished brass detailing",
  },
  {
    id: "opulent-oval-luxe-table",
    name: "Opulent Oval Luxe Table",
    category: "chairs-tables",
    tag: "Center Table",
    price: 46_000,
    photo: "catOpulentOval",
    details: "Dark oval top with a low, sculpted base",
  },
  {
    id: "strington-square-coffee-table",
    name: "STRINGTON Square Coffee Table",
    category: "chairs-tables",
    tag: "Center Table",
    price: 41_999,
    photo: "catStrington",
    details: "80 cm square · black marble effect",
  },
  {
    id: "zyra-curve-chair",
    name: "Zyra Curve Bedroom Chair",
    category: "chairs-tables",
    tag: "Bedroom Chair",
    price: 35_500,
    photo: "catZyra",
    details: "Mustard wingback on tapered black legs",
  },
];

/** The card / chat label for a piece: its tag, or its showroom tab's name. */
export const productLabel = (p: Product) => p.tag ?? SHOWCASE_CATEGORIES.find((c) => c.id === p.category)?.name ?? "";

const inTab =
  (...tabs: ShowcaseCategoryId[]) =>
  (p: Product) =>
    tabs.includes(p.category);
const isChair = (p: Product) => p.category === "chairs-tables" && /chair/i.test(p.tag ?? "");
const isTable = (p: Product) => p.category === "chairs-tables" && /table/i.test(p.tag ?? "");

/** Lowest listed price among matching pieces (used for "from" figures). */
function lowestPrice(match: (p: Product) => boolean, fallback: number) {
  const prices = PRODUCTS.filter(match).map((p) => p.price);
  return prices.length ? Math.min(...prices) : fallback;
}

/* ------------------------------------------------------------------------ */
/* Categories & starting prices (the concierge's price guide)              */
/* ------------------------------------------------------------------------ */

export type Category = {
  id: string;
  name: string;
  from: number;
  note: string;
  /** Picks this category's listed pieces from the showroom catalogue. */
  pieces?: (p: Product) => boolean;
};

export const CATEGORIES: Category[] = [
  { id: "bed", name: "Beds & Bed Sets", from: lowestPrice(inTab("beds"), 135_000), note: "King, queen or custom sizes; tufted, channel-stitched and bouclé headboards", pieces: inTab("beds") },
  { id: "sofa-set", name: "Sofa Sets", from: lowestPrice(inTab("sofa-sets"), 130_000), note: "3+1+1, 3+2+1 and 5–7 seater living-room sets", pieces: inTab("sofa-sets") },
  { id: "l-shape", name: "Corner / L-Shape Sofas", from: lowestPrice(inTab("l-shape"), 140_000), note: "5–7 seats, left or right chaise", pieces: inTab("l-shape") },
  { id: "dining-set", name: "Dining Sets", from: lowestPrice(inTab("dining-sets"), 175_000), note: "4, 6 and 8-seater sets in marble, lacquer and solid wood", pieces: inTab("dining-sets") },
  { id: "armchair", name: "Lounge & Accent Chairs", from: lowestPrice(isChair, 35_000), note: "Easy chairs, wingbacks and bedroom chairs", pieces: isChair },
  { id: "center-table", name: "Center & Coffee Tables", from: lowestPrice(isTable, 40_000), note: "Marble-effect, lacquer and timber tops", pieces: isTable },
  { id: "three-seater", name: "3-Seater Sofas", from: 85_000, note: "Track, rolled or curved arms; 78–90 in wide" },
  { id: "loveseat", name: "2-Seater Loveseats", from: 65_000, note: "Apartment-friendly, 58–68 in wide" },
  { id: "u-shape", name: "U-Shape Sectionals", from: 210_000, note: "Built to your room's exact corners" },
  { id: "curved", name: "Curved & Designer Sofas", from: 185_000, note: "Crescent, kidney and boucle cloud shapes" },
  { id: "chesterfield", name: "Chesterfield Sofas", from: 135_000, note: "Deep button-tufting, velvet or leatherette" },
  { id: "sofa-cum-bed", name: "Sofa Cum Beds", from: 75_000, note: "Pull-out or click-clack mechanism" },
  { id: "ottoman", name: "Ottomans & Poufs", from: 15_000, note: "Matching or contrast fabric" },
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

  // Showroom catalogue stand-ins, matched to each piece's style and colour
  catCrescentLuxe: { src: U("1704040686510-b747ff423ebb"), alt: "Ivory sofa set with brown accent cushions around a dark coffee table" },
  catBoucleFive: { src: U("1713988665693-b92222aa2818"), alt: "Low cream bouclé modular sofa in a bright, minimal room" },
  catVelvetVista: { src: U("1655149555299-9f3052e48e7e"), alt: "Dove-grey velvet Chesterfield sofa with deep button tufting" },
  catAlcide: { src: U("1727192807128-0cee790dcc83"), alt: "Slate-blue sofa with mustard cushions beneath framed prints" },
  catSiliconBrass: { src: U("1705028877408-209f583a5008"), alt: "Tan leather L-shaped sectional sofa in a sunlit living room" },
  catMasonHaven: { src: U("1784653548770-23c8f9022c4c"), alt: "Cream sectional sofa with orange cushions and a marble coffee table" },
  catGreyChaise: { src: U("1759722668253-1767030ad9b2"), alt: "Light-grey corner sofa with a chaise end on a pale wood floor" },
  catSierra: { src: U("1782730737014-c2543844f5a6"), alt: "Sage-green sofa with a chaise end beside a brass floor lamp" },
  catZyra: { src: U("1685453628701-bdf02c353bda"), alt: "Mustard wingback chair on tapered black legs" },
  catStrington: { src: U("1722859033326-17d17a35c27d"), alt: "Black marble-effect square coffee tables in front of a grey sofa" },
  catOpulentOval: { src: U("1601740468950-00fc402e926e"), alt: "Dark oval coffee table styled with books and glass vases" },
  catRoyalTufted: { src: U("1505693416388-ac5ce068fe85"), alt: "Bed with an ivory button-tufted headboard and a tufted bench at its foot" },
  catImperialNoir: { src: U("1722605923902-526f8ec3d79e"), alt: "Bed with a black channel-tufted headboard between black lamps" },
  catRoyalEase: { src: U("1616594039964-ae9021a400a0"), alt: "White channel-stitched bed beneath a gold chandelier in a dark bedroom" },
  catBoucleBed: { src: U("1768946131530-358c52c4c42d"), alt: "Cream bouclé bed with a rounded wraparound frame in low light" },
  catMarbleTop: { src: U("1730104231026-46e3cf7c3141"), alt: "Marble-top dining table with grey upholstered chairs under a brass pendant" },
  catOakford: { src: U("1758448500631-644bb3c1c942"), alt: "White dining table with charcoal upholstered chairs and a sculptural chandelier" },
  catRoyalwood: { src: U("1658280024253-34cafdfbb002"), alt: "Walnut dining table surrounded by grey upholstered chairs" },
  catMilano: { src: U("1788546762501-69e524027468"), alt: "Pale stone-top dining table with curved cream chairs under a white pendant" },

  // Lookbook rooms
  bedroomChandelier: { src: U("1617098900591-3f90928e8c54"), alt: "Bedroom with a crystal chandelier, upholstered headboard and a velvet bench" },
  bedroomNavy: { src: U("1566665797739-1674de7a421a"), alt: "Bed with a navy upholstered headboard against dark timber panelling" },
  bedroomCream: { src: U("1784653549288-07343300a44f"), alt: "Cream bedroom with a deep upholstered bed and a matching bench" },
  diningEmerald: { src: U("1616048056617-93b94a339009"), alt: "Dining room with emerald velvet and cream chairs under a brass chandelier" },
  diningVelvet: { src: U("1777781835512-bad3c28f90ed"), alt: "Burgundy velvet dining chairs around a timber table" },
  diningGrand: { src: U("1704040686487-a39bb894fc93"), alt: "Long dining table with navy chairs in an open, sunlit room" },
} as const;

export type PhotoKey = keyof typeof PHOTOS;

/* ------------------------------------------------------------------------ */
/* Lookbook: complete rooms, furnished end to end                           */
/* ------------------------------------------------------------------------ */

export type Collection = {
  id: string;
  name: string;
  mood: string;
  description: string;
  /** Lowest listed price among the room's showroom pieces. */
  from: number;
  /** Showroom pieces (product ids) listed with the room. */
  pieces: string[];
  /** The question the "Ask the concierge" button sends. */
  ask: string;
  tint: string; // folder plastic tint
  ink: string; // label ink
  prints: PhotoKey[];
  /** Material palette: upholstery, timber, stone and metal finishes. */
  swatches: string[];
};

export const COLLECTIONS: Collection[] = [
  {
    id: "living",
    name: "Living Room",
    mood: "Sofa sets · sectionals · center tables",
    description:
      "A sofa set or a deep sectional, anchored by a marble or timber center table. The room your guests remember, sized to your walls.",
    from: lowestPrice(inTab("sofa-sets", "l-shape"), 130_000),
    pieces: ["crescent-luxe-sofa-set", "silicon-brass-sectional", "opulent-oval-luxe-table"],
    ask: "I'm furnishing my living room. Which sofa sets, L-shapes and center tables do you have, and what do they cost?",
    tint: "rgba(31, 107, 90, 0.38)",
    ink: "#0b3a33",
    prints: ["sectionalSun", "curvedLiving", "sectionalLounge"],
    swatches: ["#1f6b5a", "#ece4d4", "#6b4a33", "#c4912f"],
  },
  {
    id: "bedroom",
    name: "Bedroom",
    mood: "Upholstered beds · tufting · calm",
    description:
      "Tufted, channel-stitched and bouclé beds with soft headboards and matching side tables, built to your mattress size: king, queen or custom.",
    from: lowestPrice(inTab("beds"), 135_000),
    pieces: ["luxury-royal-tufted-bed-set", "imperial-noir-bed-set", "boucle-bed"],
    ask: "I'm furnishing my bedroom. Which beds and bed sets do you have, and what do they cost?",
    tint: "rgba(214, 196, 170, 0.42)",
    ink: "#4f4330",
    prints: ["bedroomChandelier", "bedroomNavy", "bedroomCream"],
    swatches: ["#ece4d4", "#cdb68a", "#2a2724", "#8c97a8"],
  },
  {
    id: "dining",
    name: "Dining Room",
    mood: "Marble · walnut · upholstered chairs",
    description:
      "Six and eight-seater dining sets in marble and solid wood, with upholstered chairs made for long family dinners and full Eid tables.",
    from: lowestPrice(inTab("dining-sets"), 175_000),
    pieces: ["marble-top-dining-set", "royalwood-luxe-dining-set", "milano-luxe-dining-set"],
    ask: "I'm furnishing my dining room. Which dining sets do you have, and what do they cost?",
    tint: "rgba(154, 90, 46, 0.32)",
    ink: "#4a2410",
    prints: ["diningEmerald", "diningVelvet", "diningGrand"],
    swatches: ["#e9e4dc", "#6b4a33", "#5c2a1c", "#1f6b5a"],
  },
  {
    id: "lounge",
    name: "Lounge Corner",
    mood: "Easy chairs · center tables · lamplight",
    description:
      "An easy chair, a footstool and a table within reach. The reading corner, finished to match the rest of the house.",
    from: lowestPrice(inTab("chairs-tables"), 35_000),
    pieces: ["deblo-easy-chair", "zyra-curve-chair", "strington-square-coffee-table"],
    ask: "I'd like to set up a lounge corner. Which lounge chairs and center tables do you have, and what do they cost?",
    tint: "rgba(24, 65, 75, 0.32)",
    ink: "#0f2f36",
    prints: ["tealChair", "armchairMarble", "boucleChair"],
    swatches: ["#18414b", "#c4912f", "#ece4d4", "#2a2724"],
  },
];

/* ------------------------------------------------------------------------ */
/* Sample reviews (DEMO PLACEHOLDERS — swap for real Google reviews)        */
/* ------------------------------------------------------------------------ */

export const SAMPLE_REVIEWS = [
  { initials: "A.R.", area: "DHA, Lahore", text: "They matched the exact emerald from a photo I had. The finishing is better than the imported piece I almost bought." },
  { initials: "S.K.", area: "Johar Town", text: "Visited at 10 PM after work and they were still happy to walk us through every fabric. L-shape delivered on time." },
  { initials: "H.M.", area: "Model Town", text: "Our king bed was made to fit a narrow master bedroom, with side tables to match. Solid frame, beautiful tufting, honest price." },
  { initials: "F.A.", area: "Bahria Town", text: "Ordered entirely on WhatsApp — measurements, swatches, approval photos. Smoothest furniture order we've had." },
  { initials: "Z.N.", area: "Gulberg", text: "We furnished the drawing room and the dining room with them. The dining chairs get compliments at every dinner." },
];
