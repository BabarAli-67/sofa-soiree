"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowDown, ArrowRight, Hand } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { WhatsAppIcon, Stars } from "@/components/ui/icons";
import { BUSINESS, PHOTOS, REVIEWS_URL, whatsappLink } from "@/lib/business";
import { revealStore } from "@/lib/store";
import { heroReady } from "@/lib/hero-ready";
import { scrollToId } from "@/lib/scroll";
import { angleFrom, dropIn, pump, rightOfLine, step, type Pt, type Swing } from "./pendulum";

/**
 * PENDULUM LAMP HERO
 * A brass pendant lamp hangs from a ceiling far above the fold. Its cord is a
 * hard wipe between two faces of the same hero: "Sofa" (daylight, bone linen)
 * and "Soirée" (lamplight, emerald lacquer). Every swing re-lights the room.
 * Grab and fling the lamp, brush the cord, scroll, or focus it and use arrows.
 */

const START_ANGLE = -1.02;
const IDLE_AMP = 0.045;
const WA_MSG = "Hi Sofa Soirée! I'd like to discuss custom furniture for my home.";

type Geo = { p: Pt; L: number; lamp: number };

export function PendulumHero() {
  const rootRef = useRef<HTMLElement>(null);
  const nightRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const cordRef = useRef<SVGLineElement>(null);
  const cordHiRef = useRef<SVGLineElement>(null);
  const lampBoxRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLButtonElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const coneRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const live = useRef({
    s: { a1: START_ANGLE, w1: 0, a2: START_ANGLE, w2: 0 } as Swing,
    w: 0,
    h: 0,
    geo: null as Geo | null,
    drag: null as null | { id: number; to: number; hist: [number, number][]; moved: number; x0: number; y0: number },
    lastUser: -1e9,
    t0: -1,
    reduced: false,
    interacted: false,
    hover: null as null | [number, number, number],
    lastPoly: "",
  });

  // ---------------------------------------------------------------- geometry
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const st = live.current;
    const measure = () => {
      const r = root.getBoundingClientRect();
      st.w = r.width;
      st.h = r.height;
      const desktop = r.width >= 1024;
      let px = r.width * 0.8;
      let restY = Math.max(76, r.height * 0.1);
      const fr = frameRef.current?.getBoundingClientRect();
      if (desktop && fr) {
        px = fr.left - r.left + fr.width * 0.5;
        restY = fr.top - r.top + fr.height * 0.1;
      }
      const py = -Math.max(r.height * 0.95, 620);
      const lamp = desktop ? Math.max(78, Math.min(122, r.height * 0.12)) : 60;
      st.geo = { p: [px, py], L: restY - py, lamp };
      if (lampBoxRef.current) {
        lampBoxRef.current.style.width = `${lamp}px`;
        lampBoxRef.current.style.height = `${lamp * 0.92}px`;
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // -------------------------------------------------------------------- loop
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const st = live.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    st.reduced = mq.matches;
    const onMq = () => (st.reduced = mq.matches);
    mq.addEventListener("change", onMq);

    if (st.reduced) {
      st.s = { a1: 0, w1: 0, a2: 0, w2: 0 };
    }

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e ? e.isIntersecting : true), { threshold: 0 });
    io.observe(root);

    // Scrolling nudges the lamp, like a breeze through the showroom.
    let lastScroll = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScroll;
      lastScroll = y;
      if (!visible || st.reduced || st.drag) return;
      st.s.w1 += Math.max(-0.06, Math.min(0.06, dy * 0.0009));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let raf = 0;
    let last = performance.now();
    let acc = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dtw = Math.min(0.05, (now - last) / 1000);
      last = now;
      const g = st.geo;
      if (!g || !st.w || !visible) return;
      const revealed = revealStore.get();
      if (revealed && st.t0 < 0) st.t0 = now;
      const t = st.t0 < 0 ? 0 : (now - st.t0) / 1000;
      const s = st.s;

      // ---- integrate (frozen until the curtain lifts)
      if (revealed && !st.reduced) {
        const idle = now - st.lastUser > 4000 && !st.drag && t > 9;
        const torque = idle ? pump(s, IDLE_AMP) : 0;
        acc += dtw;
        let n = 0;
        while (acc >= 1 / 240 && n < 40) {
          step(s, torque, st.drag ? st.drag.to : null);
          acc -= 1 / 240;
          n++;
        }
        if (n >= 40) acc = 0;
      }

      // ---- draw
      const drop = st.reduced || !revealed ? (st.reduced ? 1 : 0.7) : dropIn(t);
      const rl = g.L * drop;
      const a = s.a1;
      const rx = g.p[0] + rl * Math.sin(a);
      const ry = g.p[1] + rl * Math.cos(a);

      const poly = rightOfLine(g.p, a, st.w, st.h);
      const clip = poly.length
        ? "polygon(" + poly.map((q) => q[0].toFixed(1) + "px " + q[1].toFixed(1) + "px").join(",") + ")"
        : "polygon(0 0,0 0,0 0)";
      if (clip !== st.lastPoly && nightRef.current) {
        nightRef.current.style.clipPath = clip;
        st.lastPoly = clip;
      }
      if (shadeRef.current) {
        shadeRef.current.style.height = `${g.L + st.h * 2}px`;
        shadeRef.current.style.transform = `translate(${g.p[0].toFixed(1)}px,${g.p[1].toFixed(1)}px) rotate(${(-a).toFixed(5)}rad) translateX(-100%)`;
      }
      for (const [ln, off] of [
        [cordRef.current, 0],
        [cordHiRef.current, -0.8],
      ] as [SVGLineElement | null, number][]) {
        if (!ln) continue;
        const ox = off * Math.cos(a);
        const oy = -off * Math.sin(a);
        ln.setAttribute("x1", (g.p[0] + ox).toFixed(1));
        ln.setAttribute("y1", (g.p[1] + oy).toFixed(1));
        ln.setAttribute("x2", (rx + ox).toFixed(1));
        ln.setAttribute("y2", (ry + oy).toFixed(1));
      }
      const lb = lampBoxRef.current;
      if (lb) {
        lb.style.transform = `translate3d(${(rx - g.lamp / 2).toFixed(1)}px,${(ry - 2).toFixed(1)}px,0)`;
        lb.style.opacity = "1";
      }
      if (lampRef.current) lampRef.current.style.transform = `rotate(${(-s.a2).toFixed(5)}rad)`;
      // light pool & cone travel with the shade (night face only)
      const bx = rx + Math.sin(s.a2) * g.lamp * 0.62;
      const by = ry + Math.cos(s.a2) * g.lamp * 0.62;
      if (glowRef.current) glowRef.current.style.transform = `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0) translate(-50%,-50%)`;
      if (coneRef.current)
        coneRef.current.style.transform = `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0) translateX(-50%) rotate(${(-s.a2).toFixed(5)}rad)`;
      if (hintRef.current) {
        hintRef.current.style.transform = `translate3d(${(rx + g.lamp * 0.7).toFixed(1)}px,${(ry + g.lamp * 0.25).toFixed(1)}px,0)`;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mq.removeEventListener("change", onMq);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // ------------------------------------------------------------------- input
  const local = (e: { clientX: number; clientY: number }): Pt => {
    const r = rootRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const touched = () => {
    const st = live.current;
    st.lastUser = performance.now();
    if (!st.interacted) {
      st.interacted = true;
      hintRef.current?.setAttribute("data-hidden", "");
    }
  };
  const kick = (dir: number, amount: number) => {
    live.current.s.w1 += dir * amount;
    touched();
  };
  const tugDir = () => {
    const s = live.current.s;
    return Math.abs(s.w1) > 0.02 ? Math.sign(s.w1) : -Math.sign(s.a1 || 1);
  };

  const onLampDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    if (!st.geo || st.reduced) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const q = local(e);
    const a = angleFrom(st.geo.p, q);
    st.drag = { id: e.pointerId, to: a, hist: [[performance.now(), a]], moved: 0, x0: q[0], y0: q[1] };
    touched();
  };
  const onLampMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId || !st.geo) return;
    const q = local(e);
    const a = Math.max(-1.15, Math.min(1.15, angleFrom(st.geo.p, q)));
    d.to = a;
    d.moved = Math.max(d.moved, Math.hypot(q[0] - d.x0, q[1] - d.y0));
    const now = performance.now();
    d.hist.push([now, a]);
    while (d.hist.length > 2 && now - d.hist[0][0] > 90) d.hist.shift();
    st.lastUser = now;
  };
  const onLampUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = live.current;
    const d = st.drag;
    if (!d || d.id !== e.pointerId) return;
    st.drag = null;
    st.lastUser = performance.now();
    if (d.moved < 6) {
      kick(tugDir(), 0.7);
      return;
    }
    const h0 = d.hist[0];
    const h1 = d.hist[d.hist.length - 1];
    const dt = (h1[0] - h0[0]) / 1000;
    if (dt > 0.008) st.s.w1 = Math.max(-3, Math.min(3, (h1[1] - h0[1]) / dt));
  };
  const onLampKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (live.current.reduced) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      kick(e.key === "ArrowLeft" ? -1 : 1, 0.55);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      kick(tugDir(), 0.7);
    }
  };
  // Brushing the cord with the mouse nudges it along.
  const onRootMove = (e: React.PointerEvent<HTMLElement>) => {
    const st = live.current;
    if (st.drag || e.pointerType !== "mouse" || !st.geo || st.reduced) return;
    const { p, L } = st.geo;
    const q = local(e);
    const prev = st.hover;
    const now = performance.now();
    st.hover = [q[0], q[1], now];
    if (!prev || now - prev[2] > 80) return;
    const a = st.s.a1;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const along = (q[0] - p[0]) * s + (q[1] - p[1]) * c;
    const across = (q[0] - p[0]) * c - (q[1] - p[1]) * s;
    if (along < 0 || along > L * 1.05 || Math.abs(across) > 22) return;
    const mv = (q[0] - prev[0]) * c - (q[1] - prev[1]) * s;
    st.s.w1 += Math.max(-0.1, Math.min(0.1, (mv / L) * 1.4));
    touched();
  };

  return (
    <section
      ref={rootRef}
      id="top"
      aria-label="Sofa Soirée — bespoke luxury home furniture in Lahore"
      onPointerMove={onRootMove}
      className="relative isolate overflow-hidden bg-forest-900"
    >
      <HeroFace variant="day" />
      <div
        ref={shadeRef}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-[1] w-10 origin-top-left"
        style={{ background: "linear-gradient(to left, rgb(4 32 28 / 0.16), rgb(4 32 28 / 0.04) 50%, transparent)" }}
      />
      <div
        ref={nightRef}
        className="absolute inset-0 z-[2]"
        style={{ clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" } as CSSProperties}
      >
        <HeroFace variant="night" frameRef={frameRef} glowRef={glowRef} coneRef={coneRef} />
      </div>

      {/* cord */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 z-[4] h-full w-full overflow-visible">
        <line ref={cordRef} stroke="#6f5a22" strokeWidth={2.2} strokeLinecap="round" />
        <line ref={cordHiRef} stroke="rgb(246 233 189 / 0.55)" strokeWidth={0.8} strokeLinecap="round" />
      </svg>

      {/* lamp */}
      <div ref={lampBoxRef} className="absolute top-0 left-0 z-[5] opacity-0 will-change-transform" style={{ width: 96, height: 88 }}>
        <button
          ref={lampRef}
          type="button"
          aria-label="Pendant lamp — drag, tap or use arrow keys to swing it and switch the room between day and night"
          onPointerDown={onLampDown}
          onPointerMove={onLampMove}
          onPointerUp={onLampUp}
          onPointerCancel={onLampUp}
          onKeyDown={onLampKey}
          className="relative block h-full w-full origin-top cursor-grab touch-none rounded-full active:cursor-grabbing"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute top-[62%] left-1/2 h-[180%] w-[180%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: "radial-gradient(closest-side, rgb(255 231 160 / 0.55), rgb(255 214 120 / 0.14) 45%, transparent 72%)" }}
          />
          <PendantLamp />
        </button>
      </div>

      {/* hint */}
      <div
        ref={hintRef}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-[6] hidden items-center gap-2 rounded-full border border-gold-500/40 bg-forest-950/70 px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-gold-300 uppercase backdrop-blur-md transition-opacity duration-500 data-[hidden]:opacity-0 lg:flex"
      >
        <Hand className="size-3.5" strokeWidth={1.6} />
        Grab the lamp
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

function HeroFace({
  variant,
  frameRef,
  glowRef,
  coneRef,
}: {
  variant: "day" | "night";
  frameRef?: React.Ref<HTMLDivElement>;
  glowRef?: React.Ref<HTMLDivElement>;
  coneRef?: React.Ref<HTMLDivElement>;
}) {
  const night = variant === "night";
  // The night face is the accessible one; the day face is its visual twin.
  const tab = night ? undefined : -1;
  const Heading = night ? "h1" : "p";

  return (
    <div
      aria-hidden={night ? undefined : true}
      className={
        night
          ? "relative h-full bg-forest-900 text-bone-50"
          : "relative min-h-[max(100svh,720px)] bg-bone-100 text-forest-900 lg:min-h-[max(100svh,760px)]"
      }
    >
      {/* atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: night
            ? "radial-gradient(90% 70% at 72% 8%, rgb(31 106 100 / 0.55), transparent 60%), radial-gradient(70% 60% at 10% 100%, rgb(0 0 0 / 0.45), transparent 70%)"
            : "radial-gradient(80% 70% at 18% 0%, rgb(255 255 255 / 0.95), transparent 60%), radial-gradient(70% 60% at 100% 100%, rgb(218 205 178 / 0.6), transparent 70%)",
        }}
      />
      {night ? (
        <div
          ref={glowRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-[3] h-[70vmin] w-[70vmin] rounded-full mix-blend-screen will-change-transform"
          style={{ background: "radial-gradient(closest-side, rgb(255 214 130 / 0.34), rgb(255 200 110 / 0.12) 45%, transparent 75%)" }}
        />
      ) : null}
      {night ? (
        <div
          ref={coneRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-[3] h-[62vh] w-[48vmin] origin-top mix-blend-screen will-change-transform"
          style={{
            clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)",
            background: "linear-gradient(to bottom, rgb(255 226 150 / 0.28), rgb(255 214 130 / 0.07) 60%, transparent)",
          }}
        />
      ) : null}

      <div className="relative z-[2] mx-auto flex h-full min-h-[inherit] max-w-[1440px] flex-col px-5 sm:px-8 lg:px-12">
        {/* top bar */}
        <header className="flex items-center justify-between gap-4 pt-5 lg:pt-7">
          <a href="#top" tabIndex={tab} aria-label="Sofa Soirée home" className="shrink-0">
            <Logo tone={night ? "light" : "ink"} width={156} className="h-auto w-[132px] sm:w-[156px] lg:w-[176px]" priority={night} />
          </a>
          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className={`hidden items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium md:inline-flex ${
                night ? "bg-bone-50/[0.06] text-bone-200" : "bg-forest-900/[0.05] text-forest-800"
              }`}
            >
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
                <span className="relative size-2 rounded-full bg-emerald-400" />
              </span>
              Open daily · till 11 PM
            </span>
            <a
              href={BUSINESS.phoneHref}
              tabIndex={tab}
              className={`hidden text-sm font-semibold tracking-wide sm:inline ${night ? "text-bone-100 hover:text-gold-400" : "text-forest-900 hover:text-gold-700"} transition-colors`}
            >
              {BUSINESS.phoneDisplay}
            </a>
            <a
              href={whatsappLink(WA_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={tab}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-all duration-300 ${
                night
                  ? "bg-bone-50/10 text-bone-50 ring-1 ring-bone-50/20 hover:bg-bone-50/15"
                  : "bg-forest-900 text-bone-50 hover:bg-forest-800"
              }`}
            >
              <WhatsAppIcon className="size-4" />
              <span className="hidden sm:inline">WhatsApp</span>
              <span className="sr-only sm:hidden">WhatsApp us</span>
            </a>
          </div>
        </header>

        {/* body */}
        <div className="grid flex-1 items-center gap-8 pt-10 pb-24 lg:grid-cols-12 lg:gap-8 lg:pt-4 lg:pb-16">
          <div className="relative z-10 lg:col-span-7 xl:col-span-6">
            <p className={`mb-5 flex items-center gap-3 text-[11px] font-semibold tracking-[0.32em] uppercase ${night ? "text-gold-400" : "text-gold-700"}`}>
              <span className={`h-px w-8 ${night ? "bg-gold-500" : "bg-gold-700"}`} />
              Luxury furniture atelier · Johar Town, Lahore
            </p>
            <Heading className="font-display leading-[0.95] tracking-[-0.025em] text-[clamp(2.75rem,6.6vw,6.9rem)]">
              <span className="block whitespace-nowrap">Rooms made for</span>
              <span className="block whitespace-nowrap italic">
                {night ? (
                  <span className="gold-foil pr-[0.08em]">long soirées.</span>
                ) : (
                  <span className="pr-[0.08em] text-gold-700">slow mornings.</span>
                )}
              </span>
            </Heading>
            <p className={`mt-6 max-w-[34rem] text-[15px] leading-relaxed sm:text-base ${night ? "text-bone-200/85" : "text-forest-800/85"}`}>
              Made-to-measure beds, sofa sets, dining tables and lounge chairs in velvet, bouclé, marble and solid wood — furniture
              for every room, handcrafted in our Lahore workshop and priced factory-direct.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#collections"
                tabIndex={tab}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("collections");
                }}
                className={`group inline-flex h-13 items-center gap-3 rounded-full pr-2 pl-6 text-[15px] font-semibold transition-all duration-300 ${
                  night ? "bg-gold-500 text-forest-950 hover:bg-gold-400" : "bg-forest-900 text-bone-50 hover:bg-forest-800"
                }`}
              >
                Explore the collection
                <span className={`grid size-9 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 ${night ? "bg-forest-950 text-gold-400" : "bg-gold-500 text-forest-950"}`}>
                  <ArrowRight className="size-4" />
                </span>
              </a>
              <a
                href="#lookbook"
                tabIndex={tab}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("lookbook");
                }}
                className={`inline-flex h-13 items-center rounded-full px-6 text-[15px] font-semibold ring-1 transition-colors duration-300 ${
                  night ? "text-bone-50 ring-bone-50/25 hover:bg-bone-50/[0.07]" : "text-forest-900 ring-forest-900/25 hover:bg-forest-900/[0.05]"
                }`}
              >
                Shop by room
              </a>
            </div>
            <a
              href={REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={tab}
              className={`mt-9 inline-flex items-center gap-3 text-sm ${night ? "text-bone-200/80" : "text-forest-800/80"}`}
            >
              <span className={`font-display text-2xl leading-none ${night ? "text-bone-50" : "text-forest-900"}`}>5.0</span>
              <Stars className={night ? "text-gold-400" : "text-gold-600"} />
              <span>
                {BUSINESS.reviewCount} Google reviews
              </span>
            </a>
          </div>

          <div className="relative hidden lg:col-span-5 lg:block xl:col-span-6">
            <div
              ref={frameRef}
              className={`relative ml-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-t-[999px] rounded-b-[28px] ${
                night ? "ring-1 ring-gold-500/30" : "ring-1 ring-forest-900/10"
              }`}
            >
              <Image
                src={PHOTOS.heroSofa.src}
                alt={night ? PHOTOS.heroSofa.alt : ""}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={80}
                preload={night}
                onLoad={() => heroReady.mark()}
                className="object-cover object-[50%_62%]"
                style={night ? { filter: "brightness(0.42) saturate(1.2) contrast(1.1)" } : undefined}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background: night
                    ? "linear-gradient(to bottom, rgb(4 32 28 / 0.35), rgb(4 32 28 / 0.05) 45%, rgb(4 32 28 / 0.55))"
                    : "linear-gradient(to bottom, rgb(255 255 255 / 0.15), transparent 40%, rgb(11 23 20 / 0.12))",
                }}
              />
              <div className={`absolute inset-x-6 bottom-6 flex items-end justify-between ${night ? "text-bone-50" : "text-forest-900"}`}>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.3em] uppercase opacity-70">{night ? "After dark" : "In daylight"}</p>
                  <p className="font-display text-xl">Emerald Velvet Three</p>
                </div>
                <p className={`rounded-full px-3 py-1.5 text-xs font-semibold ${night ? "bg-gold-500 text-forest-950" : "bg-bone-50/90 text-forest-900"}`}>
                  from PKR 95,000
                </p>
              </div>
            </div>
          </div>

          {/* mobile image */}
          <div className="relative lg:hidden">
            <div className={`relative aspect-[5/4] w-full overflow-hidden rounded-t-[200px] rounded-b-3xl ${night ? "ring-1 ring-gold-500/30" : ""}`}>
              <Image
                src={PHOTOS.heroSofa.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={80}
                loading="eager"
                onLoad={() => heroReady.mark()}
                className="object-cover object-[50%_70%]"
                style={night ? { filter: "brightness(0.42) saturate(1.2) contrast(1.1)" } : undefined}
              />
            </div>
          </div>
        </div>

        <div className={`pointer-events-none absolute inset-x-0 bottom-8 hidden lg:block ${night ? "text-bone-200/70" : "text-forest-800/70"}`}>
          <span className="mx-auto flex max-w-[1440px] items-center gap-3 px-12 text-[10px] font-semibold tracking-[0.3em] uppercase">
            <ArrowDown className="size-4 animate-bounce" strokeWidth={1.5} />
            Scroll to explore
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function PendantLamp() {
  return (
    <svg viewBox="0 0 100 92" className="relative block h-full w-full overflow-visible drop-shadow-[0_14px_18px_rgb(0_0_0/0.35)]" aria-hidden>
      <defs>
        <linearGradient id="lamp-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#8c6c25" />
          <stop offset="0.45" stopColor="#f6e9bd" />
          <stop offset="0.7" stopColor="#dfc763" />
          <stop offset="1" stopColor="#6e5615" />
        </linearGradient>
        <linearGradient id="lamp-enamel" x1="0" x2="1" y1="0" y2="0.4">
          <stop offset="0" stopColor="#0a1512" />
          <stop offset="0.38" stopColor="#24413a" />
          <stop offset="0.55" stopColor="#10241f" />
          <stop offset="1" stopColor="#050c0a" />
        </linearGradient>
        <radialGradient id="lamp-bulb" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#fff1c2" />
          <stop offset="1" stopColor="#e8b85a" />
        </radialGradient>
        <linearGradient id="lamp-under" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="1" stopColor="#e9c56f" />
        </linearGradient>
      </defs>
      <rect x="43.5" y="0" width="13" height="11" rx="2.5" fill="url(#lamp-brass)" />
      <rect x="47" y="10" width="6" height="7" fill="url(#lamp-brass)" />
      <path d="M50 15C31 15 18.5 30 13.5 54h73C81.5 30 69 15 50 15Z" fill="url(#lamp-enamel)" />
      <path d="M33 22c-6 6-10 16-12 27" stroke="rgb(255 255 255 / 0.22)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="50" cy="54" rx="36.5" ry="4.2" fill="url(#lamp-brass)" />
      <ellipse cx="50" cy="55.2" rx="33" ry="3" fill="url(#lamp-under)" />
      <circle cx="50" cy="61" r="7.5" fill="url(#lamp-bulb)" />
    </svg>
  );
}
