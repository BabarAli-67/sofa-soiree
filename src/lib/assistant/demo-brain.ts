import {
  BUSINESS,
  CATEGORIES,
  COLLECTIONS,
  FABRICS,
  FULL_ADDRESS,
  DIRECTIONS_URL,
  LEGS,
  PRODUCTS,
  SHAPES,
  SHOWCASE_CATEGORIES,
  formatPKR,
  formatPKRExact,
  productLabel,
  whatsappLink,
  type Product,
} from "@/lib/business";

/**
 * Offline "demo brain": a keyword router over the same business data the AI
 * uses. It answers instantly when no GEMINI_API_KEY is configured, or when the
 * API is unreachable, so the concierge never shows an error to a customer.
 */

type Msg = { role: "user" | "assistant"; content: string };

const WA = whatsappLink("Hi Sofa Soirée! I was chatting with your website concierge and would like a quote.");
const NEXT = `Want a firm quote? [WhatsApp the team](${WA}) or call **${BUSINESS.phoneDisplay}**.`;

// Order matters: the first match wins ("6 seater dining" is dining, "sofa cum bed" is not a bed).
const CATEGORY_KEYWORDS: [string, RegExp][] = [
  ["u-shape", /\bu[\s-]?shape|u[\s-]?sectional/],
  ["dining-set", /din(n)?ing|dinner\s*table|\b(4|6|8|four|six|eight)[\s-]?(seater|chair)s?\s*(table|set)/],
  ["l-shape", /\bl[\s-]?shape|\bsectional|\bchaise|\bcorner\b/],
  ["sofa-set", /sofa\s*sets?|\b3\s*\+\s*[12]|\b(5|6|7|five|six|seven)[\s-]?seat/],
  ["sofa-cum-bed", /cum\s*bed|sofa[\s-]?bed|daybed|day[\s-]bed|pull[\s-]?out/],
  ["bed", /\bbeds?\b|bed\s*sets?|bedroom(?!\s*chairs?)|headboard|\b(king|queen)[\s-]?size|palang/],
  ["curved", /curv|crescent|kidney|round(ed)?\s+sofa/],
  ["chesterfield", /chester|tufted/],
  ["armchair", /arm\s?chair|accent chair|wing\s?back|\bchairs?\b|lounger/],
  ["center-table", /cent(er|re)\s*tables?|coffee\s*tables?|side\s*tables?|nesting|\btables?\b/],
  ["ottoman", /ottoman|pouf|footstool/],
  ["loveseat", /love\s?seat|\b2[\s-]?seat|two[\s-]?seat/],
  ["three-seater", /\b3[\s-]?seat|three[\s-]?seat/],
];

const has = (t: string, re: RegExp) => re.test(t);

/** Lower-case, accents stripped ("Bouclé" → "boucle"), curly quotes straightened. */
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "'");

// Words too generic to identify a piece on their own (pieces named only with these need the full name).
const GENERIC_WORDS = new Set(
  "crescent boucle beige coffee luxury premium royal tufted marble velvet sofa sofas set bed dining table chair square oval curve easy luxe leather seater shape sectional brass top".split(" "),
);

/** A showroom piece named in the message: full name first, then its distinctive word ("sierra", "royalease", "milano"). */
function findProduct(t: string): Product | undefined {
  const byName = [...PRODUCTS].sort((a, b) => b.name.length - a.name.length).find((p) => t.includes(norm(p.name)));
  if (byName) return byName;
  return PRODUCTS.find((p) => {
    const word = norm(p.name)
      .split(/\s+/)
      .find((w) => /^[a-z]{4,}$/.test(w) && !GENERIC_WORDS.has(w));
    return word ? new RegExp(`\\b${word}\\b`).test(t) : false;
  });
}

const categoryName = (p: Product) => SHOWCASE_CATEGORIES.find((c) => c.id === p.category)?.name ?? "";
const isTable = (p: Product) => /table/i.test(p.tag ?? "");

