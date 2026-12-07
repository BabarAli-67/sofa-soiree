import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope, Pinyon_Script } from "next/font/google";
import { Preloader } from "@/components/preloader";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { BUSINESS, FULL_ADDRESS } from "@/lib/business";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sofa Soirée — Luxury Home Furniture in Johar Town, Lahore",
  description:
    "Bespoke beds, sofa sets, L-shape sofas, dining sets, lounge chairs and coffee tables, handcrafted in Lahore. Visit the Sofa Soirée showroom on PIA Main Boulevard, Johar Town — open daily until 11 PM. 5.0★ on Google.",
  keywords: [
    "luxury furniture Lahore",
    "custom furniture Lahore",
    "bed sets Lahore",
    "dining table Lahore",
    "sofa sets Lahore",
    "L shape sofa Lahore",
    "furniture showroom Johar Town",
    "Sofa Soiree",
  ],
  openGraph: {
    title: "Sofa Soirée — Luxury & Affordable Home Furniture, Lahore",
    description: "Handcrafted beds, sofas and dining sets, made to measure at factory-direct prices. Johar Town showroom, open daily till 11 PM.",
    type: "website",
    locale: "en_PK",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#072925",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FurnitureStore",
  name: BUSINESS.name,
  description: BUSINESS.positioning,
  telephone: BUSINESS.phoneIntl,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${BUSINESS.address.street}, ${BUSINESS.address.area}`,
    addressLocality: BUSINESS.address.city,
    postalCode: BUSINESS.address.postalCode,
    addressCountry: "PK",
  },
  sameAs: [BUSINESS.instagramUrl],
  areaServed: "Lahore",
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(FULL_ADDRESS)}`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodoni.variable} ${manrope.variable} ${pinyon.variable} antialiased`}>
      <head>
        <noscript>
          <style>{"#preloader{display:none!important}"}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <Preloader />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
