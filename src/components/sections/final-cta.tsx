"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Navigation, Phone } from "lucide-react";
import { BUSINESS, DIRECTIONS_URL, PHOTOS, whatsappLink } from "@/lib/business";
import { Reveal, SplitHeading } from "@/components/ui/reveal";
import { WhatsAppIcon } from "@/components/ui/icons";

/** Closing invitation over a slow parallax night scene. */
export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section ref={ref} aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-forest-950 py-32 text-bone-50 sm:py-44">
      <motion.div aria-hidden className="absolute inset-[-10%_0] -z-10" style={{ y }}>
        <Image src={PHOTOS.nightLounge.src} alt="" fill sizes="100vw" className="object-cover" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_70%_at_50%_50%,rgb(4_32_28/0.55),rgb(4_32_28/0.92))]" />

      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        <p className="font-script text-4xl text-gold-300 sm:text-5xl">Your evening awaits</p>
        <SplitHeading
          id="cta-title"
          text="Your soirée starts at home."
          italicWords={["soirée"]}
          className="mt-4 font-display text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.98] tracking-[-0.02em]"
        />
        <Reveal delay={0.15}>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-bone-100/80">
            Send us your room&rsquo;s measurements and a photo — we&rsquo;ll come back with a layout, a fabric and finish shortlist, and a
            starting price for every piece.
          </p>
        </Reveal>
        <Reveal delay={0.25} className="mt-10 flex flex-wrap justify-center gap-3">
          <a
            href={whatsappLink("Hi Sofa Soirée! I'd like a quote for custom furniture.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center gap-2.5 rounded-full bg-gold-500 px-7 font-semibold text-forest-950 shadow-[0_20px_40px_-16px_rgb(223_199_99/0.6)] transition hover:bg-gold-400"
          >
            <WhatsAppIcon className="size-5" /> Get a quote on WhatsApp
          </a>
          <a
            href={BUSINESS.phoneHref}
            className="inline-flex h-14 items-center gap-2.5 rounded-full bg-bone-50/10 px-7 font-semibold ring-1 ring-bone-100/25 backdrop-blur transition hover:bg-bone-50/15"
          >
            <Phone className="size-5" /> {BUSINESS.phoneDisplay}
          </a>
          <a
            href={DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center gap-2.5 rounded-full px-6 font-semibold text-bone-100 underline-offset-4 hover:underline"
          >
            <Navigation className="size-5" /> Visit Johar Town
          </a>
        </Reveal>
      </div>
    </section>
  );
}
