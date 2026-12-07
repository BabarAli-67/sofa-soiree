"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import {
  PHOTOS,
  PRODUCTS,
  SHOWCASE_CATEGORIES,
  formatPKRExact,
  productLabel,
  whatsappLink,
  type Product,
  type ShowcaseCategoryId,
} from "@/lib/business";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui/reveal";
import { WhatsAppIcon } from "@/components/ui/icons";
import { atelierStore, openConcierge, usePrefersReducedMotion } from "@/lib/store";
import { scrollToId } from "@/lib/scroll";

type TabId = "all" | ShowcaseCategoryId;

const TABS: { id: TabId; name: string; count: number }[] = [
  { id: "all", name: "All", count: PRODUCTS.length },
  ...SHOWCASE_CATEGORIES.map((c) => ({ id: c.id, name: c.name, count: PRODUCTS.filter((p) => p.category === c.id).length })),
];

// "All" deals the rooms out in turn (bed, sofa set, L-shape, dining set, chair…) so the first row shows the whole range.
const ALL_PRODUCTS = (() => {
  const byTab = SHOWCASE_CATEGORIES.map((c) => PRODUCTS.filter((p) => p.category === c.id));
  const rounds = Math.max(...byTab.map((list) => list.length));
  return Array.from({ length: rounds }, (_, i) => byTab.map((list) => list[i])).flat().filter((p): p is Product => !!p);
})();

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * SHOP BY CATEGORY — the showroom catalogue as a filterable product grid.
 * Prices come straight from business.ts, the same list the AI concierge
 * quotes from, so the card and the chat always agree.
 */
