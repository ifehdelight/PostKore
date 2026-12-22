import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }
  if (!user.username) {
    redirect("/onboarding/username");
  }

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-8 sm:py-16">
        <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          @{user.username}
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Dashboard
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Signed in as {user.email}. Your workspace is coming next.
        </p>
        <div className="mt-8 rounded-3xl border border-black/5 bg-surface p-6 shadow-none dark:border-white/10 sm:p-8">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Calendar, Create, Library and Analytics will live here. For now,
            explore how PostKore works on the homepage.
          </p>
          <Link
            href="/#how-it-works"
            className="mt-5 inline-flex h-11 items-center rounded-full border border-border bg-background px-5 text-sm font-semibold whitespace-nowrap transition-colors hover:border-primary/50"
          >
            See how it works
          </Link>
        </div>
      </div>
    </main>
  );
}
