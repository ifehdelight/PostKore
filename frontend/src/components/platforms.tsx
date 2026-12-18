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
    body: "Social publishing destination",
  },
  {
    name: "Instagram Professional",
    icon: <InstagramIcon className="size-9" />,
    body: "Business and Creator accounts",
  },
  {
    name: "LinkedIn",
    icon: <LinkedInIcon className="size-8" />,
    body: "Social publishing destination",
  },
  {
    name: "Facebook Pages",
    icon: <FacebookIcon className="size-8" />,
    body: "Pages, not personal profiles",
  },
  {
    name: "Threads",
    icon: <ThreadsIcon className="size-8 text-foreground" />,
    body: "Social publishing destination",
  },
];

export function Platforms() {
  return (
    <section
      id="platforms"
      aria-labelledby="platforms-heading"
      className="scroll-mt-20 border-b border-border bg-surface"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <div className="grid gap-5 md:grid-cols-[0.85fr_1.15fr] md:items-end">
            <h2
              id="platforms-heading"
              className="max-w-[13ch] text-3xl font-semibold tracking-[-0.045em] text-balance sm:text-4xl"
            >
              One place for your social plans.
            </h2>
            <p className="max-w-xl text-base leading-7 text-muted-foreground md:justify-self-end sm:text-lg sm:leading-8">
              PostKore is designed around the platforms you use. Available
              actions depend on each platform&apos;s current API, permissions,
              and account eligibility.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <ul className="mt-12 grid gap-x-8 gap-y-7 border-y border-border py-8 sm:grid-cols-2 lg:grid-cols-5">
            {platforms.map((platform) => (
              <li
                key={platform.name}
                className="flex items-center gap-4"
              >
                <span
                  aria-hidden="true"
                  className="grid size-12 shrink-0 place-items-center rounded-2xl border border-border bg-background"
                >
                  {platform.icon}
                </span>
                <div>
                  <h3 className="text-sm font-semibold leading-5">{platform.name}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {platform.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-3xl text-sm leading-6 text-muted-foreground">
            GitHub and GitLab are optional read-only sources for content
            inspiration. Google Drive is a source for importing media. None of
            these are publishing destinations.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
