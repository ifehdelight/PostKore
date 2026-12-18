import { Capabilities } from "@/components/capabilities";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <HowItWorks />
      <Capabilities />
    </main>
  );
}
