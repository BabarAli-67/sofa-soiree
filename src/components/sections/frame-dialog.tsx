"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { MessageCircle, Sparkles, X } from "lucide-react";
import { PHOTOS, PRODUCTS, formatPKR, whatsappLink, type Product } from "@/lib/business";
import { WhatsAppIcon } from "@/components/ui/icons";
import { atelierStore, openConcierge } from "@/lib/store";
import { getLenis, scrollToId } from "@/lib/scroll";
import { FINISHES } from "./finishes";

const SHAPE_FOR: Record<string, string> = {
  "soiree-sectional": "sectional",
  "emerald-three": "three",
  "crescent-curve": "curved",
  "heritage-chesterfield": "three",
  "cloud-armchair": "loveseat",
  "daybreak-daybed": "loveseat",
};
const FABRIC_FOR: Record<string, string> = {
  "soiree-sectional": "oat-boucle",
  "emerald-three": "emerald-velvet",
  "crescent-curve": "ivory-boucle",
  "heritage-chesterfield": "cognac-leather",
  "cloud-armchair": "stone-linen",
  "daybreak-daybed": "sand-linen",
};

/** A frame lifts off the wall, flies to centre and turns over to show its gallery label. */
export function FrameDialog({ product, origin, onClose }: { product: Product; origin: DOMRect; onClose: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [vp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const photo = PHOTOS[product.photo];
  const index = PRODUCTS.findIndex((p) => p.id === product.id) + 1;

  const cardW = Math.min(vp.w * 0.92, 920);
  const cardH = Math.min(vp.h * 0.84, vp.w < 640 ? 720 : 560);
  const from = {
    x: origin.left + origin.width / 2 - vp.w / 2,
    y: origin.top + origin.height / 2 - vp.h / 2,
    scale: Math.max(0.25, origin.width / cardW),
  };

  // scroll lock + focus trap + escape
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 650);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && cardRef.current) {
        const f = cardRef.current.querySelectorAll<HTMLElement>("a,button");
        const list = Array.from(f).filter((el) => !el.closest("[inert]"));
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
      lenis?.start();
    };
  }, [onClose]);

  const enquiry = `Hi Sofa Soirée! I'm interested in the ${product.name} (${product.category}, from ${formatPKR(product.from)}). Could you share sizes, fabric options and the final price?`;

  return (
    <div className="fixed inset-0 z-[120] grid place-items-center" role="dialog" aria-modal="true" aria-labelledby={`label-${product.id}`}>
      <motion.button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-forest-950/80 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.25 } }}
      />

      <div className="relative" style={{ width: cardW, height: cardH, perspective: 1800 }}>
        <motion.div
          ref={cardRef}
          className="relative h-full w-full [transform-style:preserve-3d]"
          initial={{ x: from.x, y: from.y, scale: from.scale, rotateY: 0, rotateZ: 0 }}
          animate={{ x: 0, y: 0, scale: 1, rotateY: 180, rotateZ: 0, transition: { duration: 1.05, ease: [0.65, 0, 0.35, 1] } }}
          exit={{ x: from.x, y: from.y, scale: from.scale, rotateY: 0, transition: { duration: 0.8, ease: [0.65, 0, 0.35, 1] } }}
        >
          {/* FRONT — the framed print */}
          <div className="absolute inset-0 [backface-visibility:hidden]" aria-hidden>
            <div className="h-full rounded-[4px] p-[14px] shadow-2xl" style={{ background: FINISHES[product.finish] }}>
              <div className="h-full bg-bone-50 p-4">
                <div className="relative h-full overflow-hidden">
                  <Image src={photo.src} alt="" fill sizes="920px" className="object-cover" />
                </div>
              </div>
            </div>
          </div>

          {/* BACK — the gallery label on kraft board */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[4px] [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={{
              background:
                "radial-gradient(120% 80% at 20% 0%, rgb(255 255 255 / 0.25), transparent 60%), linear-gradient(135deg,#c9b48c,#b89f74 45%,#a88d62)",
            }}
          >
            <div className="grid h-full grid-rows-[auto_1fr] sm:grid-cols-[0.9fr_1.1fr] sm:grid-rows-1">
              <div className="relative h-44 sm:h-full">
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 420px, 92vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/60 to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-forest-950/10" />
                <span className="absolute top-4 left-4 rounded-full bg-forest-950/70 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-gold-300 uppercase backdrop-blur">
                  No. {String(index).padStart(2, "0")} / {String(PRODUCTS.length).padStart(2, "0")}
                </span>
              </div>

              <div className="relative flex min-h-0 flex-col overflow-y-auto p-6 text-forest-950 sm:p-9" data-lenis-prevent>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close label"
                  className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-forest-950/10 text-forest-950 transition hover:bg-forest-950 hover:text-gold-300"
                >
                  <X className="size-5" />
                </button>
                <p className="text-[10px] font-bold tracking-[0.3em] text-forest-900/60 uppercase">Sofa Soirée · {product.category}</p>
                <h3 id={`label-${product.id}`} className="mt-3 pr-10 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.02]">
                  {product.name}
                </h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-forest-950/80">{product.blurb}</p>

                <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 border-y border-forest-950/15 py-5 text-sm sm:grid-cols-2">
                  {[
                    ["Dimensions", product.dimensions],
                    ["Fabrics", product.fabrics],
                    ["Made in", "Our Lahore workshop"],
                    ["Lead time", product.leadTime],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[10px] font-bold tracking-[0.22em] text-forest-900/55 uppercase">{k}</dt>
                      <dd className="mt-0.5 font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex items-baseline gap-3">
                  <span className="text-xs font-semibold tracking-wider text-forest-900/60 uppercase">Starting from</span>
                  <span className="font-display text-3xl">{formatPKR(product.from)}</span>
                </div>
                <p className="mt-1 text-xs text-forest-900/60">Indicative price — final quote depends on size, fabric and finish.</p>

                <div className="mt-6 flex flex-wrap gap-2.5 pb-1">
                  <a
                    href={whatsappLink(enquiry)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-forest-950 px-5 text-sm font-semibold text-bone-50 transition hover:bg-forest-800"
                  >
                    <WhatsAppIcon className="size-4" /> Enquire on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      atelierStore.set({ shape: SHAPE_FOR[product.id], fabric: FABRIC_FOR[product.id], nonce: Date.now() });
                      window.setTimeout(() => scrollToId("design"), 450);
                    }}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-gold-500 px-5 text-sm font-semibold text-forest-950 transition hover:bg-gold-400"
                  >
                    <Sparkles className="size-4" /> Customise it
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openConcierge(`Tell me about the ${product.name} — sizes, fabric options and price.`, true);
                    }}
                    className="inline-flex h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold text-forest-950 ring-1 ring-forest-950/25 transition hover:bg-forest-950/5"
                  >
                    <MessageCircle className="size-4" /> Ask the concierge
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
