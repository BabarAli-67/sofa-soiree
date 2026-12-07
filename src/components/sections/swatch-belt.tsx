"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent } from "motion/react";
import { Check, MessageCircle, Pause, Play } from "lucide-react";
import { FABRICS, LEGS, SHAPES, TIER_UPLIFT, estimatePrice, formatPKR, whatsappLink, type LegId, type ShapeId } from "@/lib/business";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui/reveal";
import { WhatsAppIcon } from "@/components/ui/icons";
import { atelierStore, openConcierge } from "@/lib/store";
import { SofaPreview } from "./sofa-preview";

const CRUISE = 36; // belt speed, px/s

/** Stadium-shaped conveyor loop (two straights joined by half circles). */
type Geo = { w: number; h: number; S: number; R: number; cx: number; cy: number; compact: boolean; size: number; n: number; P: number };

function pointOnBelt(s: number, g: Geo): [number, number] {
  const { S, R, P, cx, cy } = g;
  let u = ((s % P) + P) % P;
  if (u < S) return [cx - S / 2 + u, cy - R];
  u -= S;
  if (u < Math.PI * R) {
    const a = -Math.PI / 2 + u / R;
    return [cx + S / 2 + R * Math.cos(a), cy + R * Math.sin(a)];
  }
  u -= Math.PI * R;
  if (u < S) return [cx + S / 2 - u, cy + R];
  u -= S;
  const a = Math.PI / 2 + u / R;
  return [cx - S / 2 + R * Math.cos(a), cy + R * Math.sin(a)];
}

function beltPath(g: Geo, r: number) {
  const x0 = g.cx - g.S / 2;
  const x1 = g.cx + g.S / 2;
  return `M${x0} ${g.cy - r} L${x1} ${g.cy - r} A${r} ${r} 0 0 1 ${x1} ${g.cy + r} L${x0} ${g.cy + r} A${r} ${r} 0 0 1 ${x0} ${g.cy - r} Z`;
}

function measureBelt(w: number, h: number): Geo {
  const compact = w < 720;
  const size = compact ? 44 : 66;
  const m = size / 2 + 12;
  // desktop: the loop wraps the whole stage around the sofa; compact: a tight loop under it
  const R = compact ? 78 : (h - 2 * m) / 2;
  const S = Math.max(0, w - 2 * m - 2 * R);
  const cy = compact ? h - m - R : h / 2;
  const P = 2 * S + 2 * Math.PI * R;
  const n = Math.max(FABRICS.length, Math.floor(P / (size + (compact ? 10 : 30))));
  return { w, h, S, R, cx: w / 2, cy, compact, size, n, P };
}

function useAtelierPreset() {
  return useSyncExternalStore(atelierStore.subscribe, atelierStore.get, atelierStore.get);
}

type Live = {
  offset: number;
  speed: number;
  overStage: boolean;
  overSwatch: boolean;
  paused: boolean;
  reduced: boolean;
  touchHold: number;
  drag: null | { a: number; t: number; v: number; moved: number; x: number; y: number };
};

/**
 * THE ATELIER — a kaiten-style conveyor of fabric swatches circles a live
 * sofa preview. The belt slows under the cursor and stops on a swatch, drag
 * scrubs it, a flick spins it on. Pick a fabric, shape and legs and the build
 * is priced in real time.
 */
