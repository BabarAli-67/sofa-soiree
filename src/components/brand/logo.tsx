import Image from "next/image";
import { SOFA_MARK_PATHS, SOFA_MARK_STROKE, SOFA_MARK_VIEWBOX } from "./sofa-mark-paths";

type Tone = "light" | "ink";

const SOURCES = {
  wordmark: { light: "/brand/logo-wordmark-only.png", ink: "/brand/logo-wordmark-only-ink.png", w: 1024, h: 194 },
  lockup: { light: "/brand/logo-wordmark.png", ink: "/brand/logo-wordmark-ink.png", w: 1024, h: 258 },
  full: { light: "/brand/logo-full.png", ink: "/brand/logo-full-ink.png", w: 1027, h: 544 },
} as const;

/** The official Sofa Soirée logo artwork (background keyed out, recoloured for light grounds). */
export function Logo({
  variant = "wordmark",
  tone = "light",
  className,
  width = 168,
  priority = false,
}: {
  variant?: keyof typeof SOURCES;
  tone?: Tone;
  className?: string;
  width?: number;
  priority?: boolean;
}) {
  const s = SOURCES[variant];
  return (
    <Image
      unoptimized
      src={s[tone]}
      alt="Sofa Soirée — Luxury Furniture"
      width={width}
      height={Math.round((width * s.h) / s.w)}
      className={className}
      preload={priority}
      draggable={false}
    />
  );
}

/** Vector line-art of the sofa mark, traced from the logo — animatable stroke. */
export function SofaMark({
  className,
  strokeWidth = SOFA_MARK_STROKE,
  title,
}: {
  className?: string;
  strokeWidth?: number;
  title?: string;
}) {
  return (
    <svg
      viewBox={SOFA_MARK_VIEWBOX}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {Object.values(SOFA_MARK_PATHS).map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
