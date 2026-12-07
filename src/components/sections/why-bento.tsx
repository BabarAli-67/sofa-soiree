"use client";

import Image from "next/image";
import { ArrowUpRight, Factory, MessageCircle, Moon, Ruler } from "lucide-react";
import { BUSINESS, PHOTOS, PRODUCTS, REVIEWS_URL, SAMPLE_REVIEWS, formatPKRExact, whatsappLink, type ShowcaseCategoryId } from "@/lib/business";
import { openConcierge } from "@/lib/store";
import { statusCopy, useShowroomStatus } from "@/lib/hours";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui/reveal";
import { GoogleIcon, Stars, WhatsAppIcon } from "@/components/ui/icons";

const tile = "relative overflow-hidden rounded-[26px] p-6 sm:p-7 ring-1 ring-bone-100/10";

/** Lowest listed price in a showroom tab (the same figures the catalogue and the concierge quote). */
const fromPrice = (tab: ShowcaseCategoryId) => Math.min(...PRODUCTS.filter((p) => p.category === tab).map((p) => p.price));

/** Why Sofa Soirée — proof points as a bento, then a slow ribbon of words from clients. */
export function WhyBento() {
  const status = statusCopy(useShowroomStatus());

  return (
    <section id="why" aria-labelledby="why-title" className="relative overflow-hidden bg-forest-900 py-24 text-bone-50 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <Eyebrow className="text-gold-400">Why Sofa Soirée</Eyebrow>
          <SplitHeading
            id="why-title"
            text="Showroom finish. Workshop prices."
            italicWords={["Workshop", "prices."]}
            className="mt-5 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[1] tracking-[-0.02em]"
          />
        </div>

        <div className="mt-12 grid auto-rows-[minmax(190px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* rating */}
          <Reveal className="sm:col-span-2 lg:row-span-2">
            <a
              href={REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${tile} group flex h-full min-h-[340px] flex-col justify-between bg-forest-950 transition hover:ring-gold-500/40`}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full opacity-60 blur-3xl"
                style={{ background: "radial-gradient(circle, rgb(223 199 99 / 0.35), transparent 70%)" }}
              />
              <div className="flex items-center gap-2 text-sm text-bone-200/70">
                <GoogleIcon className="size-4" /> Google reviews
              </div>
              <div>
                <p className="gold-foil font-display text-[clamp(6rem,14vw,10rem)] leading-[0.85]">{BUSINESS.rating.toFixed(1)}</p>
                <Stars size={22} className="mt-4 text-gold-400" />
                <p className="mt-4 max-w-sm text-lg leading-snug text-bone-100/85">
                  A perfect score from all {BUSINESS.reviewCount} customers who have reviewed us on Google.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300">
                Read the reviews <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </a>
          </Reveal>

          {/* concierge */}
          <Reveal delay={0.05} className="sm:col-span-2">
            <button
              type="button"
              onClick={() => openConcierge()}
              className={`${tile} group flex h-full w-full flex-col justify-between gap-6 bg-gradient-to-br from-gold-500 to-gold-600 text-left text-forest-950 ring-0`}
            >
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.28em] uppercase opacity-70">24/7 AI concierge</p>
                  <p className="mt-3 max-w-[22ch] font-display text-3xl leading-[1.05] sm:text-[2.1rem]">Ask about prices at 3 AM. We&rsquo;ll answer.</p>
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-forest-950 text-gold-300 transition-transform group-hover:rotate-[-8deg] group-hover:scale-105">
                  <MessageCircle className="size-5" />
                </span>
              </div>
              <div aria-hidden className="flex flex-wrap gap-2 text-[13px] font-semibold">
                {["King bed prices?", "6-seater dining?", "How long to make?"].map((q) => (
                  <span key={q} className="rounded-full bg-forest-950/10 px-3 py-1.5">
                    {q}
                  </span>
                ))}
              </div>
            </button>
          </Reveal>

          {/* open late */}
          <Reveal delay={0.1}>
            <div className={`${tile} flex h-full flex-col justify-between bg-forest-850`}>
              <div className="flex items-center justify-between">
                <Moon className="size-6 text-gold-400" />
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    status.tone === "open" ? "bg-emerald-400/15 text-emerald-300" : "bg-bone-50/10 text-bone-200"
                  }`}
                >
                  <span className={`size-1.5 rounded-full ${status.tone === "open" ? "animate-pulse bg-emerald-400" : "bg-gold-400"}`} />
                  {status.title}
                </span>
              </div>
              <div>
                <p className="font-display text-2xl leading-tight">Open every day till 11 PM</p>
                <p className="mt-1.5 text-sm text-bone-200/65">Come after work — the lights stay on for you.</p>
              </div>
            </div>
          </Reveal>

          {/* made to measure */}
          <Reveal delay={0.15}>
            <div className={`${tile} flex h-full flex-col justify-between bg-forest-850`}>
              <Ruler className="size-6 text-gold-400" />
              <div>
                <p className="font-display text-2xl leading-tight">Made to measure</p>
                <p className="mt-1.5 text-sm text-bone-200/65">Any bed size, sofa corner or table length — sized to your room, not to stock.</p>
              </div>
            </div>
          </Reveal>

          {/* factory direct */}
          <Reveal>
            <div className={`${tile} flex h-full flex-col justify-between bg-forest-850`}>
              <Factory className="size-6 text-gold-400" />
              <div>
                <p className="font-display text-2xl leading-tight">Factory-direct</p>
                <p className="mt-1.5 text-sm text-bone-200/65">
                  Built in our own workshop: sofa sets from <span className="text-bone-50">{formatPKRExact(fromPrice("sofa-sets"))}</span>, beds from{" "}
                  <span className="text-bone-50">{formatPKRExact(fromPrice("beds"))}</span>.
                </p>
              </div>
            </div>
          </Reveal>

          {/* whatsapp */}
          <Reveal delay={0.05}>
            <a
              href={whatsappLink("Hi Sofa Soirée! I'd like to start a custom furniture order.")}
              target="_blank"
              rel="noopener noreferrer"
              className={`${tile} group flex h-full flex-col justify-between bg-forest-850 transition hover:ring-gold-500/40`}
            >
              <WhatsAppIcon className="size-6 text-gold-400" />
              <div>
                <p className="flex items-center gap-1.5 font-display text-2xl leading-tight">
                  Order on WhatsApp <ArrowUpRight className="size-4 text-gold-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </p>
                <p className="mt-1.5 text-sm text-bone-200/65">Swatches, measurements and approvals — without leaving your chat.</p>
              </div>
            </a>
          </Reveal>

          {/* image */}
          <Reveal delay={0.1} className="sm:col-span-2">
            <div className={`${tile} h-full min-h-[220px] p-0`}>
              <Image src={PHOTOS.velvetMirror.src} alt={PHOTOS.velvetMirror.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-forest-950/80 via-forest-950/20 to-transparent" />
              <p className="absolute bottom-6 left-6 max-w-[18ch] font-display text-2xl leading-tight sm:text-3xl">
                Jewel-tone velvets, <span className="italic text-gold-300">brass to match.</span>
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      <Reviews />
    </section>
  );
}

function Reviews() {
  const rows = [SAMPLE_REVIEWS, [...SAMPLE_REVIEWS].reverse()];
  return (
    <div className="mt-24 sm:mt-28" aria-labelledby="reviews-title">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-8 lg:px-12">
        <h3 id="reviews-title" className="font-display text-3xl sm:text-4xl">
          In their <span className="italic text-gold-300">own words</span>
        </h3>
        <p className="text-xs text-bone-200/50">Illustrative reviews for this demo. Replace with real Google reviews before launch.</p>
      </div>

      <ul className="sr-only">
        {SAMPLE_REVIEWS.map((r) => (
          <li key={r.initials}>
            {r.text} — {r.initials}, {r.area}
          </li>
        ))}
      </ul>

      <div aria-hidden className="mt-10 space-y-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        {rows.map((row, ri) => (
          <div
            key={ri}
            className="flex w-max animate-marquee hover:[animation-play-state:paused]"
            style={{ ["--marquee-duration" as string]: ri ? "70s" : "60s", animationDirection: ri ? "reverse" : "normal" }}
          >
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 gap-4 pr-4">
                {row.map((r) => (
                  <figure key={`${k}-${r.initials}`} className="w-[320px] shrink-0 rounded-[22px] bg-forest-950/70 p-6 ring-1 ring-bone-100/10 sm:w-[380px]">
                    <Stars size={13} className="text-gold-400" />
                    <blockquote className="mt-3 text-[15px] leading-relaxed text-bone-100/85">&ldquo;{r.text}&rdquo;</blockquote>
                    <figcaption className="mt-4 flex items-center gap-3 text-sm">
                      <span className="grid size-9 place-items-center rounded-full bg-gold-500/15 font-display text-gold-300">{r.initials.replace(/\./g, "")}</span>
                      <span>
                        <span className="block font-semibold">{r.initials}</span>
                        <span className="text-bone-200/55">{r.area}</span>
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
