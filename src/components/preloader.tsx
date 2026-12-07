"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SOFA_MARK_PATHS, SOFA_MARK_STROKE } from "./brand/sofa-mark-paths";
import { revealStore } from "@/lib/store";
import { heroReady } from "@/lib/hero-ready";

const LINES = ["Dressing the bedroom", "Setting the dining table", "Plumping the cushions", "Dimming the lights"];

/**
 * Brand preloader. Its intro runs on pure CSS (see globals.css) so it is alive
 * from the very first paint; JS only decides when to lift the curtain.
 */
export function Preloader() {
  const [phase, setPhase] = useState<"loading" | "lifting" | "done">("loading");
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("ss:seen") === "1";
    const minDur = reduce ? 300 : seen ? 900 : 2600;
    const maxDur = 6000;
    const t0 = performance.now();
    let ready = false;
    let raf = 0;
    let shown = 0;
    let lifted = false;

    Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      heroReady.wait(),
    ]).then(() => {
      ready = true;
    });

    let last = t0;
    const tick = (now: number) => {
      const t = now - t0;
      const dt = Math.min(0.25, Math.max(0, now - last) / 1000);
      last = now;
      const timeFrac = Math.min(1, t / minDur);
      const target = ready || t > maxDur ? timeFrac : Math.min(timeFrac, 0.86);
      // frame-rate independent easing: same feel at 30, 60 or 120 Hz
      shown += (target - shown) * (1 - Math.exp(-dt * 7.5));
      if (target === 1 && shown > 0.985) shown = 1;
      const pct = Math.round(shown * 100);
      if (countRef.current) countRef.current.textContent = String(pct).padStart(3, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`;
      if (lineRef.current) {
        const line = LINES[Math.min(LINES.length - 1, Math.floor(shown * LINES.length))];
        if (lineRef.current.textContent !== line) lineRef.current.textContent = line;
      }
      if (shown >= 1 && !lifted) {
        lifted = true;
        sessionStorage.setItem("ss:seen", "1");
        window.setTimeout(() => {
          setPhase("lifting");
          revealStore.set(true);
        }, reduce ? 0 : 180);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          id="preloader"
          data-active=""
          className="fixed inset-0 z-[200] select-none"
          exit={{ opacity: 0, transition: { duration: 0.01 } }}
        >
          <p role="status" className="sr-only">
            Loading Sofa Soirée…
          </p>
          {/* gold under-curtain */}
          <motion.div
            className="absolute inset-0 bg-gold-500"
            initial={false}
            animate={phase === "lifting" ? { y: "-105%", borderBottomLeftRadius: "50% 22vh", borderBottomRightRadius: "50% 22vh" } : {}}
            transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
          />
          {/* emerald curtain */}
          <motion.div
            className="grain absolute inset-0 overflow-hidden bg-forest-900"
            initial={false}
            animate={phase === "lifting" ? { y: "-105%", borderBottomLeftRadius: "50% 26vh", borderBottomRightRadius: "50% 26vh" } : {}}
            transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={() => {
              if (phase === "lifting") setPhase("done");
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(60% 45% at 50% 38%, rgb(223 199 99 / 0.16), transparent 70%), radial-gradient(120% 80% at 50% 120%, rgb(0 0 0 / 0.45), transparent 60%)",
              }}
            />

            <motion.div
              aria-hidden
              className="relative flex h-full flex-col items-center justify-center px-8"
              animate={phase === "lifting" ? { y: -40, opacity: 0 } : {}}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="relative w-[min(78vw,500px)]" aria-hidden>
                {/* Mark + dot share the logo's original 1080-unit artwork space. */}
                <svg viewBox="35 212 1024 272" className="block w-full overflow-visible text-gold-500">
                  <g fill="none" stroke="currentColor" strokeWidth={SOFA_MARK_STROKE} strokeLinecap="round" strokeLinejoin="round">
                    {Object.values(SOFA_MARK_PATHS).map((d, i) => (
                      <path key={i} d={d} pathLength={1} className="pl-stroke" data-i={i} />
                    ))}
                  </g>
                  <circle cx={1027.5} cy={456.5} r={22} fill="currentColor" className="pl-dot" />
                </svg>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/logo-wordmark.png"
                  alt=""
                  width={1024}
                  height={258}
                  className="pl-word mt-[1.9%] block h-auto w-full"
                  draggable={false}
                />
              </div>

              <div className="pl-fade absolute inset-x-0 bottom-10 mx-auto flex w-[min(86vw,500px)] items-end justify-between gap-6 text-bone-200/80">
                <span ref={lineRef} className="text-[11px] tracking-[0.28em] uppercase">
                  {LINES[0]}
                </span>
                <span className="font-display text-3xl leading-none text-gold-400 tabular-nums">
                  <span ref={countRef}>000</span>
                  <span className="ml-0.5 align-top text-sm text-gold-500/70">%</span>
                </span>
              </div>
              <div className="pl-fade absolute inset-x-0 bottom-7 mx-auto h-px w-[min(86vw,500px)] bg-bone-100/10">
                <div ref={barRef} className="h-full origin-left scale-x-0 bg-gold-500" />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
