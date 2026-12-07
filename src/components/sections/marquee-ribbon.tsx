import { SofaMark } from "@/components/brand/logo";

const ITEMS = [
  "Handcrafted to order",
  "Beds · Sofas · Dining",
  "Custom sizes & finishes",
  "Factory-direct prices",
  "5.0 ★ on Google",
  "Open daily till 11 PM",
  "Johar Town, Lahore",
];

/** Gold-on-emerald ribbon between the hero and the gallery wall. */
export function MarqueeRibbon() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="relative overflow-hidden border-y border-gold-500/20 bg-forest-900 py-5" aria-label="Highlights">
      <ul className="sr-only">
        {ITEMS.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <div aria-hidden className="flex w-max animate-marquee items-center hover:[animation-play-state:paused]" style={{ ["--marquee-duration" as string]: "48s" }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((item, i) => (
              <span key={`${k}-${i}`} className="flex items-center">
                <span className={`px-7 font-display text-2xl whitespace-nowrap sm:text-3xl ${i % 2 ? "text-bone-100/90 italic" : "gold-foil"}`}>
                  {item}
                </span>
                <SofaMark className="h-3.5 w-auto text-gold-500/70" strokeWidth={36} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-forest-900 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-forest-900 to-transparent" />
    </div>
  );
}