/** What can be changed on a listed piece, by kind. */
function customLine(p: Product) {
  if (p.category === "beds") return "- Made to your mattress size (king, queen or custom); headboard fabric and colour can be changed. The team confirms the final quote.";
  if (p.category === "dining-sets") return "- Table size, number of chairs, top finish and chair fabric can be changed to suit your room; the team confirms the final quote.";
  if (isTable(p)) return "- Size and finish can be adjusted to suit your room; the team confirms the final quote.";
  return "- Size, fabric and colour can be changed to suit your room; the team confirms the final quote.";
}

/** Customisation note after a category answer. */
const CATEGORY_CUSTOM: Record<string, string> = {
  bed: "Every bed is made to your mattress size (king, queen or custom), with your choice of headboard and upholstery; the team confirms the final price.",
  "dining-set": "Table size, seat count, top finish and chair fabric can all be changed; the team confirms the final price.",
  armchair: "Fabric, colour and size can be changed; the team confirms the final price.",
  "center-table": "Sizes and finishes can be adjusted; the team confirms the final price.",
  ottoman: "Made in a matching or contrast fabric; the team confirms the final price.",
};
/** Rooms from the Lookbook, matched when someone is furnishing a whole room. */
const ROOM_KEYWORDS: [string, RegExp][] = [
  ["lounge", /lounge\s*corner|reading\s*(corner|nook)|corner\s*chair/],
  ["dining", /din(n)?ing/],
  ["bedroom", /bed\s*room/],
  ["living", /living|drawing\s*room|sitting\s*room|tv\s*lounge|lounge\s*room/],
];
const FURNISHING = /furnish|set(ting)?\s*up|decorat|makeover|new (home|house|flat|apartment)|whole room|complete room/;

const SOFA_CUSTOM =
  "Custom sizes and fabrics are priced by fabric tier (Classic, Premium +12%, Signature +22%). Try the **Atelier** sofa designer on this page (the Design tab) for a live estimate.";
