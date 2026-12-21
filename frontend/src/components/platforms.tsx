import type { ReactNode } from "react";
import { Reveal } from "@/components/reveal";
import {
  FacebookIcon,
  GitHubIcon,
  GitLabIcon,
  GoogleDriveIcon,
  InstagramIcon,
  LinkedInIcon,
  ThreadsIcon,
  XIcon,
} from "@/components/platform-icons";

type TileId =
  | "x"
  | "threads"
  | "instagram"
  | "facebook"
  | "linkedin"
  | "github"
  | "gitlab"
  | "googledrive";

const laneOne: TileId[] = [
  "x",
  "instagram",
  "github",
  "linkedin",
  "threads",
  "googledrive",
  "facebook",
  "gitlab",
];

const laneTwo: TileId[] = [
  "gitlab",
  "facebook",
  "googledrive",
  "threads",
  "linkedin",
  "github",
  "instagram",
  "x",
];

function renderTileIcon(id: TileId): ReactNode {
  switch (id) {
    case "instagram":
      return <InstagramIcon className="size-7 sm:size-8" />;
    case "facebook":
      return <FacebookIcon className="size-7 sm:size-8" />;
    case "linkedin":
      return <LinkedInIcon className="size-7 sm:size-8" />;
    case "github":
      return <GitHubIcon className="size-7 sm:size-8" />;
    case "gitlab":
      return <GitLabIcon className="size-7 sm:size-8" />;
    case "googledrive":
      return <GoogleDriveIcon className="size-7 sm:size-8" />;
    case "threads":
      return <ThreadsIcon className="size-7 sm:size-8" />;
    default:
      return <XIcon className="size-7 sm:size-8" />;
  }
}

function TileLane({ ids, direction }: { ids: TileId[]; direction: "left" | "right" }) {
  return (
    <div className={`tile-lane tile-lane-${direction}`}>
      {[0, 1].map((half) => (
        <div key={half} className="tile-half">
          {ids.map((id) => (
            <span
              key={`${id}-${half}`}
              className="grid size-14 shrink-0 place-items-center rounded-2xl border border-black/5 bg-white text-[#211D26] shadow-[0_6px_14px_rgba(15,10,40,0.06)] sm:size-[72px]"
            >
              {renderTileIcon(id)}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Platforms() {
  return (
    <section
      id="platforms"
      aria-labelledby="platforms-heading"
      className="scroll-mt-20 border-b border-border bg-surface"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-black/[0.06] bg-surface-accent dark:border-white/10">
            <p className="sr-only">
              X, Threads, Instagram, Facebook, LinkedIn, GitHub, GitLab and
              Google Drive
            </p>
            <div
              aria-hidden="true"
              className="tile-stage relative h-[240px] overflow-hidden sm:h-[300px]"
            >
              <div className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(0,0,0,0.035)_1px,transparent_1px,transparent_26px)] dark:[background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_26px)]" />
              <div className="tile-angled-wrap">
                <TileLane ids={laneOne} direction="left" />
                <TileLane ids={laneTwo} direction="right" />
              </div>
              <div className="tile-fade-bottom" />
            </div>
            <div className="relative z-10 px-5 pb-10 text-center sm:px-8 sm:pb-12">
              <h2
                id="platforms-heading"
                className="text-3xl font-semibold tracking-[-0.045em] text-balance sm:text-4xl"
              >
                One place for your social plans.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                PostKore is designed around the platforms you use. Available
                actions depend on each platform&apos;s current API,
                permissions, and account eligibility.
              </p>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                GitHub and GitLab are optional read-only sources for content
                inspiration. Google Drive is a source for importing media.
                None of these are publishing destinations.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
