import {
  BUSINESS,
  CATEGORIES,
  FABRICS,
  FULL_ADDRESS,
  DIRECTIONS_URL,
  LEGS,
  PRODUCTS,
  SHAPES,
  formatPKR,
  whatsappLink,
} from "@/lib/business";

/**
 * Offline "demo brain": a keyword router over the same business data the AI
 * uses. It answers instantly when no GEMINI_API_KEY is configured, or when the
 * API is unreachable, so the concierge never shows an error to a customer.
 */

type Msg = { role: "user" | "assistant"; content: string };

const WA = whatsappLink("Hi Sofa Soirée! I was chatting with your website concierge and would like a quote.");
const NEXT = `Want a firm quote? [WhatsApp the team](${WA}) or call **${BUSINESS.phoneDisplay}**.`;

const CATEGORY_KEYWORDS: [string, RegExp][] = [
  ["u-shape", /\bu[\s-]?shape|\bcorner\b|u[\s-]?sectional/],
  ["l-shape", /\bl[\s-]?shape|\bsectional|\bchaise/],
  ["sofa-set", /sofa\s*sets?|\b3\s*\+\s*2|\b(6|7|six|seven)[\s-]?seat/],
  ["sofa-cum-bed", /cum\s*bed|sofa[\s-]?bed|daybed|day[\s-]bed|pull[\s-]?out/],
  ["curved", /curv|crescent|kidney|round(ed)?\s+sofa/],
  ["chesterfield", /chester|tufted/],
  ["armchair", /arm\s?chair|accent chair|wing\s?back|\bchairs?\b|lounger/],
  ["ottoman", /ottoman|pouf|footstool/],
  ["loveseat", /love\s?seat|\b2[\s-]?seat|two[\s-]?seat/],
  ["three-seater", /\b3[\s-]?seat|three[\s-]?seat/],
];

const FEATURED: Record<string, string[]> = {
  "l-shape": ["soiree-sectional"],
  "three-seater": ["emerald-three"],
  curved: ["crescent-curve"],
  chesterfield: ["heritage-chesterfield"],
  armchair: ["cloud-armchair"],
  "sofa-cum-bed": ["daybreak-daybed"],
};

const has = (t: string, re: RegExp) => re.test(t);

export function demoReply(messages: Msg[]): string {
  const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const t = last.toLowerCase().replace(/[’']/g, "'");
  const priceAsked = has(t, /price|cost|rate|how much|kitn[ae]|qeemat|qimat|budget|starting|range|pkr|rs\.?\b|rupee/);

  // Build summary sent from the "Design your sofa" belt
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
    return `Welcome to **${BUSINESS.name}**! I'm your 24/7 concierge.\n\nI can help with:\n- Starting prices for sofas, sectionals and sets\n- Fabrics, colours and custom sizes\n- Directions, timings and ordering on WhatsApp\n\nWhat are you shopping for?`;
  }

  if (has(t, /thank|shukri|jazak|great|perfect|awesome/) && t.length < 60) {
    return `My pleasure! If you'd like to take it further, the team is on [WhatsApp](${WA}), and the showroom is open every day until **11 PM**. Anything else I can help with?`;
  }

  if (has(t, /warrant|guarantee|payment|advance|instal|emi|discount|offer|sale|promo|deal|delivery (charge|fee|cost)|card|bank|cash on/)) {
    return `Good question. Payment terms, offers, warranty and delivery charges are confirmed by the team for each order, so I don't want to quote you something inaccurate.\n\n[Ask on WhatsApp](${WA}) or call **${BUSINESS.phoneDisplay}**. The team is on hand during showroom hours (daily until 11 PM).`;
  }

  if (has(t, /how long|lead time|days|weeks|ready|deliver|kitna time|kab tak|when can/)) {
    return `Every piece is made to order in our Lahore workshop. Typical lead times:\n\n${PRODUCTS.slice(0, 4)
      .map((p) => `- **${p.name}**: ${p.leadTime}`)
      .join("\n")}\n\nLarger sectionals and premium fabrics can take a little longer. ${NEXT}`;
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
    const featured = PRODUCTS.filter((p) => FEATURED[c.id]?.includes(p.id));
    return [
      `**${c.name}** start **from ${formatPKR(c.from)}**: ${c.note.charAt(0).toLowerCase()}${c.note.slice(1)}.`,
      featured.length ? `\nFrom the signature wall:\n${featured.map((p) => `- **${p.name}**: from ${formatPKR(p.from)} (${p.dimensions})`).join("\n")}` : "",
      "\nPrice depends on size, fabric tier (Classic, Premium +12%, Signature +22%) and legs. Try the **Design your sofa** belt on this page for a live estimate.",
      `\n${NEXT}`,
    ].join("\n");
  }

  if (has(t, /fabric|velvet|boucl|linen|leather|chenille|colou?r|kapr|material|texture|swatch/)) {
    const pick = (tier: string) => FABRICS.filter((f) => f.tier === tier).map((f) => f.name).join(", ");
    return `We upholster in four families: **velvet, bouclé, linen-look and chenille**, plus premium **leatherette**.\n\n- **Classic** (base price): ${pick("Classic")}\n- **Premium** (+12%): ${pick("Premium")}\n- **Signature** (+22%): ${pick("Signature")}\n\nThe showroom has many more colours to see in person. Velvet suits a formal drawing room, and linen-look or chenille is easiest for busy family lounges.`;
  }

  if (has(t, /custom|size|measure|dimension|bespoke|design|tailor|own|personal|fit/)) {
    return `Everything we make is **made to measure**. You can choose:\n\n- Width, depth and seat height\n- Arm style, chaise side and cushion firmness\n- Piping, channels or button tufting\n- Legs: ${LEGS.map((l) => `${l.label.toLowerCase()}${l.add ? ` (+${formatPKR(l.add)})` : ""}`).join(", ")}\n\nTry the **Design your sofa** tool on this page for an instant estimate, then send the build to us on WhatsApp.`;
  }

  if (priceAsked || has(t, /catalog|range|what do you (sell|make)|options|collection/)) {
    const list = CATEGORIES.slice(0, 8)
      .map((c) => `- ${c.name}: **from ${formatPKR(c.from)}**`)
      .join("\n");
    return `Here's a quick guide to our starting prices (standard sizes):\n\n${list}\n\nFinal prices depend on size, fabric and finish. Tell me the room and seating you need, and I'll suggest the best fit.`;
  }

  return `I'd love to help. I can share **starting prices**, explain **fabrics and custom sizes**, or give you **directions** to our Johar Town showroom (open daily till 11 PM).\n\nFor anything specific to your home, the team can answer on [WhatsApp](${WA}) or at **${BUSINESS.phoneDisplay}**.`;
}