export function ShowroomCatalog() {
  const uid = useId();
  const [tab, setTab] = useState<TabId>("all");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const items = tab === "all" ? ALL_PRODUCTS : PRODUCTS.filter((p) => p.category === tab);

  const select = (i: number, focus: boolean) => {
    setTab(TABS[i].id);
    const el = tabRefs.current[i];
    if (!el) return;
    if (focus) el.focus({ preventScroll: true });
    // On phones the tab row scrolls sideways: centre the chosen tab in it.
    // (Only the row moves; scrollIntoView would also scroll the page.)
    const row = scrollerRef.current;
    if (row && row.scrollWidth > row.clientWidth) {
      const r = el.getBoundingClientRect();
      const rr = row.getBoundingClientRect();
      row.scrollBy({ left: r.left + r.width / 2 - (rr.left + rr.width / 2), behavior: reduce ? "auto" : "smooth" });
    }
  };

  // Links elsewhere on the page (the footer's category list) can open a tab: <a href="#collections" data-showroom-tab="beds">.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const id = (e.target as Element | null)?.closest?.("a[data-showroom-tab]")?.getAttribute("data-showroom-tab");
      if (id && TABS.some((t) => t.id === id)) setTab(id as TabId);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = TABS.length - 1;
    const next =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next, true);
  };

  return (
    <section id="collections" aria-labelledby="showroom-title" className="grain relative overflow-hidden bg-forest-850 pt-24 pb-24 sm:pt-32 sm:pb-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(65% 45% at 50% 0%, rgb(223 199 99 / 0.09), transparent 70%)" }}
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow className="text-gold-400">Shop by category</Eyebrow>
            <SplitHeading
              id="showroom-title"
              text="The showroom, priced to the rupee."
              italicWords={["rupee."]}
              className="mt-5 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[1] tracking-[-0.02em] text-bone-50"
            />
          </div>
          <Reveal className="max-w-md text-bone-200/80" delay={0.15}>
            <p className="leading-relaxed">
              Beds, sofa sets, L-shapes, dining sets, lounge chairs and center tables: furniture for every room, each piece with its listed price.
              Tap <span className="text-bone-50">Inquire</span> and the concierge answers in seconds, any hour.
            </p>
          </Reveal>
        </div>

        {/* category tabs */}
        <div ref={scrollerRef} className="no-scrollbar -mx-5 mt-10 overflow-x-auto px-5 py-1 sm:mx-0 sm:mt-12 sm:px-0">
          <div
            role="tablist"
            aria-label="Product categories"
            className="inline-flex min-w-max gap-1 rounded-full border border-bone-100/12 bg-forest-950/45 p-1.5"
          >
            {TABS.map((t, i) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${t.id}`}
                  aria-selected={active}
                  aria-controls={`${uid}-panel`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => select(i, false)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`relative inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-300 sm:px-5 ${
                    active ? "text-forest-950" : "text-bone-200 hover:text-bone-50"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId={`${uid}-pill`}
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-gold-500 shadow-[0_6px_18px_-6px_rgb(223_199_99/0.55)]"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                    />
                  ) : null}
                  <span className="relative">{t.name}</span>
                  <span
                    className={`relative rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums transition-colors ${
                      active ? "bg-forest-950/12 text-forest-950" : "bg-bone-100/10 text-bone-300"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* product grid */}
        <Reveal y={20}>
          <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${tab}`} className="mt-8 sm:mt-10">
            <ul role="list" className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
              <AnimatePresence mode="popLayout" initial={false}>
                {items.map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout={!reduce}
                    initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: EASE, delay: reduce ? 0 : Math.min(i, 7) * 0.035 }}
                  >
                    <ProductCard product={p} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </Reveal>

        <div className="mt-10 flex flex-col items-start gap-4 border-t border-bone-100/10 pt-6 text-sm text-bone-200/70 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl">Listed prices in PKR for the standard piece. Custom sizes, fabrics and finishes are quoted by our team.</p>
          <button
            type="button"
            onClick={() => openConcierge()}
            className="group inline-flex h-11 items-center gap-2 rounded-full px-1 font-semibold text-gold-400 transition hover:text-gold-300"
          >
            Can&apos;t see your piece? Ask the concierge
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product: p }: { product: Product }) {
  const photo = PHOTOS[p.photo];
  const price = formatPKRExact(p.price);
  const label = productLabel(p);
  const hardFinish = p.category === "dining-sets" || /table/i.test(p.tag ?? "");

  const inquire = () =>
    openConcierge(`Tell me about the ${p.name} (${price}): sizes, ${hardFinish ? "finishes" : "fabric options"} and delivery time.`, true);

  const customize = () => {
    if (!p.preset) return;
    atelierStore.set({ shape: p.preset.shape, fabric: p.preset.fabric, nonce: Date.now() });
    scrollToId("design");
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[18px] bg-bone-50 text-forest-950 shadow-[0_24px_40px_-26px_rgb(0_0_0/0.75)] ring-1 ring-black/5 transition-shadow duration-500 hover:shadow-[0_32px_60px_-26px_rgb(0_0_0/0.85)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-bone-200">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1440px) 330px, (min-width: 1024px) 23vw, 48vw"
          quality={70}
          style={p.focus ? { objectPosition: p.focus } : undefined}
          className="object-cover transition-transform duration-[900ms] ease-[var(--ease-luxe)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute top-2.5 left-2.5 rounded-full bg-forest-950/75 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-gold-300 uppercase backdrop-blur-sm sm:top-3 sm:left-3">
          {label}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="font-display text-[1.05rem] leading-snug text-balance sm:text-xl">{p.name}</h3>
        <p className="mt-1 text-xs leading-relaxed text-forest-900/60 sm:text-sm">{p.details}</p>
        <p className="mt-auto pt-3 text-base font-semibold tracking-tight tabular-nums sm:text-lg">
          <span className="sr-only">Price: </span>
          {price}
        </p>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={inquire}
            aria-label={`Inquire about the ${p.name} with the concierge`}
            className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-forest-950 px-3 text-[13px] font-semibold text-bone-50 transition hover:bg-forest-800"
          >
            <MessageCircle className="hidden size-4 shrink-0 sm:block" aria-hidden />
            Inquire
          </button>
          {p.preset ? (
            <button
              type="button"
              onClick={customize}
              aria-label={`Customize the ${p.name} in the sofa designer`}
              title="Customize"
              className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gold-500 px-3 text-[13px] font-semibold text-forest-950 transition hover:bg-gold-400 sm:px-4 lg:px-3 xl:px-4"
            >
              <Sparkles className="size-4 shrink-0" aria-hidden />
              <span className="hidden sm:inline lg:hidden xl:inline">Customize</span>
            </button>
          ) : (
            <a
              href={whatsappLink(`Hi Sofa Soirée! I'm interested in the ${p.name} (${price}) from your website. Could you share sizes, colours and availability?`)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ask about the ${p.name} on WhatsApp`}
              title="WhatsApp"
              className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-forest-950 ring-1 ring-forest-950/20 transition hover:bg-forest-950/5 sm:px-4 lg:px-3 xl:px-4"
            >
              <WhatsAppIcon className="size-4 shrink-0" />
              <span className="hidden sm:inline lg:hidden xl:inline">WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
