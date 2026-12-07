"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { PHOTOS, type PhotoKey } from "@/lib/business";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui/reveal";

const STEPS: { n: string; title: string; kicker: string; body: string; photo: PhotoKey }[] = [
  {
    n: "01",
    kicker: "Consult",
    title: "Sit, sketch, swatch.",
    body: "Visit the Johar Town showroom any evening until 11 PM, or send us a photo of your room on WhatsApp. We measure the room, sketch each piece and shortlist fabrics and wood finishes with you.",
    photo: "sketches",
  },
  {
    n: "02",
    kicker: "Frame",
    title: "A frame built to last.",
    body: "Every bed, sofa and dining chair starts as a seasoned hardwood frame, cut and braced in our own workshop — so a custom size costs you no more in strength than a standard one.",
    photo: "woodwork",
  },
  {
    n: "03",
    kicker: "Upholstery",
    title: "Tailored, not just covered.",
    body: "Layered foam for the comfort you chose, then fabric cut and stitched by hand — headboards, seats and cushions piped, channelled and tufted the way a tailor would finish a jacket.",
    photo: "workshopChair",
  },
  {
    n: "04",
    kicker: "Delivered",
    title: "Placed, plumped, perfect.",
    body: "We deliver across Lahore and set every piece in place, from the bed to the dining chairs. Most pieces are ready in two to three weeks, depending on size and fabric.",
    photo: "velvetLiving",
  },
];

/** "From frame to finish": the image pins while four workshop steps scroll past. */
export function Craft() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)));
    setActive((prev) => (prev === i ? prev : i));
  });

  return (
    <section id="craft" aria-labelledby="craft-title" className="relative bg-bone-50 text-forest-950">
      <div className="mx-auto max-w-[1440px] px-5 pt-24 sm:px-8 sm:pt-32 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <Eyebrow className="text-gold-700">From frame to finish</Eyebrow>
            <SplitHeading
              id="craft-title"
              text="Made in Lahore, by hand, for your room."
              italicWords={["hand,"]}
              accentClass="italic text-forest-700"
              className="mt-5 max-w-[16ch] font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[1] tracking-[-0.02em]"
            />
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-md leading-relaxed text-forest-950/70 lg:ml-auto">
              No warehouse stock, no one-size-fits-all. Every Sofa Soirée bed, sofa and dining set is built to order in our own
              workshop — here is how a sketch becomes the furniture you come home to.
            </p>
          </Reveal>
        </div>
      </div>

      <div ref={ref} className="relative mx-auto max-w-[1440px] px-5 pb-24 sm:px-8 sm:pb-32 lg:grid lg:grid-cols-2 lg:gap-16 lg:px-12">
        {/* pinned image (desktop) */}
        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-svh items-center py-16">
            <div className="relative aspect-[4/5] max-h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-bone-200 shadow-[0_40px_80px_-40px_rgb(4_32_28/0.5)]">
              {STEPS.map((s, i) => (
                <div
                  key={s.n}
                  aria-hidden={i !== active}
                  className="absolute inset-0 transition-[opacity,transform,clip-path] duration-[900ms] ease-[var(--ease-luxe)]"
                  style={{
                    opacity: i === active ? 1 : 0,
                    transform: i === active ? "scale(1)" : "scale(1.06)",
                    clipPath: i <= active ? "inset(0 0 0 0)" : "inset(100% 0 0 0)",
                  }}
                >
                  <Image src={PHOTOS[s.photo].src} alt={PHOTOS[s.photo].alt} fill sizes="(min-width: 1440px) 640px, 45vw" className="object-cover" />
                </div>
              ))}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/55 via-transparent to-transparent" />
              <div className="absolute right-6 bottom-6 left-6 flex items-end justify-between text-bone-50">
                <span className="font-display text-[5.5rem] leading-none italic opacity-90">{STEPS[active].n}</span>
                <span className="mb-3 rounded-full bg-bone-50/15 px-4 py-1.5 text-[11px] font-semibold tracking-[0.25em] uppercase backdrop-blur">
                  {STEPS[active].kicker}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* steps */}
        <ol className="relative lg:py-[18vh]">
          <div aria-hidden className="absolute top-0 bottom-0 left-[15px] hidden w-px bg-forest-950/10 lg:block">
            <motion.div className="h-full w-full origin-top bg-gold-600" style={{ scaleY: progress }} />
          </div>
          {STEPS.map((s, i) => (
            <li key={s.n} className="relative pt-14 lg:flex lg:min-h-[64vh] lg:items-center lg:pt-0 lg:pl-16">
              <span
                aria-hidden
                className={`absolute top-[calc(50%-8px)] left-[8px] hidden size-[15px] rounded-full border-2 transition-colors duration-500 lg:block ${
                  i <= active ? "border-gold-600 bg-gold-500" : "border-forest-950/20 bg-bone-50"
                }`}
              />
              <div className={`transition-opacity duration-700 ${i === active ? "lg:opacity-100" : "lg:opacity-35"}`}>
                <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-[22px] lg:hidden">
                  <Image src={PHOTOS[s.photo].src} alt={PHOTOS[s.photo].alt} fill sizes="100vw" className="object-cover" />
                </div>
                <p className="flex items-baseline gap-4">
                  <span className="font-display text-2xl text-gold-700 italic">{s.n}</span>
                  <span className="text-[11px] font-semibold tracking-[0.3em] text-forest-950/55 uppercase">{s.kicker}</span>
                </p>
                <h3 className="mt-3 font-display text-[clamp(2rem,3.4vw,3.1rem)] leading-[1.02] tracking-[-0.01em]">{s.title}</h3>
                <p className="mt-4 max-w-md text-[17px] leading-relaxed text-forest-950/70">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
