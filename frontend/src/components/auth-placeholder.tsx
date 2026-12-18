import Link from "next/link";

export function AuthPlaceholder({ title }: { title: string }) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Authentication is coming soon.
      </p>
      <p className="mt-6">
        <Link href="/" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Back to home
        </Link>
      </p>
    </main>
  );
}