export function SwatchBelt() {
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const slatsRef = useRef<SVGPathElement>(null);
  const suppressClick = useRef(false);
  const live = useRef<Live>({ offset: 0, speed: CRUISE, overStage: false, overSwatch: false, paused: false, reduced: false, touchHold: 0, drag: null });

  const [geo, setGeo] = useState<Geo | null>(null);
  const [fabricId, setFabricId] = useState(FABRICS[0].id);
  const [shape, setShape] = useState<ShapeId>("three");
  const [leg, setLeg] = useState<LegId>("brass");
  const [paused, setPaused] = useState(false);

  // "Customise it" from the gallery wall → preselect (render-phase sync, no effect).
  const preset = useAtelierPreset();
  const [lastNonce, setLastNonce] = useState(preset.nonce);
  if (preset.nonce !== lastNonce) {
    setLastNonce(preset.nonce);
    const s = SHAPES.find((x) => x.id === preset.shape);
    if (s) setShape(s.id);
    if (preset.fabric && FABRICS.some((f) => f.id === preset.fabric)) setFabricId(preset.fabric);
  }

  const fabric = FABRICS.find((f) => f.id === fabricId) ?? FABRICS[0];
  const price = estimatePrice(shape, fabric, leg);

  useEffect(() => {
    live.current.paused = paused;
  }, [paused]);

  // geometry
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setGeo(measureBelt(el.clientWidth, el.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the belt loop — writes transforms directly, never re-renders React
  useEffect(() => {
    if (!geo) return;
    const st = live.current;
    st.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      last = performance.now();
    });
    if (stageRef.current) io.observe(stageRef.current);

    const spacing = geo.P / geo.n;
    const half = geo.size / 2;
    const place = () => {
      for (let i = 0; i < geo.n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const [x, y] = pointOnBelt(st.offset + i * spacing, geo);
        el.style.transform = `translate3d(${(x - half).toFixed(1)}px,${(y - half).toFixed(1)}px,0)`;
      }
      if (slatsRef.current) slatsRef.current.style.strokeDashoffset = (-st.offset).toFixed(1);
    };
    place();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (st.drag) return place();
      const stopped = st.overSwatch || st.paused || st.reduced || now < st.touchHold;
      const target = stopped ? 0 : st.overStage ? CRUISE * 0.35 : CRUISE;
      // a flick decays slowly; ordinary speed changes ease in quickly
      const k = Math.abs(st.speed) > CRUISE * 1.5 ? 1.1 : 4;
      st.speed += (target - st.speed) * Math.min(1, dt * k);
      if (target === 0 && Math.abs(st.speed) < 0.05) st.speed = 0;
      if (st.speed === 0) return;
      st.offset += st.speed * dt;
      place();
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [geo]);

  /* pointer: drag to scrub (angle about the centre), flick to spin */
  const angleAt = (clientX: number, clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    const g = geo!;
    return Math.atan2(clientY - r.top - g.cy, clientX - r.left - g.cx);
  };
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = live.current;
    if (!geo) return;
    if (e.pointerType !== "mouse") {
      st.touchHold = performance.now() + 2600; // let a thumb tap a moving swatch
      return;
    }
    st.drag = { a: angleAt(e.clientX, e.clientY), t: performance.now(), v: 0, moved: 0, x: e.clientX, y: e.clientY };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = live.current;
    const d = st.drag;
    if (!d || !geo) return;
    const a = angleAt(e.clientX, e.clientY);
    let da = a - d.a;
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;
    const ds = (da * geo.P) / (2 * Math.PI);
    const now = performance.now();
    const dt = Math.max(1, now - d.t) / 1000;
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x, e.clientY - d.y));
    if (d.moved > 6) {
      const stage = stageRef.current!;
      if (!stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId);
      st.offset += ds;
      d.v = d.v * 0.6 + (ds / dt) * 0.4;
    }
    d.a = a;
    d.t = now;
  };
  const onUp = () => {
    const st = live.current;
    const d = st.drag;
    if (!d) return;
    st.drag = null;
    if (d.moved > 6) {
      st.speed = Math.max(-1400, Math.min(1400, d.v));
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 0);
    }
  };

  const items = useMemo(() => (geo ? Array.from({ length: geo.n }, (_, i) => FABRICS[i % FABRICS.length]) : []), [geo]);

  const onKey = (e: React.KeyboardEvent) => {
    const i = FABRICS.findIndex((f) => f.id === fabricId);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % FABRICS.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + FABRICS.length) % FABRICS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = FABRICS.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setFabricId(FABRICS[next].id);
      itemRefs.current[next]?.focus();
    }
  };

  const shapeLabel = SHAPES.find((s) => s.id === shape)!.label;
  const legLabel = LEGS.find((l) => l.id === leg)!.label;
  const summary = `${shapeLabel} in ${fabric.name} with ${legLabel.toLowerCase()} legs`;
  const waMsg = `Hi Sofa Soirée! I designed a sofa on your website:\n• Shape: ${shapeLabel}\n• Fabric: ${fabric.name} (${fabric.tier})\n• Legs: ${legLabel}\nEstimated from ${formatPKR(price)}. Can we discuss sizes and the final quote?`;
  const compact = geo?.compact ?? false;

  return (
    <section id="design" aria-labelledby="atelier-title" className="relative overflow-hidden bg-forest-950 py-24 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 58%, rgb(31 106 100 / 0.32), transparent 70%), radial-gradient(40% 30% at 50% 0%, rgb(223 199 99 / 0.08), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <Eyebrow className="text-gold-400">The Atelier · fabrics &amp; finishes</Eyebrow>
            <SplitHeading
              id="atelier-title"
              text="Pick a fabric off the belt."
              italicWords={["belt."]}
              className="mt-5 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[1] tracking-[-0.02em] text-bone-50"
            />
            <Reveal delay={0.1}>
              <p className="mt-5 max-w-lg leading-relaxed text-bone-200/80">
                Fourteen of our most-loved fabrics for sofas, beds, headboards and dining chairs, always on the move. Stop one with your
                cursor, drag the belt to spin it, and tap a swatch to try it on a sofa. Your estimate updates as you design.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="flex flex-col gap-3">
            <Segmented label="Shape" value={shape} onChange={(v) => setShape(v as ShapeId)} options={SHAPES.map((s) => ({ value: s.id, label: s.label }))} />
            <Segmented
              label="Legs"
              value={leg}
              onChange={(v) => setLeg(v as LegId)}
              options={LEGS.map((l) => ({ value: l.id, label: l.label.replace("Brushed ", "").replace("Matte ", ""), swatch: l.color }))}
            />
          </Reveal>
        </div>

        {/* stage */}
        <div
          ref={stageRef}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") live.current.overStage = true;
          }}
          onPointerLeave={() => {
            live.current.overStage = false;
            live.current.overSwatch = false;
            onUp();
          }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="relative mt-10 h-[560px] cursor-grab select-none active:cursor-grabbing sm:h-[600px] md:h-[620px]"
        >
          {geo ? (
            <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
              {/* belt bed, moving slats, brass guide rails */}
              <path d={beltPath(geo, geo.R)} fill="none" stroke="#0a312c" strokeWidth={geo.size + 26} />
              <path
                ref={slatsRef}
                d={beltPath(geo, geo.R)}
                fill="none"
                stroke="rgb(255 255 255 / 0.06)"
                strokeWidth={geo.size + 22}
                strokeDasharray="1.5 20"
              />
              <path d={beltPath(geo, geo.R - geo.size / 2 - 13)} fill="none" stroke="rgb(223 199 99 / 0.5)" strokeWidth={1} />
              <path d={beltPath(geo, geo.R + geo.size / 2 + 13)} fill="none" stroke="rgb(223 199 99 / 0.5)" strokeWidth={1} />
            </svg>
          ) : null}

          {geo?.compact ? (
            <p
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -translate-y-1/2 text-center text-[10px] font-semibold tracking-[0.3em] text-bone-200/45 uppercase"
              style={{ top: geo.cy }}
            >
              Tap a fabric
              <span className="mt-1 block font-display text-sm tracking-normal text-gold-400/70 normal-case italic">{fabric.name}</span>
            </p>
          ) : null}

          {/* island: live sofa + price */}
          <div className={`pointer-events-none absolute inset-x-0 flex justify-center ${compact ? "top-0" : "inset-y-0 items-center"}`}>
            <div className={`flex w-full flex-col items-center ${compact ? "max-w-[420px]" : "max-w-[540px] lg:max-w-[580px]"}`}>
              <SofaPreview shape={shape} fabric={fabric} leg={leg} />
              <div className="mt-2 text-center">
                <p className="text-[10px] font-semibold tracking-[0.3em] text-gold-400/80 uppercase">Your build · estimated from</p>
                <PriceTicker value={price} />
                <p className="mx-auto mt-1 max-w-[34ch] text-xs text-bone-200/65 sm:text-sm">{summary}</p>
              </div>
            </div>
          </div>

          {/* swatches */}
          <div role="radiogroup" aria-label="Fabric" onKeyDown={onKey}>
            {items.map((f, i) => {
              const primary = i < FABRICS.length;
              const on = f.id === fabricId;
              const uplift = TIER_UPLIFT[f.tier];
              return (
                <button
                  key={i}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  type="button"
                  role={primary ? "radio" : undefined}
                  aria-checked={primary ? on : undefined}
                  aria-hidden={primary ? undefined : true}
                  aria-label={primary ? `${f.name}, ${f.tier} tier${uplift ? `, plus ${Math.round(uplift * 100)}%` : ""}` : undefined}
                  tabIndex={primary && on ? 0 : -1}
                  onClick={() => {
                    if (!suppressClick.current) setFabricId(f.id);
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") live.current.overSwatch = true;
                  }}
                  onPointerLeave={() => (live.current.overSwatch = false)}
                  onFocus={() => (live.current.overSwatch = true)}
                  onBlur={() => (live.current.overSwatch = false)}
                  className="group absolute top-0 left-0 z-10 will-change-transform focus-visible:outline-none"
                  style={{ width: geo?.size, height: geo?.size }}
                >
                  <span
                    className={`tex-${f.kind} block h-full w-full rounded-[14px] shadow-[0_10px_16px_-8px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 ease-[var(--ease-luxe)] group-hover:-translate-y-2 group-hover:scale-110 group-focus-visible:-translate-y-2 group-focus-visible:scale-110 ${
                      on ? "ring-2 ring-gold-400 ring-offset-2 ring-offset-forest-950" : ""
                    }`}
                    style={{ backgroundColor: f.color }}
                  />
                  {on ? (
                    <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-gold-500 text-forest-950 shadow">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  ) : null}
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-3 -translate-x-1/2 translate-y-1 rounded-full bg-bone-50 px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-forest-950 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    {f.name}
                    <span className="ml-1.5 text-gold-700">
                      {f.tier}
                      {uplift ? ` +${Math.round(uplift * 100)}%` : ""}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* actions */}
        <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-bone-100/10 pt-8 md:flex-row">
          <div className="flex items-center gap-4 text-sm text-bone-200/70">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 ring-1 ring-bone-100/15 transition hover:text-bone-50 hover:ring-bone-100/30"
              aria-pressed={paused}
            >
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
              {paused ? "Run the belt" : "Pause the belt"}
            </button>
            <span className="hidden lg:inline">Classic · Premium +12% · Signature +22%</span>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={whatsappLink(waMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold-500 px-6 text-sm font-semibold text-forest-950 transition hover:bg-gold-400"
            >
              <WhatsAppIcon className="size-4" /> Send this build on WhatsApp
            </a>
            <button
              type="button"
              onClick={() =>
                openConcierge(`I'm designing a ${summary}, estimated from ${formatPKR(price)}. What size would you recommend and how long would it take?`, true)
              }
              className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold text-bone-50 ring-1 ring-bone-100/25 transition hover:bg-bone-50/5"
            >
              <MessageCircle className="size-4" /> Ask the concierge
            </button>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-bone-200/45 md:text-right">
          Indicative starting estimate for a standard-size sofa. Beds, dining sets and tables come in the same fabrics and walnut,
          brass or ebony finishes; your final quote is confirmed after measurements.
        </p>
      </div>
    </section>
  );
}

function PriceTicker({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [mv, value]);
  useMotionValueEvent(mv, "change", (v) => {
    if (ref.current) ref.current.textContent = formatPKR(v);
  });
  return (
    <p className="mt-1 font-display text-[2.1rem] leading-tight text-bone-50 tabular-nums sm:text-5xl">
      <span ref={ref}>{formatPKR(value)}</span>
      <span className="sr-only" aria-live="polite">
        {`Estimated from ${formatPKR(value)}`}
      </span>
    </p>
  );
}

function Segmented({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; swatch?: string }[];
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 text-[10px] font-semibold tracking-[0.25em] text-bone-200/55 uppercase">{label}</span>
      <div role="radiogroup" aria-label={label} className="relative flex flex-wrap gap-1 rounded-[22px] bg-bone-50/[0.05] p-1 ring-1 ring-bone-100/10">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`relative inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition-colors sm:px-4 ${
                on ? "text-forest-950" : "text-bone-200/75 hover:text-bone-50"
              }`}
            >
              {on ? (
                <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-full bg-gold-500" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              ) : null}
              {o.swatch ? <span className="relative size-3 rounded-full ring-1 ring-black/20" style={{ background: o.swatch }} /> : null}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
