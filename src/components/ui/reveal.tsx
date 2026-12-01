"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fade-and-rise on first view. Cheap: opacity + transform only. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "p" | "span";
}) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

const wordVariants: Variants = {
  hidden: { y: "110%" },
  show: (i: number) => ({ y: "0%", transition: { duration: 0.95, ease: EASE, delay: i * 0.06 } }),
};

/** Editorial heading: each word rises out of its own mask. */
export function SplitHeading({
  text,
  id,
  className,
  as = "h2",
  italicWords = [],
  accentClass = "italic text-gold-400",
}: {
  text: string;
  id?: string;
  className?: string;
  as?: "h2" | "h3" | "p";
  italicWords?: string[];
  accentClass?: string;
}) {
  const Tag = motion[as];
  const words = text.split(" ");
  return (
    <Tag
      id={id}
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span custom={i} variants={wordVariants} className={`inline-block ${italicWords.includes(w) ? accentClass : ""}`}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-3 text-[11px] font-semibold tracking-[0.32em] uppercase ${className}`}>
      <span className="h-px w-8 bg-current opacity-70" />
      {children}
    </p>
  );
}
