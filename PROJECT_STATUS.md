# PostKore — Project Status

_Last updated: 2026-12-18_

## Current phase

Phase 0 — Frontend foundation and public site

## Current milestone

Premium light-first landing-page redesign and visual QA on `redesign/premium-light-theme`

## Chunk plan

1. **Frontend foundation scaffold + Motion (current)**
   - Next.js App Router + TypeScript + Tailwind CSS in `frontend/` (npm).
   - Install `motion` only (Motion for React, formerly Framer Motion); import from `motion/react`. Do not install `framer-motion`.
   - Inter typography, primary `#6C4DFF`, light/dark token foundation, `prefers-reduced-motion` respected.
   - No product pages, landing sections, authentication, or fake claims in this chunk.
2. Landing page sections, built and reviewed in pieces (per `docs/03-frontend-specification.md` §4).
3. Subsequent frontend/backend chunks per `docs/11-development-workflow.md`.

## Completed work

- Project skills copied into `.opencode/skills/`: `frontend-design`, `web-design-guidelines`, `vercel-react-best-practices` (verified identical to sources, skill loads resolve to `.opencode/skills/`).
- `docs/` verified intact after the skill copy (16,368 lines, timestamps unchanged).
- Chunk 1 complete: Next.js 16 App Router + React 19 + TypeScript + Tailwind v4 scaffold in `frontend/` (npm), `motion@15.0.3` installed and imported from `motion/react` (no direct `framer-motion` dependency; it exists only as Motion's own transitive package). Inter self-hosted via `@fontsource-variable/inter`, primary `#6C4DFF`, light/dark CSS-variable tokens, `MotionConfig reducedMotion="user"` plus CSS `prefers-reduced-motion` guard, theme toggle with stored preference.
  - Verified: `npm run typecheck` passes; `npm run build` passes (webpack — Turbopack has no android/arm64 native binding); production server served `/` with HTTP 200 and the built CSS contains the primary token, reduced-motion guard, and Inter Variable.

- Landing header chunk: `SiteHeader` (brand, Log in, primary Sign up, theme toggle; sticky, responsive) extracted to `frontend/src/components/site-header.tsx`, with minimal `/login` and `/signup` placeholder routes so the header links work. Verified: typecheck + build pass; `/`, `/login`, `/signup` all serve HTTP 200 with correct hrefs/labels. Committed and pushed as `89bd216`.
- Landing hero chunk: headline/supporting copy (no invented claims, counts, or testimonials), primary Sign up CTA to `/signup`, Log in link, and the agreed visual — glossy primary “P” tile with X/Instagram/LinkedIn/Facebook/Threads icons on orbital rings, slow counter-rotating orbit via Motion (`motion/react`), decorative layer `aria-hidden`, reduced-motion handled by `MotionConfig`. Verified: typecheck + build pass; `/` serves HTTP 200 with hero heading/CTAs and no scaffold placeholder text.

- How-it-works chunk: product-explanation section presenting the confirmed workflow (Idea → Generate/Improve → Edit/Preview → Approve → Schedule/Publish → Analyse/Improve) as five numbered steps with the “nothing published without your approval” principle, plus a reusable scroll `Reveal` (Motion, `whileInView`, reduced-motion safe). Verified: typecheck + build pass; `/` serves HTTP 200 with the section (`#how-it-works`), all five steps, and the hero intact.

- Brand-logo correction chunk: replaced the fabricated letter “P” tiles with the real PostKore app-icon asset (`frontend/public/brand/app-icons/icon-192.png` in the header, `icon-512.png` as the hero centre tile, clipped `rounded-[24%]` since the PNGs have opaque black corners), and wired the assets as favicon/apple-touch icons in metadata. Verified: typecheck + build pass; `/` serves HTTP 200 with both logo images and icon links in the HTML.

- Header redesign chunk: real primary navigation (How it works / Capabilities / Platforms / FAQ with animated underlines), accessible mobile menu (Motion height animation, Escape closes), 40px real logo lockup, redesigned buttons (12px radius scale, hover lift/shadow, pressed scale, arrow micro-interaction) per `docs/02` §§5–6, scroll-elevated sticky bar, and **light mode as the default theme** (dark only on stored user choice).

- Hero redesign chunk: larger display type with staggered copy entrances, brand-coloured official-style platform marks (shared `platform-icons`: X, Instagram gradient, Facebook, LinkedIn, Threads), two-ring orbit with counter-rotated icons plus per-icon float, pointer-parallax 3D tilt on the real logo tile (disabled under reduced motion), dotted/glow backdrop, and redesigned CTAs (primary “Sign up free” with arrow/lift, secondary “See how it works”). Verified: typecheck + build pass; `/` serves HTTP 200 with all hero elements present.

- Capabilities chunk: editorial sticky-heading + divided feature rows (creation modes, controllable AI Persona, Calendar planning, Library/media, independent per-platform publishing, performance learning), copy grounded in Blueprint §§3/6/7. Verified: typecheck + build pass, section present in prerendered HTML.

- Platforms chunk: launch-platform cards (X, Instagram Professional, LinkedIn, Facebook Pages, Threads) with brand marks, official-API/permission caveat, and GitHub/GitLab/Drive correctly framed as sources rather than publishing destinations. Verified: typecheck + build pass, section present in prerendered HTML.

- FAQ chunk: accessible accordion (real buttons, `aria-expanded`/`aria-controls`, labelled regions, Motion height) answering only from confirmed rules (approval-before-publishing, review/edit control, AI Persona control, optional account connection) — no pricing/analytics promises. Verified: typecheck + build pass, section present in prerendered HTML.

- Final-CTA chunk: primary-violet panel with real logo, confidence/approval copy, and Sign up free / Log in actions. Verified: typecheck + build pass.

- Footer chunk: brand lockup, section/account navigation, and approval-principle sign-off. With this, the full `docs/03` §4 landing sequence exists (header → hero → how it works → capabilities → platforms → FAQ → final CTA → footer) and every header/footer anchor resolves. Verified: typecheck + build pass; `/`, `/login`, `/signup` serve HTTP 200 with all section ids present.

- Premium landing-page redesign: added a documented three-layer light/dark token palette, wider editorial layout, approval-first hero, writing-workspace example, reduced repeated card treatment, and clearer platform/API caveats. Kept Inter, the approved violet, brand mark/orbit, and existing section sequence; added skip navigation and explicit theme labels. Updated the product, design, and frontend specs to record proposed neutral values, light-default behavior, and the Motion package/import.
  - Verified: typecheck and production build pass; production preview returns HTTP 200 with no browser console errors. Checked default-light and persisted dark/light toggle, FAQ expansion, mobile menu/Escape behavior, WCAG AA text/button contrast, and no horizontal overflow at 320px and 390px.

- Header v3 (agreed with owner): clean centred-nav layout on the pulled premium-token system — 80px solid bar, 44px real logo lockup, standard marketing nav (Features / How it works / Pricing / FAQ) visible from `lg`, scrollspy active underlines, ghost theme toggle, mobile menu retained. CTA wording standardised on “Sign up”. Verified: typecheck + build pass, new nav present in prerendered HTML. Note: `#pricing` section is the next chunk (nav link already points to it).

- Header spacing fix (v4): after owner feedback that logo/nav/theme-toggle were crowding each other, restyled following Resend/Vercel/Tokenaires patterns — slimmer 72px bar, smaller 36px logo lockup, centre nav as its own bordered pill capsule with text-roll hover and active-pill scrollspy, pill actions/theme-toggle, and explicit inter-cluster gaps. Verified: typecheck + build pass.

- Header floating-plate rebuild (v5): Slashspace-style sticky plate that is transparent at the top and materialises as a blurred, bordered, rounded-20px plate on scroll (or when the mobile menu opens); 64px inner bar with guaranteed cluster gaps (`gap-5 lg:gap-8`, plate padding `px-4 sm:px-5`), Tokenaires pill-capsule centre nav retained with scrollspy, Log in only from `md` and Sign up from 480px so tablet/mobile clusters cannot crowd, mobile panel restyled as a matching floating card. Verified: typecheck + build pass; served `/` HTML contains the plate/capsule/nav states.

- Slim floating navbar (v6, owner spec): floating plate retained but tightened to 52px mobile / 56px desktop total (`mt-2` + `h-11/sm:h-12`, `rounded-full`), edge-hugging `px-2.5/sm:px-3` with no max-width wrapper, 32px logo with `gap-2`, right cluster ordered Log in (`lg+` only) → theme toggle (`size-9`, `gap-2`) → Sign Up (`h-9`, `px-3.5`, `whitespace-nowrap`, `/signup`). Hamburger menu completely removed (button, panel, state, Escape handler, unused `motion` imports — verified by grep and served HTML). Pricing added to footer links so mobile retains that path; `scroll-padding-top` trimmed to 3.5rem. Verified: typecheck + build pass.

- Header height correction (v7): owner approved raising the over-reduced bar to exactly **60px total** (`mt-3` 12px + plate `h-12` 48px at all widths) and restoring the v5 floating-plate look on scroll (`rounded-[20px]`, border, `bg-surface/85`, blur, shadow; transparent at top). Logo restored to 36px; tight edge padding, slim capsule, Sign Up at far right, and hamburger removal all retained. `scroll-padding-top` → 3.75rem (60px). Verified: typecheck + build pass, served HTML contains the 60px plate states.

- Header breathing-room fix (v8): floating plate now has space on all sides when floating — top `mt-3` (12px), sides container `px-3` mobile / `sm:px-6` desktop, bottom `pb-2` (8px transparent gap under the plate while scrolling); total footprint 68px (12 + 48 plate + 8), `scroll-padding-top` → 4.25rem to match. Sign Up reduced per owner feedback to `h-8`, `px-2.5/sm:px-3`, `text-[13px]` with 14px arrow; Log in matched (`h-8`, 13px, desktop only) and theme toggle reduced to `size-8` so the right cluster aligns. Wordmark `text-base` on mobile for the 320px budget. Verified: typecheck + build pass, served HTML contains the new spacing/button classes.

- Header tint fix (v9, header only): scrolled floating plate changed from near-white `bg-surface/85` to violet-tinted glass `bg-surface-accent/85` (`#F4F1FF` light / `#29233D` dark) with `border-primary/25` and violet shadow `rgba(108,77,255,0.18)`; inner capsule and theme toggle flipped to `bg-surface` with `border-primary/20` so they pop on the tinted plate, active capsule pill inverted to `bg-surface-muted`, Log in hover → `bg-surface`. Page/hero backgrounds untouched per owner scope. Verified: typecheck + build pass; tinted classes confirmed in built JS/CSS (scrolled state is client-applied).

- Header midway tint + top margin (v10): owner asked for the tint midway between v8 (white plate) and v9 (violet plate) — new `--surface-accent-soft` token (`#FAF8FF` light / `#231E31` dark, the midpoint of surface/accent), plate border `primary/15`, shadow `rgba(66,48,145,0.14)`, capsule/toggle borders `primary/10`. Top margin halved `mt-3` (12px) → `mt-1.5` (6px); total footprint 62px (6 + 48 plate + 8 bottom), `scroll-padding-top` → 3.875rem. Verified: typecheck + build pass, midway classes/token in built bundles, served HTML shows `mt-1.5`.

- Header side margins halved (v11): owner applied the same halving to left/right floating insets — container `px-3` (12px) → `px-1.5` (6px) mobile and `sm:px-6` (24px) → `sm:px-3` (12px) desktop. Plate, tint, heights unchanged (top 6px, plate 48px, bottom 8px; 62px total). Verified: typecheck + build pass, served HTML contains `px-1.5` and `mt-1.5`.

- Hero rebuild (agreed with owner): headline “Write once. Sound like you, everywhere.” (pill badge removed), category/approval sub-headline, CTA standardised to “Sign up” (hero + final CTA; “Start for free” removed everywhere), and the orbit visual replaced by a living workspace demo (`hero-demo.tsx`) — browser-framed Create workspace looping Idea → AI Draft → Platform Preview → Approve/Schedule with Post Route progress segments, Pause demo control, and a static Approved state under reduced motion. `hero-visual.tsx` deleted. Verified: typecheck + build pass; served `/` contains the new headline, Sign up CTA, and demo controls/labels, with old headline/badge/CTA text gone.

- Hero centring pass: layout changed to centred copy over a centred demo (`max-w-3xl`), headline reduced to `text-4xl/sm:text-5xl/lg:text-6xl`, “you” italicised with real Inter italic faces imported, hyphenated wording removed (“AI-powered” → “uses AI…”) plus `hyphens-none` on the H1. Verified: typecheck + build pass, served HTML contains the italic/centred/smaller headline and no “AI-powered”.

- Background/looks pass (warm paper canvas): light neutral tokens warmed (`#FCFBFF`→`#FBFAF8` background, `#F5F3F9`→`#F4F2EE` muted, `#E9E6F0`→`#E8E3DC` borders, ink `#191423`→`#211D26`, secondary `#625F70`→`#6B665E`), hero softened texture strengthened (corner glows 12%/7% → 18%/10%, new centred glow behind the demo, faint violet dot grid at the top fading out), browser `themeColor` matched, and `docs/02` §2.2 updated to the warm values. Dark tokens unchanged. Verified: typecheck + build pass, warm tokens in built CSS, dot-grid/glow classes in served HTML.

- Hero login line removed at owner request (“Already using PostKore? Log in” deleted from `hero.tsx`; Log in remains in header at `lg+` and in the footer). Verified: typecheck + build pass, text absent from source.

- Typo/consistency pass + hero button reduction: full landing copy scanned (no misspellings or doubled words found; British spellings “organise/personalise” match the docs and were kept). Fixed three unspaced em-dashes (`workflow—not`, `detail—and`, `publish—with` → spaced) and polished the demo aria-label. Hero buttons reduced ~20% per owner request: 48px → 38px tall (`h-[38px]`), primary padding 24px → 19px, secondary 20px → 16px, text 16px → 13px, arrows 18px → 14px (final-CTA buttons untouched until that section’s chunk). Verified: typecheck + build pass, no unspaced em-dashes remain in components, served HTML shows the 38px buttons.

- Hero down-arrow fix: “See how it works” icon replaced with the owner-specified clean two-path SVG (`M12 5v14` + `M5 12l7 7 7-7`), 16px, stroke 2, `currentColor`, `shrink-0`; Sign Up arrow matched to 16px/stroke 2. Button now `inline-flex items-center justify-center gap-2 whitespace-nowrap`. No icon library in the project (checked), so inline SVG per spec. Button text/shape/colors/behaviour unchanged. Verified: typecheck + build pass, both arrow paths present in served HTML, old combined path gone.

- Demo 2 (platforms, Symmetry-inspired): added `platform-demo.tsx` at the bottom of the Capabilities section (static writing-workspace article and list untouched) — pastel panel with layered drifting platform cards behind a central preview, interactive platform tabs (`aria-pressed`) that swap the preview format (X thread / Instagram media+caption / LinkedIn article / Facebook page+link / Threads reply), spring Approved stamp, and a calendar strip with Wed 9:00 AM highlighted. Mechanics deliberately differ from Demo 1 (no browser chrome/loop/pause/progress; scroll-arrive + drift + tab-driven). Reduced motion renders static fan with instant swaps. Verified: typecheck + build pass; served `/` contains Demo 2 tabs/calendar/stamp with the static article and Demo 1 intact.

- Navbar/demo mobile fixes: (1) frosted top backing layer added behind the floating plate (`bg-background/70` + blur, opacity tied to scroll state, `pointer-events-none`) so scrolled content can no longer peek through the 6px top gap; (2) tabs row gained `mb-5` and scene `mt-4` removed, Threads fan card nudged down (`top-[13%]`→`16%`) so no pill is covered; (3) Threads icon replaced with the proper filled Threads glyph (Simple Icons path, `currentColor`, `shrink-0`) and tab icons now render monochrome-white when active (Instagram/Facebook/LinkedIn gained `monochrome` variants; colourful icons kept on fan/badge); (4) preview header meta wrapper is `flex-1`, Instagram meta shortened to “Photo post”, badge padding tightened, status line `whitespace-nowrap` at 11px, calendar strip spacing `mt-2`→`mt-4`. Verified: typecheck + build pass; served HTML/bundles contain the backing layer, new Threads path, spacing and nowrap classes.

- Calendar strip fix: 7-day row rebuilt as a single `grid-cols-7 items-stretch` container (`px-1.5 py-2`, `max-w-[480px]`) inside a `px-2/sm:px-3` wrapper with `mt-4` separation from the preview card; Wed 16 tile is now uniform height with all corners rounded and text centred; the 9:00 AM label moved out of the tile into a centred nowrap pill directly underneath the row; panel bottom padding trimmed (`pb-8/sm:pb-10`). Verified: typecheck + build pass, served HTML contains the grid strip and time pill.

- Process section redesign + banner deletion + em-dash sweep: deleted the approval strip below the hero (“Nothing is published…” / “From first idea…”); rebuilt “A thoughtful process, start to finish.” as five large pastel cards (sky/mint/lavender/amber/blue-lilac light tints with deep dark equivalents, faint CSS grid texture, step pills, tilted HTML mockups per card — idea+pills, Persona+draft, editor chips+preview, approved+scheduled, insights+next idea) in a 2-column bento with Card 05 spanning full width, centred header; section `overflow-hidden` guards tilted edges. Replaced every em dash in visible frontend copy with commas (23 occurrences in `frontend/src` across hero-demo, platform-demo, capabilities, faq, footer, layout metadata, login/signup titles, plus 1 in `frontend/README.md`); CSS variables/classes untouched. Verified: typecheck + build pass; grep of `frontend/src` and served HTML shows zero em/en dashes or entities; strip text absent; all five card titles/tints/mockup texts present.

- Capabilities sticky stacking deck: rebuilt “More room to make it yours.” as a pinned frosted header (`sticky top-[62px]`, directly below the 62px navbar) with five opaque pastel cards stacking via per-card sticky offsets (`calc(224px/210px + index*11px)`, z-index 1–5, subtle static scale depth cue 0.98→1.0, diamond-grid texture, tilted HTML mockups per card). No `overflow: hidden` ancestors (verified; only inside cards). Example writing workspace moved below the deck and restyled to the same rounded/grid language (lavender tint wrapper, comparison cards, compact “Original remains available” pill), above the untouched PlatformDemo. Verified: typecheck + build pass; sticky CSS in built stylesheet, served HTML order is deck → article → platform demo, zero em-dashes.

- Card-pile rebuild (Whot deck): replaced per-card sticky (which failed, cards scrolling under the header) with the pinned-stage absolute pattern — intro heading/subcopy scroll away, then a 400svh track with one sticky stage (`top: var(--nav-h)` = 62px navbar) containing a duplicate pinned title and all 5 cards as absolute layers in one pile. Scroll progress (rAF, passive) drops each card directly on top of the previous with cubic ease, buried cards shift up 10px per level and scale down 0.01 per level, leaving stepped rims in the 40px pile headroom; reduced motion renders the final deck statically. Cards are direct siblings, the deck is not wrapped in any transformed ancestor, `overflow-x: clip` on body, `overflow: hidden` only on the stage and inside cards. Example writing workspace (restyled) follows the track, then PlatformDemo. Verified: typecheck + build pass; whot CSS in built stylesheet, served HTML order track → article → platform demo, zero em-dashes.

- Card-pile smoothness pass: owner reported the deck motion aggressive and the stepped rims/scale obvious. Scroll progress is now dampened (current chases target at 0.14/frame via a settle-stopping rAF loop), drop easing changed to ease-in-out, track lengthened 400svh → 550svh for slower travel, and the per-level burial shift/scale removed so landed cards are perfectly uniform (flush edges, no stepped rims). Verified: typecheck + build pass, built CSS shows the 550svh track, no depth/scale transform code remains.

- Deck viewport/card-width fix: stage now uses `100dvh` (with `100vh` fallback) minus the 62px navbar so it fills the true visible screen on Android Chrome, `padding-bottom: 0` and `overflow-x/y: clip` so rising cards clip only at the real bottom edge instead of at a dead-zone line above a white strip; stage horizontal padding removed (parent container provides it). Pile is now full container width on mobile (`max-width: none`, `margin: 16px auto 20px`) capped at 672px on desktop. Stacking mechanics untouched. Verified: build passes, built CSS contains the dvh/clip/pile rules, served HTML intact.

- Shadow-smear/proportion fix: `.whot-card` box-shadow removed entirely (flat opaque cards, 1px border), stage/pile shadows and backgrounds cleaned to seamless page background, track shortened to 360dvh. JS adapted from owner formula with existing dampened smoothing + ease-in-out retained: `buried = clamp(scaled - i, 0, 2)`, `translate3d(0, enterY + rimY, 0) scale(1 - buried*0.03)`, brightness step (`0.035` light / `0.08` dark per level, `none` when front), z-index by index; reduced motion still renders the final deck statically. Card 05 mockup overlap fixed (insight card moved up-left and narrowed, “Next idea ready” card lowered/right-shrunk so “Steady growth” is fully visible) and mockup zones across cards rebalanced (single mockups centred vertically, layered ones spread) to fill the empty middle. Card width alignment and stacking unchanged. Verified: typecheck + build pass, built CSS shows `box-shadow:none` cards and 360dvh track, served HTML intact with zero em-dashes.

- Platforms diagonal lane showcase: replaced the plain platform list with a single rounded showcase card (lavender surface, faint diagonal grid in the visual zone, overflow clipped strictly inside the card). Upper half runs exactly two parallel lanes angled -30deg moving in opposite directions (seamless duplicated halves, 34s linear loops, reduced-motion off): Lane 1 X/Instagram/GitHub/LinkedIn/Threads/Google Drive/Facebook/GitLab moving left, Lane 2 GitLab/Facebook/Google Drive/Threads/LinkedIn/GitHub/Instagram/X moving right; tiles are crisp white rounded squares (56px mobile, 72px desktop) with proper brand SVGs (GitHub/GitLab/Google Drive added from verified Simple Icons paths; existing X/Threads/Instagram/Facebook/LinkedIn reused, dark marks ink-on-white in both modes). Lanes dissolve via bottom fade into the centred headline, API caveat, and sources note (preserved). Verified: typecheck + build pass, lane/keyframe classes in built CSS, all icon paths and copy in served HTML, zero em-dashes.

- Pricing page (`/pricing`): built per owner spec using docs prices (`docs/03`/`09`: Starter $9, Creator $19, Pro $29 monthly; credits 100/400/1,000 provisional, labelled as such). Compact centred hero, Monthly/Yearly pill toggle (`aria-pressed`, Yearly shows editable `Save [X]%` placeholder pill because the docs contain no yearly discount; yearly amounts are 12x monthly totals), three tinted cards (Creator highlighted with 1.5px primary border + Most popular badge, cumulative feature lists, CTAs to `/signup?plan=…`), trust/eligibility card, comparison (desktop 4-column table from the docs matrix; mobile collapsible accordions), and closing CTA. No FAQ section. `lucide-react` installed for Check/ArrowRight/ChevronDown. Header/footer Pricing links now point to `/pricing`. Verified: typecheck + build pass (route static), served `/pricing` HTTP 200 with prices/toggle/trust/comparison/CTA present, no FAQ, zero em-dashes.

- Pricing relocated to homepage: owner asked for pricing on the home page instead of a separate route. The standalone `/pricing` page was deleted and its content (tiers + toggle, trust card, comparison table/accordions) moved into a new `PricingSection` placed between Platforms and FAQ on the landing page (the dedicated page’s closing CTA was dropped there because the homepage Final CTA follows the FAQ). Header/footer Pricing links now point to `/#pricing`. Verified: typecheck + build pass with routes `/`, `/login`, `/signup` only; served home HTML order is Platforms → Pricing → FAQ → Final CTA, `/pricing` returns 404, zero em-dashes.

## In progress

- None. Pricing relocation verified, committing it next.

## Pending tasks

- Decide the real yearly discount percentage (toggle currently shows the editable `Save [X]%` placeholder; yearly totals are 12x monthly until then).
- Replace `/login`/`/signup` placeholders with real authentication in a later chunk.

- Git initialised; private remote `ifehdelight/PostKore` created and connected. Initial commit `47d6445` pushed and verified (`main` tracks `origin/main`).

- Owner-requested reversal: the `docs/`/skills gitignore entries were removed and `docs/` plus all skills locations (`.agents/`, `.opencode/`, `skills/`, `data/`, tool-mirror dot-directories, `skills-lock.json`) are re-tracked and pushed again.

## Known issues / blockers

- None for repository/version-control setup.
- Network to npm/Google Fonts is flaky (repeated ETIMEDOUT); installs needed retries. Google Fonts fetch failed at build time, hence self-hosted Inter.

## Latest commit

`bceeca2` — feat(landing): move pricing into homepage between platforms and faq
