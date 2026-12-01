"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, MousePointerClick } from "lucide-react";
import { PHOTOS, PRODUCTS, formatPKR, type Product } from "@/lib/business";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui/reveal";
import { FrameDialog } from "./frame-dialog";
import { FINISHES } from "./finishes";

const DROPS = [96, 156, 118, 178, 104, 146];


type Body = { a: number; w: number; len: number };

/**
 * THE SIGNATURE WALL — six silhouettes hung salon-style from a brass picture
 * rail. Each frame is a pendulum on its own wire (longer wires swing slower),
 * the rail drags and flings, and a click lifts a frame off the wall to read
 * its gallery label.
 */
export function PictureRail() {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const swingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bodies = useRef<Body[]>(PRODUCTS.map((_, i) => ({ a: (i % 2 ? 1 : -1) * 0.07, w: 0, len: DROPS[i] + 200 })));
  const [lit, setLit] = useState<number | null>(null);
  const [open, setOpen] = useState<{ index: number; rect: DOMRect } | null>(null);
  const drag = useRef<{ x: number; left: number; moved: number; id: number } | null>(null);
  const suppressClick = useRef(false);

  // Physics loop for every frame (only while the wall is on screen).
  useEffect(() => {
    const section = sectionRef.current;
    const rail = railRef.current;
    if (!section || !rail) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      bodies.current.forEach((b) => (b.a = 0));
    }
    let visible = false;
    let raf = 0;
    let last = performance.now();
    let lastLeft = rail.scrollLeft;
    const G = 3200;
    const C = 1.15;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      // the rail's own motion swings every frame (inertia)
      const dl = rail.scrollLeft - lastLeft;
      lastLeft = rail.scrollLeft;
      bodies.current.forEach((b, i) => {
        if (!reduce) {
          b.w += Math.max(-0.25, Math.min(0.25, dl * 0.0016));
          const sub = 3;
          for (let k = 0; k < sub; k++) {
            const h = dt / sub;
            b.w += (-(G / b.len) * Math.sin(b.a) - C * b.w) * h;
            b.a += b.w * h;
          }
        }
        const el = swingRefs.current[i];
        if (el) el.style.transform = `rotate(${b.a.toFixed(4)}rad)`;
      });
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible) last = performance.now();
    });
    io.observe(section);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const nudge = (i: number, v: number) => {
    const b = bodies.current[i];
    if (b) b.w += v;
  };

  // pointer-velocity brush on each frame
  const lastPt = useRef<{ x: number; t: number } | null>(null);
  const onFrameMove = (i: number, e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${(px * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
    const now = e.timeStamp;
    const prev = lastPt.current;
    lastPt.current = { x: e.clientX, t: now };
    if (prev && now - prev.t < 60) {
      const v = (e.clientX - prev.x) / Math.max(1, now - prev.t); // px/ms
      nudge(i, Math.max(-0.05, Math.min(0.05, v * 0.02)));
    }
  };
  const onFrameLeave = (el: HTMLElement) => {
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
    setLit(null);
    lastPt.current = null;
  };

  // drag-to-scroll the rail (mouse)
  const onRailDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const rail = railRef.current!;
    drag.current = { x: e.clientX, left: rail.scrollLeft, moved: 0, id: e.pointerId };
  };
  const onRailMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    d.moved = Math.max(d.moved, Math.abs(dx));
    if (d.moved > 6) {
      railRef.current!.scrollLeft = d.left - dx;
      if (!railRef.current!.hasPointerCapture(e.pointerId)) railRef.current!.setPointerCapture(e.pointerId);
    }
  };
  const onRailUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    suppressClick.current = d.moved > 6;
    drag.current = null;
  };

  const page = (dir: number) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: dir * Math.min(rail.clientWidth * 0.7, 520), behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      id="collections"
      aria-labelledby="wall-title"
      className="grain relative overflow-hidden bg-forest-850 pt-24 pb-28 sm:pt-32 sm:pb-36"
    >
      {/* wall panelling + gallery light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 50% at 50% 0%, rgb(223 199 99 / 0.10), transparent 70%), repeating-linear-gradient(90deg, rgb(255 255 255 / 0.028) 0 1px, transparent 1px 180px), linear-gradient(to bottom, transparent 70%, rgb(0 0 0 / 0.25))",
        }}
      />
      {/* dimmer when a picture light is on */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 z-[1] bg-forest-950 transition-opacity duration-700 ${lit !== null ? "opacity-55" : "opacity-0"}`}
      />

      <div className="relative z-[2] mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow className="text-gold-400">The Signature Wall</Eyebrow>
            <SplitHeading
              id="wall-title"
              text="Six silhouettes, hung like art."
              italicWords={["art."]}
              className="mt-5 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[1] tracking-[-0.02em] text-bone-50"
            />
          </div>
          <Reveal className="max-w-md text-bone-200/80" delay={0.15}>
            <p className="leading-relaxed">
              Every piece is built to order in our Lahore workshop — your size, your fabric, your legs. Hover a frame to switch on
              its picture light; open it to read the label.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => page(-1)}
                aria-label="Scroll the wall left"
                className="grid size-12 place-items-center rounded-full border border-bone-100/20 text-bone-100 transition hover:border-gold-500 hover:text-gold-400"
              >
                <ArrowLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => page(1)}
                aria-label="Scroll the wall right"
                className="grid size-12 place-items-center rounded-full border border-bone-100/20 text-bone-100 transition hover:border-gold-500 hover:text-gold-400"
              >
                <ArrowRight className="size-5" />
              </button>
              <span className="ml-2 hidden items-center gap-2 text-xs tracking-[0.2em] text-bone-200/60 uppercase sm:flex">
                <MousePointerClick className="size-4" strokeWidth={1.5} /> Drag the rail
              </span>
            </div>
          </Reveal>
        </div>
      </div>

      {/* the rail */}
      <div
        ref={railRef}
        onPointerDown={onRailDown}
        onPointerMove={onRailMove}
        onPointerUp={onRailUp}
        onPointerCancel={onRailUp}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick.current = false;
          }
        }}
        className="no-scrollbar relative z-[2] mt-14 cursor-grab overflow-x-auto overscroll-x-contain active:cursor-grabbing"
      >
        <ul className="relative flex w-max items-start gap-12 px-[max(20px,6vw)] pt-6 pb-8 sm:gap-16" role="list">
          {/* brass picture rail */}
          <li aria-hidden className="pointer-events-none absolute top-0 right-0 left-0">
            <div
              className="h-2.5 shadow-[0_6px_10px_-2px_rgb(0_0_0/0.5)]"
              style={{ background: "linear-gradient(180deg,#f6e9bd,#c9aa45 45%,#6e5615)" }}
            />
          </li>
          {PRODUCTS.map((p, i) => (
            <li key={p.id} className="relative shrink-0" style={{ paddingTop: DROPS[i] }}>
              <div
                ref={(el) => {
                  swingRefs.current[i] = el;
                }}
                className="relative will-change-transform"
                style={{ transformOrigin: `50% ${-DROPS[i]}px` }}
              >
                {/* wires + hook */}
                <svg
                  aria-hidden
                  className="pointer-events-none absolute left-0 w-full overflow-visible"
                  style={{ top: -DROPS[i], height: DROPS[i] }}
                  viewBox={`0 0 100 ${DROPS[i]}`}
                  preserveAspectRatio="none"
                >
                  <line x1="50" y1="0" x2="16" y2={DROPS[i]} stroke="#b9a98a" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
                  <line x1="50" y1="0" x2="84" y2={DROPS[i]} stroke="#b9a98a" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
                </svg>
                <span aria-hidden className="absolute left-1/2 size-3 -translate-x-1/2 rounded-full border-2 border-gold-500 bg-forest-900" style={{ top: -DROPS[i] - 6 }} />

                <HungFrame
                  product={p}
                  lit={lit === i}
                  dimmed={lit !== null && lit !== i}
                  buttonRef={(el) => {
                    btnRefs.current[i] = el;
                  }}
                  onEnter={() => {
                    setLit(i);
                    nudge(i, (i % 2 ? 1 : -1) * 0.12);
                  }}
                  onMove={(e) => onFrameMove(i, e)}
                  onLeave={onFrameLeave}
                  onOpen={(rect) => setOpen({ index: i, rect })}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {open ? (
          <FrameDialog
            key={PRODUCTS[open.index].id}
            product={PRODUCTS[open.index]}
            origin={open.rect}
            onClose={() => {
              const i = open.index;
              setOpen(null);
              requestAnimationFrame(() => btnRefs.current[i]?.focus());
            }}
          />
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function HungFrame({
  product,
  lit,
  dimmed,
  buttonRef,
  onEnter,
  onMove,
  onLeave,
  onOpen,
}: {
  product: Product;
  lit: boolean;
  dimmed: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onEnter: () => void;
  onMove: (e: React.PointerEvent<HTMLElement>) => void;
  onLeave: (el: HTMLElement) => void;
  onOpen: (rect: DOMRect) => void;
}) {
  const photo = PHOTOS[product.photo];
  return (
    <div className={`relative z-[3] transition-[filter,opacity] duration-700 ${dimmed ? "opacity-70 brightness-75" : ""}`}>
      {/* picture light */}
      <div aria-hidden className="pointer-events-none absolute -top-5 left-1/2 z-[2] w-[46%] -translate-x-1/2">
        <div className="mx-auto h-1.5 w-full rounded-full" style={{ background: "linear-gradient(180deg,#f6e9bd,#9a7a26)" }} />
        <div className="mx-auto h-4 w-1 bg-gold-700" />
        <div
          className={`absolute top-1 left-1/2 h-[280px] w-[170%] -translate-x-1/2 transition-opacity duration-500 ${lit ? "opacity-100" : "opacity-0"}`}
          style={{
            clipPath: "polygon(30% 0,70% 0,100% 100%,0 100%)",
            background: "linear-gradient(to bottom, rgb(255 232 170 / 0.45), rgb(255 220 150 / 0.08) 70%, transparent)",
            mixBlendMode: "screen",
          }}
        />
      </div>

      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-label={`${product.name} — ${product.category}, from ${formatPKR(product.from)}. Open details`}
        onPointerEnter={onEnter}
        onFocus={onEnter}
        onBlur={(e) => onLeave(e.currentTarget)}
        onPointerMove={onMove}
        onPointerLeave={(e) => onLeave(e.currentTarget)}
        onClick={(e) => onOpen(e.currentTarget.getBoundingClientRect())}
        className="group block [perspective:900px] focus-visible:outline-offset-8"
      >
        <span
          className="block rounded-[3px] p-[11px] shadow-[0_30px_50px_-20px_rgb(0_0_0/0.75),0_8px_14px_-6px_rgb(0_0_0/0.5)] transition-transform duration-500 ease-[var(--ease-luxe)] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] sm:p-[13px]"
          style={{ background: FINISHES[product.finish] }}
        >
          <span className="block bg-bone-50 p-3 shadow-[inset_0_2px_6px_rgb(0_0_0/0.25)] sm:p-4">
            <span
              className="relative block h-[230px] overflow-hidden shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] sm:h-[300px] lg:h-[330px]"
              style={{ aspectRatio: product.aspect }}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 440px, 320px"
                className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-luxe)] group-hover:scale-[1.04]"
                draggable={false}
              />
              <span
                aria-hidden
                className={`absolute inset-0 transition-opacity duration-500 ${lit ? "opacity-0" : "opacity-100"}`}
                style={{ background: "linear-gradient(to bottom, rgb(0 0 0 / 0.18), transparent 40%)" }}
              />
            </span>
          </span>
        </span>
      </button>

      {/* brass plaque */}
      <div className="mt-6 flex justify-center">
        <div className="rounded-[2px] px-4 py-2 text-center shadow-[0_6px_12px_-6px_rgb(0_0_0/0.6)]" style={{ background: "linear-gradient(180deg,#efdb98,#c9aa45)" }}>
          <p className="font-display text-[15px] leading-tight text-forest-950">{product.name}</p>
          <p className="mt-0.5 text-[10px] font-bold tracking-[0.18em] text-forest-900/75 uppercase">
            {product.category} · from {formatPKR(product.from)}
          </p>
        </div>
      </div>
    </div>
  );
}
