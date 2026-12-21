import { Capabilities } from "@/components/capabilities";
import { Faq } from "@/components/faq";
import { FinalCta } from "@/components/final-cta";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { Platforms } from "@/components/platforms";
import { PricingSection } from "@/components/pricing-section";

export default function HomePage() {
  return (
    <main id="main-content" className="flex-1">
      <Hero />
      <HowItWorks />
      <Capabilities />
      <Platforms />
      <PricingSection />
      <Faq />
      <FinalCta />
    </main>
  );
}
