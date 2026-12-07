"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Clock, Copy, MapPin, Navigation, Phone } from "lucide-react";
import { BUSINESS, DIRECTIONS_URL, FULL_ADDRESS, MAP_EMBED_URL, whatsappLink } from "@/lib/business";
import { statusCopy, useShowroomStatus } from "@/lib/hours";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui/reveal";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";

/** Visit the showroom — address, live hours, one-tap contact and the map. */
export function Visit() {
  const status = statusCopy(useShowroomStatus());
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(FULL_ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked — the address is still selectable text */
    }
  };

  return (
    <section id="visit" aria-labelledby="visit-title" className="relative bg-bone-100 py-24 text-forest-950 sm:py-32">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-12">
        <div>
          <Eyebrow className="text-gold-700">Visit the showroom</Eyebrow>
          <SplitHeading
            id="visit-title"
            text="Come try it all."
            italicWords={["all."]}
            accentClass="italic text-forest-700"
            className="mt-5 font-display text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.98] tracking-[-0.02em]"
          />
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-md leading-relaxed text-forest-950/70">
              Fabrics and finishes feel different in person. Drop by Johar Town any day until late — try the beds, sofas and dining
              chairs, compare swatches and wood finishes, and talk sizes with the people who build them.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <dl className="mt-10 divide-y divide-forest-950/10 border-y border-forest-950/10">
              <div className="flex gap-4 py-5">
                <dt className="pt-0.5">
                  <MapPin className="size-5 text-gold-700" />
                  <span className="sr-only">Address</span>
                </dt>
                <dd className="flex-1">
                  <address className="not-italic leading-relaxed">
                    <span className="font-semibold">{BUSINESS.address.street}</span>
                    <br />
                    {BUSINESS.address.area}
                    <br />
                    {BUSINESS.address.city} {BUSINESS.address.postalCode}, {BUSINESS.address.country}
                  </address>
                  <button
                    type="button"
                    onClick={copy}
                    className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline"
                  >
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                    {copied ? "Address copied" : "Copy address"}
                  </button>
                  <span className="sr-only" aria-live="polite">
                    {copied ? "Address copied to clipboard" : ""}
                  </span>
                </dd>
              </div>
              <div className="flex gap-4 py-5">
                <dt className="pt-0.5">
                  <Clock className="size-5 text-gold-700" />
                  <span className="sr-only">Hours</span>
                </dt>
                <dd className="flex flex-1 flex-wrap items-center justify-between gap-3">
                  <span>
                    <span className="font-semibold">Open daily until 11:00 PM</span>
                    <span className="block text-sm text-forest-950/60">{status.detail}</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      status.tone === "open" ? "bg-emerald-600/10 text-emerald-800" : "bg-forest-950/5 text-forest-900"
                    }`}
                  >
                    <span className={`size-1.5 rounded-full ${status.tone === "open" ? "animate-pulse bg-emerald-600" : "bg-gold-600"}`} />
                    {status.title}
                  </span>
                </dd>
              </div>
              <div className="flex gap-4 py-5">
                <dt className="pt-0.5">
                  <Phone className="size-5 text-gold-700" />
                  <span className="sr-only">Phone and WhatsApp</span>
                </dt>
                <dd>
                  <a href={BUSINESS.phoneHref} className="font-semibold underline-offset-4 hover:underline">
                    {BUSINESS.phoneDisplay}
                  </a>
                  <span className="block text-sm text-forest-950/60">Calls and WhatsApp · {BUSINESS.phoneIntl}</span>
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.2} className="mt-8 flex flex-wrap gap-3">
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-forest-950 px-6 text-sm font-semibold text-bone-50 transition hover:bg-forest-800"
            >
              <Navigation className="size-4" /> Get directions
            </a>
            <a
              href={whatsappLink("Hi Sofa Soirée! I'd like to visit the showroom. What's a good time today?")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold-500 px-6 text-sm font-semibold text-forest-950 transition hover:bg-gold-400"
            >
              <WhatsAppIcon className="size-4" /> WhatsApp us
            </a>
            <a
              href={BUSINESS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-forest-950/20 transition hover:bg-forest-950/5"
            >
              <InstagramIcon className="size-4" /> {BUSINESS.instagramHandle}
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative">
          <div className="relative h-[420px] overflow-hidden rounded-[28px] bg-bone-200 shadow-[0_40px_80px_-40px_rgb(4_32_28/0.45)] ring-1 ring-forest-950/10 sm:h-[520px] lg:h-full lg:min-h-[600px]">
            <iframe
              title="Map showing Sofa Soirée on PIA Main Boulevard, Johar Town, Lahore"
              src={MAP_EMBED_URL}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0 [filter:saturate(0.75)_contrast(1.05)]"
            />
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-4 rounded-2xl bg-forest-950/90 p-4 text-bone-50 backdrop-blur transition hover:bg-forest-950 sm:right-auto sm:max-w-sm"
            >
              <span>
                <span className="block text-[10px] font-semibold tracking-[0.25em] text-gold-300 uppercase">Landmark</span>
                <span className="mt-0.5 block text-sm">Near Choudary Chowk, PIA Main Boulevard</span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 text-gold-300" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
