import { BUSINESS, DIRECTIONS_URL, whatsappLink, type ShowcaseCategoryId } from "@/lib/business";
import { Logo } from "@/components/brand/logo";
import { InstagramIcon, Stars, WhatsAppIcon } from "@/components/ui/icons";

// Category links open the catalogue on that tab (see ShowroomCatalog).
const EXPLORE: { href: string; label: string; tab?: ShowcaseCategoryId }[] = [
  { href: "#collections", label: "Beds", tab: "beds" },
  { href: "#collections", label: "Sofa sets", tab: "sofa-sets" },
  { href: "#collections", label: "L-shape sofas", tab: "l-shape" },
  { href: "#collections", label: "Dining sets", tab: "dining-sets" },
  { href: "#collections", label: "Chairs & tables", tab: "chairs-tables" },
  { href: "#lookbook", label: "Room lookbooks" },
  { href: "#design", label: "Fabrics & finishes" },
  { href: "#craft", label: "How we build" },
  { href: "#visit", label: "Visit us" },
];

export function SiteFooter() {
  return (
    <footer className="relative bg-forest-950 pt-20 pb-32 text-bone-100 sm:pb-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-b border-bone-100/10 pb-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo variant="full" width={210} />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-bone-200/65">
              Bespoke beds, sofas and dining furniture, handcrafted in Lahore at prices that make sense. {BUSINESS.positioning}.
            </p>
            <div className="mt-5 flex items-center gap-2 text-sm text-bone-200/80">
              <Stars size={13} className="text-gold-400" /> {BUSINESS.rating.toFixed(1)} on Google · {BUSINESS.reviewCount} reviews
            </div>
          </div>

          <div>
            <h2 className="text-[11px] font-semibold tracking-[0.3em] text-gold-400 uppercase">Showroom</h2>
            <address className="mt-4 text-sm leading-relaxed text-bone-200/75 not-italic">
              {BUSINESS.address.street}
              <br />
              {BUSINESS.address.area}
              <br />
              {BUSINESS.address.city} {BUSINESS.address.postalCode}
            </address>
            <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-gold-300 underline-offset-4 hover:underline">
              Get directions
            </a>
          </div>

          <div>
            <h2 className="text-[11px] font-semibold tracking-[0.3em] text-gold-400 uppercase">Talk to us</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-bone-200/75">
              <li>
                <a href={BUSINESS.phoneHref} className="hover:text-bone-50">
                  {BUSINESS.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-bone-50">
                  <WhatsAppIcon className="size-4" /> WhatsApp
                </a>
              </li>
              <li>
                <a href={BUSINESS.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-bone-50">
                  <InstagramIcon className="size-4" /> {BUSINESS.instagramHandle}
                </a>
              </li>
              <li className="pt-1 text-bone-200/55">{BUSINESS.hoursLabel}</li>
            </ul>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-[11px] font-semibold tracking-[0.3em] text-gold-400 uppercase">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-bone-200/75">
              {EXPLORE.map((l) => (
                <li key={l.label}>
                  <a href={l.href} data-showroom-tab={l.tab} className="hover:text-bone-50">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-3 pt-8 text-xs leading-relaxed text-bone-200/45 md:flex-row md:justify-between">
          <p>© 2026 {BUSINESS.name}. All rights reserved.</p>
          <p className="max-w-2xl md:text-right">
            Prices shown are indicative starting estimates; final quotes depend on size, fabric and finish. Photography via Unsplash.
          </p>
        </div>
      </div>
    </footer>
  );
}
