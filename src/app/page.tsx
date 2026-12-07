import { PendulumHero } from "@/components/hero/pendulum-hero";
import { LiquidTabBar } from "@/components/nav/liquid-tab-bar";
import { MarqueeRibbon } from "@/components/sections/marquee-ribbon";
import { ShowroomCatalog } from "@/components/sections/showroom-catalog";
import { FrostedLookbook } from "@/components/sections/frosted-lookbook";
import { SwatchBelt } from "@/components/sections/swatch-belt";
import { Craft } from "@/components/sections/craft";
import { WhyBento } from "@/components/sections/why-bento";
import { Visit } from "@/components/sections/visit";
import { FinalCta } from "@/components/sections/final-cta";
import { SiteFooter } from "@/components/sections/site-footer";
import { Concierge } from "@/components/chat/concierge";

export default function Home() {
  return (
    <>
      <main>
        <PendulumHero />
        <MarqueeRibbon />
        <ShowroomCatalog />
        <FrostedLookbook />
        <SwatchBelt />
        <Craft />
        <WhyBento />
        <Visit />
        <FinalCta />
      </main>
      <SiteFooter />
      <LiquidTabBar />
      <Concierge />
    </>
  );
}
