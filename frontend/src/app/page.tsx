import { Capabilities } from "@/components/capabilities";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { Platforms } from "@/components/platforms";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <HowItWorks />
      <Capabilities />
      <Platforms />
    </main>
  );
}
