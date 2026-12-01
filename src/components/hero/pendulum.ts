/**
 * Damped double pendulum: a long cord (pivot → shade cap) and the lamp shade
 * turning on its cap. Angles are radians from straight down, positive = to the
 * right. Lengths are in cord units so the feel is independent of screen size.
 * Adapted from the 21st.dev "Pendulum Wipe Hero" concept, retuned for a heavy
 * brass pendant lamp.
 */
export type Swing = { a1: number; w1: number; a2: number; w2: number };
export type Pt = [number, number];

export const LAMP = {
  g: 4.2, // ~3.2 s main period
  l1: 1,
  l2: 0.07,
  m1: 1.2,
  m2: 1.6, // heavy shade
  c1: 0.32, // air drag on the cord
  c2: 3.6, // friction in the cap joint
  hand: 80, // grab stiffness
  lagMax: 0.6,
  stop: 1100,
  dt: 1 / 240,
};

function freeAcc(s: Swing, torque: number): [number, number] {
  const { g, l1, l2, m1, m2, c1, c2 } = LAMP;
  const d = s.a1 - s.a2;
  const den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
  const acc1 =
    (-g * (2 * m1 + m2) * Math.sin(s.a1) -
      m2 * g * Math.sin(s.a1 - 2 * s.a2) -
      2 * Math.sin(d) * m2 * (s.w2 * s.w2 * l2 + s.w1 * s.w1 * l1 * Math.cos(d))) /
    (l1 * den);
  const acc2 =
    (2 * Math.sin(d) * (s.w1 * s.w1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(s.a1) + s.w2 * s.w2 * l2 * m2 * Math.cos(d))) /
    (l2 * den);
  return [acc1 - c1 * s.w1 + torque, acc2 - c2 * (s.w2 - s.w1)];
}

/** Shade hanging from a cap that is being moved by hand. */
function heldShadeAcc(s: Swing, acc1: number): number {
  const { g, l1, l2, c2 } = LAMP;
  const ax = l1 * (acc1 * Math.cos(s.a1) - s.w1 * s.w1 * Math.sin(s.a1));
  const ay = l1 * (acc1 * Math.sin(s.a1) + s.w1 * s.w1 * Math.cos(s.a1));
  return -((g + ay) * Math.sin(s.a2) + ax * Math.cos(s.a2)) / l2 - c2 * (s.w2 - s.w1);
}

export function step(s: Swing, torque: number, dragTo: number | null) {
  let acc1: number;
  let acc2: number;
  if (dragTo === null) {
    [acc1, acc2] = freeAcc(s, torque);
  } else {
    acc1 = LAMP.hand * (dragTo - s.a1) - 2 * Math.sqrt(LAMP.hand) * s.w1;
    acc2 = heldShadeAcc(s, acc1);
  }
  const lag = s.a2 - s.a1;
  const over = Math.abs(lag) - LAMP.lagMax;
  if (over > 0) acc2 -= Math.sign(lag) * (LAMP.stop * over + 14 * Math.abs(s.w2 - s.w1));
  s.w1 += acc1 * LAMP.dt;
  s.w2 += acc2 * LAMP.dt;
  const lim = 1.2;
  if (s.a1 > lim && s.w1 > 0) s.w1 *= 0.9;
  if (s.a1 < -lim && s.w1 < 0) s.w1 *= 0.9;
  s.a1 += s.w1 * LAMP.dt;
  s.a2 += s.w2 * LAMP.dt;
}

/** Swing energy expressed as the amplitude (radians) it would reach. */
export function amplitude(s: Swing) {
  const w0sq = LAMP.g / (LAMP.l1 + LAMP.l2);
  const e = (s.w1 * s.w1) / (2 * w0sq) + (1 - Math.cos(s.a1));
  return Math.acos(Math.max(-1, 1 - e));
}

/** Gentle pump that keeps a lamp breathing at a target amplitude. */
export function pump(s: Swing, target: number) {
  const err = target - amplitude(s);
  const k = Math.max(-0.5, Math.min(0.6, 7 * err));
  return (k * s.w1) / (Math.abs(s.w1) + 0.25);
}

export function angleFrom(p: Pt, x: Pt) {
  return Math.atan2(x[0] - p[0], x[1] - p[1]);
}

/** Polygon of the w×h box lying right of the line through p at angle a. */
export function rightOfLine(p: Pt, a: number, w: number, h: number): Pt[] {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const f = (q: Pt) => (q[0] - p[0]) * c - (q[1] - p[1]) * s;
  const box: Pt[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const out: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    const A = box[i];
    const B = box[(i + 1) % 4];
    const fa = f(A);
    const fb = f(B);
    if (fa >= 0) out.push(A);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
    }
  }
  return out;
}

/** Cord pays out on reveal with a springy landing. */
export function dropIn(t: number) {
  const u = Math.max(0, t - 0.1);
  if (u <= 0) return 0.7;
  const k = 1 - Math.exp(-4.6 * u) * Math.cos(7 * u);
  return 0.7 + 0.3 * Math.min(1.035, k);
}