const priced = (p: Product) => `**${p.name}**: ${formatPKRExact(p.price)}`;
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function demoReply(messages: Msg[]): string {
  const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const t = norm(last);
  const priceAsked = has(t, /price|cost|rate|how much|kitn[ae]|qeemat|qimat|budget|starting|range|pkr|rs\.?\b|rupee/);

  // Build summary sent from the Atelier sofa designer
  if (has(t, /i'm designing|i am designing/)) {
    const shape = SHAPES.find((s) => t.includes(s.label.toLowerCase()));
    const est = last.match(/PKR\s?[\d,]+/)?.[0];
    const size =
      shape?.id === "sectional"
        ? "For an L-sectional we usually suggest a room at least **11 ft** wide on the long side, with a chaise depth of about **60–65 in**."
        : shape?.id === "curved"
          ? "Curved pieces look best floating in the room. Allow about **3 ft** of walkway behind and around the arc."
          : shape?.id === "loveseat"
            ? "A loveseat usually runs **58–68 in** wide, which is ideal for apartments, bedrooms and lounges."
            : "A 3-seater usually runs **78–90 in** wide. Measure your wall and leave about **18 in** each side for side tables.";
    return [
      `Lovely choice!${est ? ` Your build is estimated **from ${est}** for a standard size.` : ""}`,
      "",
      `- ${size}`,
      "- Most custom builds are ready in about **10–18 working days**, depending on size and fabric.",
      "- The final price is confirmed once we have your exact measurements.",
      "",
      `Send us your wall measurements and a room photo on [WhatsApp](${WA}), and the team will confirm the size and quote.`,
    ].join("\n");
  }

  if (has(t, /^\s*(hi|hello|hey|salam|assalam|aoa|asalam|good (morning|evening|afternoon))\b/) && t.length < 40) {
    return `Welcome to **${BUSINESS.name}**! I'm your 24/7 home furniture concierge.\n\nWe furnish the whole home, and I can help with:\n- Prices for beds, sofa sets, L-shapes, dining sets, chairs and tables\n- Custom sizes, fabrics and wood finishes\n- Delivery, directions, timings and ordering on WhatsApp\n\nWhich room are you furnishing?`;
  }

  if (has(t, /thank|shukri|jazak|great|perfect|awesome/) && t.length < 60) {
    return `My pleasure! If you'd like to take it further, the team is on [WhatsApp](${WA}), and the showroom is open every day until **11 PM**. Anything else I can help with?`;
  }

  if (has(t, /\b(warrant\w*|guarantee\w*|payments?|advance|instal\w*|emi|discounts?|offers?|sale|promo\w*|deals?|card|bank|cash on)\b|delivery (charge|fee|cost)/)) {
    return `Good question. Payment terms, offers, warranty and delivery charges are confirmed by the team for each order, so I don't want to quote you something inaccurate.\n\n[Ask on WhatsApp](${WA}) or call **${BUSINESS.phoneDisplay}**. The team is on hand during showroom hours (daily until 11 PM).`;
  }

  // a specific showroom piece (the "Inquire" buttons send its full name and price)
  const product = findProduct(t);
  if (product) {
    const cat = categoryName(product);
    const others = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 2);
    return [
      `The **${product.name}** (${productLabel(product)}) is listed at **${formatPKRExact(product.price)}**.`,
      "",
      `- ${product.details}`,
      customLine(product),
      "- Most pieces are ready in about **8–18 working days**, depending on size and fabric.",
      product.preset ? "- Try other fabrics on it in the **Atelier** sofa designer on this page." : "",
      others.length ? `\nAlso in ${cat}: ${others.map(priced).join(", ")}.` : "",
      `\n${NEXT}`,
    ]
      .filter((line) => line !== "")
      .join("\n");
  }

  // furnishing a whole room (the Lookbook "Ask the concierge" buttons send this)
  const chairsAndTables = has(t, /\bchairs?\b/) && has(t, /\btables?\b/) && !has(t, /din(n)?ing/);
  const room = chairsAndTables
    ? ROOM_KEYWORDS.find(([id]) => id === "lounge")
    : has(t, FURNISHING)
      ? ROOM_KEYWORDS.find(([, re]) => re.test(t))
      : undefined;
  if (room) {
    const c = COLLECTIONS.find((x) => x.id === room[0])!;
    const pieces = c.pieces.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => !!p);
    return [
      `For the **${c.name}** (${c.mood.toLowerCase()}): ${c.description.charAt(0).toLowerCase()}${c.description.slice(1)}`,
      `\nOn the showroom floor now:\n${pieces.map((p) => `- ${priced(p)} (${lower(p.details)})`).join("\n")}`,
      `\nPieces for this room start **from ${formatPKRExact(c.from)}**, and everything can be sized and finished to your space. Tell me the room size and I'll suggest a combination.`,
      `\n${NEXT}`,
    ].join("\n");
  }

  if (has(t, /how long|lead time|days|weeks|ready|deliver|kitna time|kab tak|when can/)) {
    return `Every piece is made to order in our Lahore workshop, and most are ready in about **8–18 working days**.\n\n- Chairs and center tables are usually at the shorter end.\n- Large sectionals, sofa sets, bed sets, dining sets and premium fabrics take a little longer.\n\n${NEXT}`;
  }

  const hoursAsked = has(t, /hour|\bopen|clos|timing|what time|kab (khul|band)|today|tonight|\blate\b/);
  const whereAsked = has(t, /where|address|locat|direction|map|kahan|reach|visit|showroom|johar/);
  if (hoursAsked && whereAsked) {
    return `**${FULL_ADDRESS}**\n\nWe're near **Choudary Chowk** on PIA Main Boulevard. [Get directions](${DIRECTIONS_URL}).\n\n- Open **every day until 11:00 PM**\n- For a morning visit, call ahead on **${BUSINESS.phoneDisplay}**\n\nCome and sit on everything!`;
  }

  if (hoursAsked) {
    return `We're open **every day until 11:00 PM**, so you can come by after work.\n\nThe opening time isn't listed online, so for a morning visit it's best to call ahead on **${BUSINESS.phoneDisplay}**. I'm online 24/7 in the meantime.`;
  }

  if (whereAsked) {
    return `You'll find us at:\n\n**${FULL_ADDRESS}**\n\nIt's near **Choudary Chowk** on PIA Main Boulevard, Johar Town. [Open directions in Google Maps](${DIRECTIONS_URL}).\n\nWe're open daily until 11 PM. Come and sit on everything!`;
  }

  if (has(t, /whats ?app|call|phone|number|contact|order|book|buy|purchase|reach you/)) {
    return `Ordering is easiest on WhatsApp. Share your room size, a photo and the style you like, and the team will reply with options and a quote.\n\n- WhatsApp / call: **${BUSINESS.phoneDisplay}**\n- [Start a WhatsApp chat](${WA})\n- Instagram: [${BUSINESS.instagramHandle}](${BUSINESS.instagramUrl})`;
  }

  // a specific category
  const hit = CATEGORY_KEYWORDS.find(([, re]) => re.test(t));
  if (hit) {
    const c = CATEGORIES.find((x) => x.id === hit[0])!;
    // the category's listed showroom pieces, or pieces named after it (e.g. a Chesterfield set)
    const featured = PRODUCTS.filter(c.pieces ?? ((p) => norm(p.name).includes(c.id)));
    return [
      `**${c.name}** start **from ${formatPKRExact(c.from)}**: ${c.note.charAt(0).toLowerCase()}${c.note.slice(1)}.`,
      featured.length ? `\nOn the showroom floor now:\n${featured.map((p) => `- ${priced(p)} (${lower(p.details)})`).join("\n")}` : "",
      `\n${CATEGORY_CUSTOM[c.id] ?? SOFA_CUSTOM}`,
      `\n${NEXT}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (has(t, /fabric|velvet|boucl|linen|leather|chenille|colou?r|kapr|material|texture|swatch|finish|wood|walnut|marble/)) {
    const pick = (tier: string) => FABRICS.filter((f) => f.tier === tier).map((f) => f.name).join(", ");
    return `We upholster in four families: **velvet, bouclé, linen-look and chenille**, plus premium **leatherette**.\n\n- **Classic** (base price): ${pick("Classic")}\n- **Premium** (+12%): ${pick("Premium")}\n- **Signature** (+22%): ${pick("Signature")}\n\nWood and metal finishes: ${LEGS.map((l) => l.label.toLowerCase()).join(", ")}, for sofa legs, bed frames and table bases. Dining and center tables also come with marble, lacquer or solid wood tops.\n\nThe showroom has many more colours to see in person. Velvet suits a formal drawing room, and linen-look or chenille is easiest for busy family lounges.`;
  }

  if (has(t, /custom|size|measure|dimension|bespoke|design|tailor|own|personal|fit/)) {
    return `Everything we make is **made to measure**. For sofas you can choose:\n\n- Width, depth and seat height\n- Arm style, chaise side and cushion firmness\n- Piping, channels or button tufting\n- Legs: ${LEGS.map((l) => `${l.label.toLowerCase()}${l.add ? ` (+${formatPKR(l.add)})` : ""}`).join(", ")}\n\nBeds are built to your mattress size (king, queen or custom), and dining tables to your room and seat count. Try the **Atelier** sofa designer on this page for an instant sofa estimate, then send the build to us on WhatsApp.`;
  }

  if (priceAsked || has(t, /catalog|range|what do you (sell|make|have)|options|collection|furniture|furnish|whole (house|home)|room/)) {
    const list = CATEGORIES.slice(0, 8)
      .map((c) => `- ${c.name}: **from ${formatPKRExact(c.from)}**`)
      .join("\n");
    return `We furnish the whole home. Here's a quick guide to starting prices (standard sizes):\n\n${list}\n\nEvery piece in the **Shop by category** section shows its exact price. Tell me which room you're furnishing, and I'll suggest the best fit.`;
  }

  return `I'd love to help. I can share **prices for every room** (beds, sofas, dining, chairs and tables), explain **fabrics and custom sizes**, or give you **directions** to our Johar Town showroom (open daily till 11 PM).\n\nFor anything specific to your home, the team can answer on [WhatsApp](${WA}) or at **${BUSINESS.phoneDisplay}**.`;
}
