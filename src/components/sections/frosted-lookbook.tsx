"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight, FolderOpen, FolderClosed } from "lucide-react";
import { COLLECTIONS, PHOTOS, PRODUCTS, formatPKRExact, whatsappLink, type Collection, type Product } from "@/lib/business";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui/reveal";
import { WhatsAppIcon } from "@/components/ui/icons";
import { openConcierge, usePrefersReducedMotion } from "@/lib/store";

const EASE = [0.22, 1, 0.36, 1] as const;

// Where each print lands when the folder fans open (percent of folder size).
const FAN = [
  { x: -58, y: -8, r: -13 },
  { x: 2, y: -20, r: 2 },
  { x: 60, y: -6, r: 12 },
];
const STACK = [
  { x: -3, y: 4, r: -2.5 },
  { x: 2, y: 1, r: 1.5 },
  { x: 0, y: 6, r: 3.5 },
];

/**
 * THE LOOKBOOK — a frosted-plastic folder per room of the house (living,
 * bedroom, dining, lounge corner). The folder leans toward
 * the pointer while a sheen crosses it; opening it unclips the binder clip,
 * swings the cover on its spine and fans the prints out across the table.
 */
export function FrostedLookbook() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const c = COLLECTIONS[active];
  const pieces = c.pieces.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => !!p);

  const pick = (i: number) => {
    if (i === active) return;
    setOpen(false);
    setActive(i);
  };

  return (
    <section id="lookbook" aria-labelledby="lookbook-title" className="grain relative overflow-clip bg-bone-100 py-24 text-forest-950 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 75% 45%, rgb(255 255 255 / 0.9), transparent 70%), radial-gradient(50% 40% at 0% 100%, rgb(218 205 178 / 0.7), transparent 70%)",
        }}
      />
      <div className="relative mx-auto grid max-w-[1440px] gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
        <div className="lg:col-span-5">
          <Eyebrow className="text-gold-700">The Lookbook</Eyebrow>
          <SplitHeading
            id="lookbook-title"
            text="Four rooms. One studio."
            italicWords={["One", "studio."]}
            accentClass="italic text-gold-700"
            className="mt-5 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[1] tracking-[-0.02em]"
          />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md leading-relaxed text-forest-900/75">
              Living room, bedroom, dining room and the corner chair: each folder holds a complete room we furnish end to end. Open one to fan
              out the setups and the materials behind them.
            </p>
          </Reveal>

          <div role="tablist" aria-label="Rooms" className="mt-10 divide-y divide-forest-950/10 border-y border-forest-950/10">
            {COLLECTIONS.map((col, i) => {
              const on = i === active;
              return (
                <button
                  key={col.id}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  aria-controls="lookbook-stage"
                  onClick={() => pick(i)}
                  className="group flex w-full items-center justify-between gap-4 py-4 text-left"
                >
                  <span className="flex items-center gap-4">
                    <span className={`font-display text-sm tabular-nums transition-colors ${on ? "text-gold-700" : "text-forest-900/40"}`}>
                      0{i + 1}
                    </span>
                    <span>
                      <span className={`block font-display text-2xl transition-colors sm:text-[28px] ${on ? "text-forest-950" : "text-forest-900/55 group-hover:text-forest-950"}`}>
                        {col.name}
                      </span>
                      <span className="mt-0.5 block text-xs tracking-wide text-forest-900/55">{col.mood}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {col.swatches.slice(0, 3).map((s) => (
                      <span key={s} className="size-3.5 rounded-full ring-1 ring-forest-950/10" style={{ background: s }} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="mt-8"
            >
              <p className="max-w-md leading-relaxed text-forest-900/80">{c.description}</p>
              <p className="mt-6 text-[10px] font-bold tracking-[0.24em] text-forest-900/55 uppercase">In this room</p>
              <ul role="list" className="mt-2 max-w-md divide-y divide-forest-950/10 border-y border-forest-950/10 text-sm">
                {pieces.map((p) => (
                  <li key={p.id} className="flex items-baseline justify-between gap-4 py-2.5">
                    <span className="text-forest-900/80">{p.name}</span>
                    <span className="shrink-0 font-semibold text-forest-950 tabular-nums">{formatPKRExact(p.price)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-forest-900/60">
                Pieces from <span className="font-display text-xl text-forest-950">{formatPKRExact(c.from)}</span>
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappLink(`Hi Sofa Soirée! Please share your ${c.name} lookbook and the pieces in it.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-forest-950 px-5 text-sm font-semibold text-bone-50 transition hover:bg-forest-800"
                >
                  <WhatsAppIcon className="size-4" /> Request this lookbook
                </a>
                <button
                  type="button"
                  onClick={() => openConcierge(c.ask, true)}
                  className="inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-forest-950/20 transition hover:bg-forest-950/5"
                >
                  Ask the concierge <ArrowUpRight className="size-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* on tall desktop screens the folder stays in view while the room details scroll past,
            centred in the space above the bottom tab bar */}
        <div className="lg:col-span-7 lg:self-start lg:[@media(min-height:780px)]:sticky lg:[@media(min-height:780px)]:top-[calc(50vh-360px)]">
          <div id="lookbook-stage" role="tabpanel" aria-label={`${c.name} lookbook`} className="relative">
            <AnimatePresence mode="popLayout" initial={false}>
              <Folder key={c.id} collection={c} open={open} onToggle={() => setOpen((o) => !o)} />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Folder({ collection: c, open, onToggle }: { collection: Collection; open: boolean; onToggle: () => void }) {
  const reduce = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [fanned, setFanned] = useState(false); // fan-out finished → hover/focus respond instantly
  const rx = useSpring(0, { stiffness: 140, damping: 18 });
  const ry = useSpring(0, { stiffness: 140, damping: 18 });
  const sx = useMotionValue(30);
  const sheen = useMotionTemplate`linear-gradient(115deg, transparent ${sx}%, rgb(255 255 255 / 0.55) calc(${sx}% + 8%), transparent calc(${sx}% + 22%))`;

  const onMove = (e: React.PointerEvent) => {
    // no tilt while open: prints stay flat to the screen and render pin-sharp
    if (reduce || open || e.pointerType !== "mouse") return;
    const r = stageRef.current!.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 12);
    rx.set(-py * 9);
    sx.set(10 + (px + 0.5) * 60);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const dur = reduce ? 0 : 1;

  return (
    <motion.div
      ref={stageRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      initial={{ opacity: 0, x: 80, rotate: 4 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      exit={{ opacity: 0, x: -80, rotate: -5, transition: { duration: 0.45, ease: EASE } }}
      transition={{ duration: 0.7 * dur, ease: EASE }}
      className="relative mx-auto flex h-[540px] w-full items-center justify-center [perspective:1600px] sm:h-[640px]"
    >
      {/* table shadow */}
      <div aria-hidden className="absolute bottom-[6%] left-1/2 h-10 w-[60%] -translate-x-1/2 rounded-[50%] bg-forest-950/20 blur-2xl" />

      <motion.div
        className="relative aspect-[5/6.4] w-[min(64vw,380px)] [transform-style:preserve-3d] sm:w-[400px]"
        style={{ rotateX: rx, rotateY: ry }}
        animate={{ y: open ? 40 : 0 }}
        transition={{ duration: 0.8 * dur, ease: EASE }}
      >
        {/* back panel */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-[18px] shadow-[0_40px_60px_-30px_rgb(11_23_20/0.55)]"
          style={{ background: `linear-gradient(160deg, rgb(255 255 255 / 0.65), rgb(255 255 255 / 0.25)), ${c.tint}` }}
        />

        {/* prints */}
        {c.prints.map((key, i) => {
          const p = PHOTOS[key];
          const pos = open ? FAN[i] : STACK[i];
          const focused = focus === i;
          const lifted = open && fanned && !focused && hover === i && focus === null;
          return (
            <motion.button
              key={key}
              type="button"
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              aria-label={open ? `${p.alt} — ${focused ? "return to fan" : "bring to front"}` : undefined}
              onClick={() => open && setFocus(focused ? null : i)}
              className={`absolute top-[12%] left-[17%] aspect-[4/5] w-[66%] rounded-[6px] bg-bone-50 p-2 shadow-[0_18px_30px_-14px_rgb(11_23_20/0.6)] [backface-visibility:hidden] ${
                open ? (focused ? "cursor-zoom-out" : "cursor-zoom-in") : ""
              }`}
              initial={false}
              onPointerEnter={() => open && fanned && setHover(i)}
              onPointerLeave={() => setHover((h) => (h === i ? null : h))}
              onAnimationComplete={() => {
                if (i === c.prints.length - 1) setFanned(open);
              }}
              animate={{
                x: `${focused ? 0 : pos.x}%`,
                y: `${focused ? -8 : lifted ? pos.y - 4 : pos.y}%`,
                rotate: focused ? 0 : lifted ? pos.r * 0.5 : pos.r,
                scale: focused ? 1.32 : lifted ? 0.99 : open ? 0.92 : 0.96,
                zIndex: focused ? 20 : lifted ? 19 : 10 + i,
              }}
              transition={
                lifted || (open && fanned)
                  ? { duration: 0.45 * dur, ease: EASE }
                  : { duration: 0.9 * dur, ease: EASE, delay: open && !focused ? 0.55 * dur + i * 0.08 : 0 }
              }
            >
              <span className="relative block h-full w-full overflow-hidden rounded-[3px]">
                {/* sized for the 1.32× focus zoom so the enlarged print stays crisp */}
                <Image src={p.src} alt="" fill sizes="(min-width: 640px) 380px, 60vw" quality={80} className="object-cover" draggable={false} />
              </span>
            </motion.button>
          );
        })}

        {/* swatch card */}
        <motion.div
          aria-hidden
          className="absolute right-[6%] bottom-[8%] z-[15] w-[44%] rounded-[6px] bg-bone-50 p-3 shadow-[0_14px_24px_-12px_rgb(11_23_20/0.55)]"
          initial={false}
          animate={open ? { x: "48%", y: "34%", rotate: -7, opacity: 1 } : { x: "0%", y: "0%", rotate: 0, opacity: 0 }}
          transition={{ duration: 0.8 * dur, ease: EASE, delay: open ? 0.85 * dur : 0 }}
        >
          <p className="text-[9px] font-bold tracking-[0.22em] text-forest-900/60 uppercase">Material story</p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {c.swatches.map((s) => (
              <span key={s} className="tex-velvet aspect-square rounded-[3px]" style={{ backgroundColor: s }} />
            ))}
          </div>
          <p className="mt-2 font-display text-sm leading-tight">{c.name}</p>
        </motion.div>

        {/* cover */}
        <motion.div
          aria-hidden
          className="absolute inset-0 z-30 origin-left rounded-[18px] [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateY: open ? -158 : 0 }}
          transition={{ duration: 1.05 * dur, ease: [0.65, 0, 0.35, 1], delay: open ? 0.25 * dur : 0.1 * dur }}
          style={{ pointerEvents: open ? "none" : "auto" }}
        >
          {/* outside */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[18px] border border-white/60 [backface-visibility:hidden]"
            style={{
              // a light haze, not a blur: the prints read clearly through the plastic
              background: "linear-gradient(160deg, rgb(255 255 255 / 0.24), rgb(255 255 255 / 0.04) 55%, rgb(255 255 255 / 0.12))",
              boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.9), inset 0 0 0 1px rgb(255 255 255 / 0.25), inset 0 -30px 60px -40px rgb(0 0 0 / 0.2)",
            }}
          >
            <div className="absolute inset-0 opacity-40" style={{ background: c.tint }} />
            <motion.div className="absolute inset-0 opacity-70" style={{ background: sheen }} />
            {/* ribbed edge */}
            <div className="absolute inset-y-0 left-0 w-3 bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.4)_0_1px,transparent_1px_4px)] opacity-70" />
            {/* label */}
            <div className="absolute right-[10%] bottom-[10%] left-[10%] rounded-[6px] bg-bone-50/95 p-4 shadow-[0_8px_16px_-10px_rgb(0_0_0/0.5)] sm:p-5">
              <p className="text-[9px] font-bold tracking-[0.3em] uppercase" style={{ color: c.ink }}>
                Sofa Soirée · Lookbook
              </p>
              <p className="mt-1 font-display text-2xl leading-none sm:text-3xl" style={{ color: c.ink }}>
                {c.name}
              </p>
              <p className="mt-2 text-[11px] text-forest-900/65">{c.mood}</p>
            </div>
          </div>
          {/* inside of the cover */}
          <div
            className="absolute inset-0 rounded-[18px] [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={{ background: `linear-gradient(200deg, rgb(255 255 255 / 0.55), rgb(255 255 255 / 0.2)), ${c.tint}` }}
          />
        </motion.div>

        {/* binder clip */}
        <motion.div
          aria-hidden
          className="absolute -top-[5%] left-1/2 z-40 w-[34%]"
          initial={false}
          animate={open ? { y: -90, rotate: -24, opacity: 0, x: "-30%" } : { y: 0, rotate: 0, opacity: 1, x: "-50%" }}
          transition={{ duration: 0.55 * dur, ease: EASE, delay: open ? 0 : 0.7 * dur }}
        >
          <BinderClip />
        </motion.div>
      </motion.div>

      {/* toggle */}
      <button
        type="button"
        onClick={() => {
          setFocus(null);
          rx.set(0);
          ry.set(0);
          onToggle();
        }}
        aria-expanded={open}
        className="absolute bottom-2 left-1/2 z-50 inline-flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-forest-950 px-5 text-sm font-semibold text-bone-50 shadow-lg transition hover:bg-forest-800"
      >
        {open ? <FolderClosed className="size-4" /> : <FolderOpen className="size-4 text-gold-400" />}
        {open ? "Close the folder" : `Open the ${c.name}`}
      </button>
    </motion.div>
  );
}

function BinderClip() {
  return (
    <svg viewBox="0 0 120 70" className="w-full drop-shadow-[0_6px_6px_rgb(0_0_0/0.3)]">
      <defs>
        <linearGradient id="clip-metal" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f6e9bd" />
          <stop offset="0.5" stopColor="#c9aa45" />
          <stop offset="1" stopColor="#6e5615" />
        </linearGradient>
      </defs>
      <path d="M38 34 C30 10, 30 4, 46 4 L52 4" fill="none" stroke="#9a7a26" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M82 34 C90 10, 90 4, 74 4 L68 4" fill="none" stroke="#9a7a26" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M14 30 h92 l-8 34 h-76z" fill="url(#clip-metal)" />
      <path d="M14 30 h92" stroke="#fff6d6" strokeWidth="1.5" />
      <rect x="20" y="40" width="80" height="3" rx="1.5" fill="rgb(0 0 0 / 0.18)" />
    </svg>
  );
}
