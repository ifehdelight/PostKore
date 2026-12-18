import { MotionEntrance } from "@/components/motion-entrance";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16 sm:py-24">
      <MotionEntrance>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          PostKore
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          AI-powered social media management.
        </p>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Frontend foundation scaffold — Motion, theming, and design tokens
          are set up. Product pages come next.
        </p>
      </MotionEntrance>
    </main>
  );
}
