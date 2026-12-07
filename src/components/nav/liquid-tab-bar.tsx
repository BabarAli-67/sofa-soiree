"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useSpring, useTransform, useVelocity } from "motion/react";
import { BookOpen, MapPin, Palette, GalleryHorizontalEnd } from "lucide-react";
import { SofaMark } from "@/components/brand/logo";
import { scrollToId } from "@/lib/scroll";
import { useConcierge, useMediaQuery, useRevealed } from "@/lib/store";

const TABS = [
  { id: "top", label: "Home", Icon: HomeGlyph },
  { id: "collections", label: "Catalogue", Icon: GalleryHorizontalEnd },
  { id: "lookbook", label: "Lookbook", Icon: BookOpen },
  { id: "design", label: "Design", Icon: Palette },
  { id: "visit", label: "Visit", Icon: MapPin },
] as const;

type TabId = (typeof TABS)[number]["id"];

function HomeGlyph(props: { className?: string; strokeWidth?: number }) {
  return <SofaMark className={props.className} strokeWidth={34} />;
}

/**
 * Liquid-glass tab bar: a lens of thicker glass springs between tabs,
 * squashing and stretching with its own velocity while the active icon lifts.
 */
export function LiquidTabBar() {
  const revealed = useRevealed();
  const { open: chatOpen } = useConcierge();
  const isMobile = useMediaQuery("(max-width: 639px)");
  const [active, setActive] = useState<TabId>("top");
  const barRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const x = useSpring(0, { stiffness: 420, damping: 32, mass: 0.9 });
  const w = useSpring(64, { stiffness: 420, damping: 34 });
  const vx = useVelocity(x);
  const scaleX = useTransform(vx, (v) => 1 + Math.min(Math.abs(v) / 2600, 0.28));
  const scaleY = useTransform(vx, (v) => 1 - Math.min(Math.abs(v) / 5200, 0.16));

  // Scroll-spy: whichever section crosses the middle band is active.
  useEffect(() => {
    const els = TABS.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as TabId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Move the lens.
  useLayoutEffect(() => {
    const place = () => {
      const el = tabRefs.current[active];
      const bar = barRef.current;
      if (!el || !bar) return;
      x.set(el.offsetLeft);
      w.set(el.offsetWidth);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active, x, w, isMobile]);

  const hidden = !revealed || (chatOpen && isMobile);

  return (
    <motion.nav
      aria-label="Primary"
      initial={false}
      animate={hidden ? { y: 120, opacity: 0 } : { y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 28, delay: hidden ? 0 : 0.9 }}
      className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 flex justify-center px-3 sm:bottom-5"
      style={{ pointerEvents: hidden ? "none" : undefined }}
    >
      <div
        ref={barRef}
        className="glass-dark relative flex w-full max-w-[440px] items-stretch rounded-full p-1.5 sm:w-auto sm:max-w-none"
      >
        {/* the lens */}
        <motion.span
          aria-hidden
          className="lens absolute top-1.5 bottom-1.5 left-0 rounded-full"
          style={{ x, width: w, scaleX, scaleY }}
        />
        {TABS.map(({ id, label, Icon }) => {
          const on = active === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              type="button"
              aria-current={on ? "true" : undefined}
              onClick={() => {
                setActive(id);
                scrollToId(id);
              }}
              className={`relative z-[1] flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-3 text-[10px] font-semibold tracking-wide transition-colors duration-300 sm:flex-none sm:flex-row sm:gap-2 sm:px-5 sm:text-[13px] ${
                on ? "text-gold-300" : "text-bone-200/70 hover:text-bone-50"
              }`}
            >
              <Icon
                className={`h-[18px] w-auto transition-transform duration-500 ease-[var(--ease-luxe)] sm:h-[17px] ${
                  on ? "-translate-y-px scale-110 drop-shadow-[0_0_8px_rgb(223_199_99/0.65)]" : ""
                }`}
                strokeWidth={1.7}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}
