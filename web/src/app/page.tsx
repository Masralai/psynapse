import { NavPill } from "@/components/landing/NavPill";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteMotion } from "@/components/site/SiteMotion";
import { Hero } from "@/components/site/Hero";
import { FactsStrip } from "@/components/site/FactsStrip";
import { TourSection } from "@/components/site/TourSection";
import { PrivacySection } from "@/components/site/PrivacySection";
import { HostSection } from "@/components/site/HostSection";
import { ClosingCta } from "@/components/site/ClosingCta";

export default function LandingPage() {
  return (
    <div className="site-root min-h-[100dvh] bg-room text-[16px] leading-[1.65] text-copy">
      <SiteMotion />
      <NavPill />
      <main id="main">
        <Hero />
        <div className="mx-auto max-w-[1000px] px-6">
          <FactsStrip />
          <TourSection />
          <PrivacySection />
          <HostSection />
          <ClosingCta />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
