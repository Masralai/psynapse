"use client";
import AnimatedContent from '../components/ui/AnimatedContent'
import { NavPill } from "@/components/landing/NavPill";
import { Hero } from "@/components/landing/Hero";
import { ProductMockup } from "@/components/landing/ProductMockup";
import { CommandPaletteDemo } from "@/components/landing/CommandPaletteDemo";
import { CitationsDemo } from "@/components/landing/CitationsDemo";
import { SourceCarousel } from "@/components/landing/SourceCarousel";
import { ResearchChatMock } from "@/components/landing/ResearchChatMock";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import { Principles } from "@/components/landing/Principles";
import { RunItYourWay } from "@/components/landing/RunItYourWay";
import { DeveloperGrid } from "@/components/landing/DeveloperGrid";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { Grain } from "@/components/atmosphere/Grain";
import { useSmoothScroll } from "@/lib/smooth-scroll";

export default function LandingPage() {
  useSmoothScroll(true);

  return (
    <main id="main" className="relative">
      <Grain />
      <NavPill />
      <AnimatedContent
        distance={100}
        direction="vertical"
        duration={0.8}
        ease="power3.out"
        blur={0.5}
        stagger={0.08}
        threshold={0.1}
      >
      <Hero mockup={<ProductMockup />} />
      <CommandPaletteDemo />
      <CitationsDemo />
      <SourceCarousel />
      <ResearchChatMock />
      <ScrollReveal />
      <Principles />
      <RunItYourWay />
      {/* <DeveloperGrid /> */}
      <FinalCTA />
      <SiteFooter />
      </AnimatedContent>
    </main>
  );
}
