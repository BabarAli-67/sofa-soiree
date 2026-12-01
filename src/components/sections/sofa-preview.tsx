"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Fabric, LegId, ShapeId } from "@/lib/business";
import { LEGS } from "@/lib/business";

/**
 * Parametric front-elevation sofa. Fabric colour, texture and leg finish
 * cross-fade live; the silhouette morphs between four shapes.
 */
export function SofaPreview({ shape, fabric, leg }: { shape: ShapeId; fabric: Fabric; leg: LegId }) {
  const uid = useId().replace(/:/g, "");
  const legDef = LEGS.find((l) => l.id === leg)!;
  const ids = {
    body: `b-${uid}`,
    cushion: `c-${uid}`,
    seat: `s-${uid}`,
    leg: `l-${uid}`,
    tex: `t-${uid}`,
    clip: `k-${uid}`,
    shadow: `sh-${uid}`,
  };
  const t = { transition: "fill 0.7s cubic-bezier(.22,1,.36,1), stop-color 0.7s cubic-bezier(.22,1,.36,1)" };

  return (
    <svg viewBox="0 0 600 330" className="h-auto w-full overflow-visible" role="img" aria-label={`${fabric.name} sofa preview`}>
      <defs>
        <linearGradient id={ids.body} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: fabric.color, ...t }} />
          <stop offset="1" style={{ stopColor: fabric.shade, ...t }} />
        </linearGradient>
        <linearGradient id={ids.cushion} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: fabric.color, ...t }} />
          <stop offset="0.75" style={{ stopColor: fabric.color, ...t }} />
          <stop offset="1" style={{ stopColor: fabric.shade, ...t }} />
        </linearGradient>
        <linearGradient id={ids.seat} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: fabric.shade, ...t }} />
          <stop offset="1" style={{ stopColor: fabric.shade, ...t }} stopOpacity={0.92} />
        </linearGradient>
        <linearGradient id={ids.leg} x1="0" x2="1">
          <stop offset="0" style={{ stopColor: legDef.shade, ...t }} />
          <stop offset="0.45" style={{ stopColor: legDef.color, ...t }} />
          <stop offset="1" style={{ stopColor: legDef.shade, ...t }} />
        </linearGradient>
        <radialGradient id={ids.shadow}>
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <Texture id={ids.tex} kind={fabric.kind} />
      </defs>

      <ellipse cx="300" cy="306" rx="290" ry="16" fill={`url(#${ids.shadow})`} />

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.g
          key={shape}
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.03, y: -6 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "300px 260px" }}
        >
          <Shape shape={shape} ids={ids} t={t} kind={fabric.kind} />
        </motion.g>
      </AnimatePresence>
    </svg>
  );
}

type Ids = Record<"body" | "cushion" | "seat" | "leg" | "tex" | "clip" | "shadow", string>;

