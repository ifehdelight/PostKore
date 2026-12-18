import type { ReactNode } from "react";
import { Reveal } from "@/components/reveal";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";

const platforms: { name: string; icon: ReactNode; body: string }[] = [
  {
    name: "X",
    icon: <XIcon className="size-8 text-foreground" />,
    body: "Posts and multi-post threads — drafted, scheduled, and published with your approval.",
  },
  {
    name: "Instagram Professional",
    icon: <InstagramIcon className="size-9" />,
    body: "For eligible Business and Creator accounts: photos, carousels, and Reels using your own media.",
  },
  {
    name: "LinkedIn",
    icon: <LinkedInIcon className="size-8" />,
    body: "Text, image, multi-image, and link posts for your professional audience.",
  },
  {
    name: "Facebook Pages",
    icon: <FacebookIcon className="size-8" />,
    body: "Manage content for your Facebook Pages — personal profiles are not publishing targets.",
  },
  {
    name: "Threads",
    icon: <ThreadsIcon className="size-8 text-foreground" />,
    body: "Posts and multi-post sequences built from your drafts and media, on your schedule.",
  },
];

export function Platforms() {
  return (
    <section
      id="platforms"
      aria-labelledby="platforms-heading"
      className="scroll-mt-20 border-y border-border bg-surface"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
        <Reveal>
          <h2
            id="platforms-heading"
            className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            Made for the platforms you already use
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            One idea becomes platform-ready versions — each reviewed, edited,
            and approved independently. Support for each platform depends on
            its official API, permissions, and account eligibility, and
            PostKore works within those rules.
          </p>
        </Reveal>
        <Reveal>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {platforms.map((platform) => (
              <li
                key={platform.name}
                className="rounded-[20px] border border-border bg-background p-6 shadow-sm transition-[box-shadow,transform] duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <span aria-hidden="true" className="block">
                  {platform.icon}
                </span>
                <h3 className="mt-5 text-lg font-semibold">{platform.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {platform.body}
                </p>
              </li>
            ))}
            <li className="rounded-[20px] bg-primary p-6 text-primary-foreground shadow-md sm:col-span-2 lg:col-span-1">
              <h3 className="text-lg font-semibold">GitHub, GitLab &amp; Google Drive</h3>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">
                Connect these as sources, not destinations: project activity
                for content ideas from repositories you choose, and media
                import from Drive.
              </p>
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
