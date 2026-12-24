import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  AppBulletList,
  appCardClassName,
  AppPageShell,
} from "@/components/app-placeholder";

export const metadata: Metadata = {
  title: "Profile",
};

const personaCategories = [
  "Identity and Background",
  "Writing Style",
  "Content Interests",
  "Preferences and Restrictions",
  "Audience and Goals",
  "Learned Behaviour",
] as const;

export default async function ProfilePage() {
  const user = await getCurrentUser();

  return (
    <AppPageShell
      title="Profile"
      intro="Your personal information, AI Persona, brand identity and connected social accounts live here. Settings is a separate destination."
    >
      <section
        data-app-card
        id="connected-accounts"
        className={`${appCardClassName} scroll-mt-20`}
      >
        <h2 className="text-base font-semibold">Account</h2>
        {user ? (
          <>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {user.username ? `@${user.username}` : "Signed in"} · {user.email}
            </p>
            <form action="/api/auth/logout" method="post" className="mt-4">
              <button
                type="submit"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[rgba(15,10,40,0.12)] bg-surface px-4 text-sm font-semibold whitespace-nowrap transition-colors hover:border-primary/50"
              >
                <LogOut aria-hidden="true" className="size-4 shrink-0" />
                Log out
              </button>
            </form>
          </>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Log in to manage your profile and Persona.
          </p>
        )}
      </section>

      <section data-app-card className={`${appCardClassName} mt-4`}>
        <h2 className="text-base font-semibold">AI Persona</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          PostKore remembers your preferences across six areas so suggestions
          sound like you. You can inspect, add, edit, correct or delete any
          memory, control automatic learning, review uncertain suggestions
          and reset the Persona at any time. Resetting it never deletes your
          posts, drafts or media.
        </p>
      </section>

      <AppBulletList items={[...personaCategories]} />
    </AppPageShell>
  );
}