function Shape({ shape, ids, t, kind }: { shape: ShapeId; ids: Ids; t: React.CSSProperties; kind: Fabric["kind"] }) {
  const f = (id: string) => `url(#${id})`;
  const leg = (x: number, key: string | number) => (
    <path key={key} d={`M${x - 8} 272 L${x + 8} 272 L${x + 4} 304 L${x - 4} 304 Z`} fill={f(ids.leg)} />
  );
  const tex = (d: string, key: string | number) => <path key={`tx-${key}`} d={d} fill={f(ids.tex)} pointerEvents="none" />;
  const tufts = kind === "leather";

  if (shape === "curved") {
    const back = "M40 214 C 52 92, 548 92, 560 214 L 560 236 L 40 236 Z";
    const seat = "M58 214 C 200 240, 400 240, 542 214 L 548 258 C 400 290, 200 290, 52 258 Z";
    const base = "M66 252 C 200 282, 400 282, 534 252 L 532 272 C 400 300, 200 300, 68 272 Z";
    return (
      <g>
        <path d={back} fill={f(ids.body)} style={t} />
        {tex(back, "b")}
        {[0, 1, 2, 3].map((i) => {
          const x = 92 + i * 108;
          const d = `M${x} ${150 - Math.abs(1.5 - i) * -10} q 52 -26 104 0 l 0 66 q -52 10 -104 0 z`;
          return (
            <g key={i}>
              <path d={d} fill={f(ids.cushion)} style={t} />
              {tex(d, `bc${i}`)}
            </g>
          );
        })}
        <path d={base} fill={f(ids.seat)} style={t} />
        <path d={seat} fill={f(ids.cushion)} style={t} />
        {tex(seat, "s")}
        <path d="M58 214 C 200 240, 400 240, 542 214" fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="2" />
        {[110, 230, 370, 490].map((x, i) => leg(x, i))}
      </g>
    );
  }

  const seats = shape === "loveseat" ? 2 : 3;
  const seatW = shape === "sectional" ? 118 : 134;
  const armW = shape === "sectional" ? 64 : 74;
  const chaise = shape === "sectional" ? 150 : 0;
  const total = armW * (chaise ? 1 : 2) + seats * seatW + chaise;
  const x0 = 300 - total / 2;
  const innerL = x0 + armW;
  const innerR = innerL + seats * seatW + chaise;
  const right = chaise ? innerR : innerR + armW;

  const backD = `M${x0 + 10} 92 Q${x0 + 10} 70 ${x0 + 34} 70 L${right - 34} 70 Q${right - 10} 70 ${right - 10} 92 L${right - 10} 220 L${x0 + 10} 220 Z`;
  const pieces: React.ReactNode[] = [];

  pieces.push(<path key="back" d={backD} fill={f(ids.body)} style={t} />);
  pieces.push(tex(backD, "back"));

  // back cushions
  const backCount = seats + (chaise ? 1 : 0);
  const bw = (innerR - innerL) / backCount;
  for (let i = 0; i < backCount; i++) {
    const x = innerL + i * bw + 4;
    const d = `M${x} 86 q0 -16 16 -16 h${bw - 40} q16 0 16 16 v96 q0 10 -10 10 h${28 - bw} q-10 0 -10 -10 z`;
    pieces.push(<path key={`bc${i}`} d={d} fill={f(ids.cushion)} style={t} />);
    pieces.push(tex(d, `bc${i}`));
    if (tufts) {
      for (let k = 0; k < 2; k++)
        pieces.push(<circle key={`tf${i}${k}`} cx={x + (bw - 8) * (k ? 0.68 : 0.32)} cy={128} r={2.6} fill="rgb(0 0 0 / 0.35)" />);
    }
  }

  // seat base
  const baseD = `M${x0 + 14} 236 L${right - 14} 236 L${right - 14} 274 Q${right - 14} 280 ${right - 20} 280 L${x0 + 20} 280 Q${x0 + 14} 280 ${x0 + 14} 274 Z`;
  pieces.push(<path key="base" d={baseD} fill={f(ids.seat)} style={t} />);

  // seat cushions
  const sw = (innerR - innerL - chaise) / seats;
  for (let i = 0; i < seats; i++) {
    const x = innerL + i * sw + 3;
    const d = `M${x} 204 q0 -12 12 -12 h${sw - 30} q12 0 12 12 v30 q0 8 -8 8 h${22 - sw} q-8 0 -8 -8 z`;
    pieces.push(<path key={`sc${i}`} d={d} fill={f(ids.cushion)} style={t} />);
    pieces.push(tex(d, `sc${i}`));
  }

  // chaise (projects toward the viewer)
  if (chaise) {
    const cx = innerR - chaise;
    const top = `M${cx + 2} 196 L${innerR - 4} 196 L${innerR + 22} 214 L${cx - 10} 214 Z`;
    const front = `M${cx - 10} 214 L${innerR + 22} 214 L${innerR + 22} 262 Q${innerR + 22} 270 ${innerR + 14} 270 L${cx - 2} 270 Q${cx - 10} 270 ${cx - 10} 262 Z`;
    pieces.push(<path key="ch-top" d={top} fill={f(ids.cushion)} style={t} />);
    pieces.push(tex(top, "ch-top"));
    pieces.push(<path key="ch-front" d={front} fill={f(ids.body)} style={t} />);
    pieces.push(tex(front, "ch-front"));
    pieces.push(<path key="ch-line" d={`M${cx - 10} 214 L${innerR + 22} 214`} stroke="rgb(255 255 255 / 0.22)" strokeWidth="1.5" />);
  }

  // arms
  const arm = (x: number, key: string) => {
    const d = `M${x} 150 q0 -26 26 -26 h${armW - 52} q26 0 26 26 v118 q0 12 -12 12 h${24 - armW} q-12 0 -12 -12 z`;
    return [
      <path key={key} d={d} fill={f(ids.cushion)} style={t} />,
      tex(d, key),
      <path key={`${key}-hl`} d={`M${x + 14} 132 q${armW / 2 - 14} -8 ${armW - 28} 0`} stroke="rgb(255 255 255 / 0.25)" strokeWidth="2" fill="none" />,
    ];
  };
  pieces.push(...arm(x0, "armL"));
  if (!chaise) pieces.push(...arm(innerR, "armR"));

  // legs
  const legsX = chaise ? [x0 + 26, innerL + seats * sw * 0.5, innerR - chaise - 4, innerR + 10] : [x0 + 24, right - 24];
  legsX.forEach((x, i) => pieces.push(leg(x, `leg${i}`)));

  return <g>{pieces}</g>;
}

function Texture({ id, kind }: { id: string; kind: Fabric["kind"] }) {
  if (kind === "boucle")
    return (
      <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.3" fill="rgb(255 255 255 / 0.32)" />
        <circle cx="5.5" cy="5" r="1.4" fill="rgb(0 0 0 / 0.12)" />
      </pattern>
    );
  if (kind === "linen")
    return (
      <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0.5H4M0.5 0V4" stroke="rgb(255 255 255 / 0.14)" strokeWidth="0.6" />
        <path d="M0 2.5H4" stroke="rgb(0 0 0 / 0.08)" strokeWidth="0.6" />
      </pattern>
    );
  if (kind === "chenille")
    return (
      // diagonal rib drawn inside an unrotated tile (patternTransform rotations alias badly in Chrome)
      <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1 -1M0 5L5 0M4 6L6 4" stroke="rgb(255 255 255 / 0.13)" strokeWidth="1.1" />
      </pattern>
    );
  if (kind === "leather")
    return (
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.18" />
      </linearGradient>
    );
  // velvet: soft directional sheen
  return (
    <linearGradient id={id} x1="0" x2="0.6" y1="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.26" />
      <stop offset="0.45" stopColor="#fff" stopOpacity="0.02" />
      <stop offset="1" stopColor="#000" stopOpacity="0.2" />
    </linearGradient>
  );
}
