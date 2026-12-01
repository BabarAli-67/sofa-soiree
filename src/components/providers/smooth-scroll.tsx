"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { setLenis } from "@/lib/scroll";
import { revealStore } from "@/lib/store";

/**
 * Lenis inertia scrolling. Disabled for reduced-motion users and on coarse
 * pointers (native touch momentum is already excellent and cheaper).
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;

    const lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 0.95, smoothWheel: true });
    setLenis(lenis);
    if (!revealStore.get()) lenis.stop();
    const unsub = revealStore.subscribe(() => {
      if (revealStore.get()) lenis.start();
    });

    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      unsub();
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
