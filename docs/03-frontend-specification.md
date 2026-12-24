
# 03 --- Frontend Specification

**Product:** PostKore\
**Document status:** Working specification\
**Last updated:** 21 November 2026\
**Source of truth:** This Markdown document, together with the approved
Project Blueprint and Design System.

------------------------------------------------------------------------

## 1. Purpose

This document defines the frontend scope, screens, major components,
user interactions, interface states, and acceptance criteria for
PostKore.

It translates the approved product and design direction into an
implementation guide for the frontend agent.

It does not define the backend database schema or final API
request/response formats. Those belong in the Backend Architecture and
API Contracts documents.

### Decision labels

-   **Confirmed:** A product or design decision already agreed.
-   **Proposed:** A practical implementation recommendation that still
    needs approval.
-   **Unresolved:** A decision that must be made before the affected
    feature is implemented.
-   **External verification:** A requirement that depends on current
    third-party platform or provider capabilities.

------------------------------------------------------------------------

## 2. Frontend technology

### Confirmed direction

-   Next.js
-   React
-   TypeScript
-   Tailwind CSS
-   shadcn/ui
-   Motion for React (`motion`, imported from `motion/react`)
-   Progressive Web App (PWA)
-   Responsive layouts, including mobile-first workspace interactions
-   Full light and dark themes
-   Inter typography
-   Primary brand colour: `#6C4DFF`

### Proposed implementation principles

1.  Use reusable components rather than duplicating page-specific UI.
2.  Keep page composition separate from reusable interface components.
3.  Keep API communication in a dedicated frontend data-access layer.
4.  Keep authentication state and user identity handling centralised.
5.  Keep form validation schemas reusable, while treating backend
    validation as authoritative.
6.  Avoid putting business rules, secret keys, or provider credentials
    in the browser.
7.  Use server components and client components intentionally; only add
    client-side behaviour where interaction requires it.
8.  Keep loading, empty, success, and error states explicit.
9.  Use accessible semantic HTML and keyboard-operable controls.
10. Do not create fake analytics, fake account connections, or
    misleading success states.

The exact state-management and data-fetching libraries remain
unresolved. Select them based on actual application needs rather than
adding dependencies by default.

------------------------------------------------------------------------

## 3. Application structure

PostKore has two main frontend areas:

1.  **Public website** --- landing and public information pages.
2.  **Authenticated application** --- onboarding and the main workspace.

### Proposed route map

```text
/
├── /login
├── /signup
├── /verify-email
├── /forgot-password
├── /reset-password
├── /onboarding
└── /app
    ├── /home
    ├── /calendar
    ├── /create
    ├── /library
    ├── /profile
    └── /settings
```

This is a proposed route structure, not a requirement to use these exact
URL paths. Route names may be adjusted while preserving the agreed
navigation and user experience.

### Navigation

**Confirmed bottom navigation:**

`Home | Calendar | Create | Library | Profile`

-   Create is the prominent central action.
-   Settings is accessed separately from Profile.
-   Navigation must work on mobile and desktop.
-   The active destination must be visually clear.
-   Navigation must not obscure page content or important actions.

**Proposed desktop behaviour:** Use a persistent sidebar or an
equivalent desktop navigation layout while retaining the same
destinations. The exact desktop arrangement is a visual implementation
decision.

------------------------------------------------------------------------

## 4. Public landing page

### Purpose

Explain what PostKore does, communicate its value, and guide visitors
towards account creation.

### Confirmed content direction

-   Clear product positioning: AI-powered social media management.
-   No fake testimonials.
-   No invented user counts or performance claims.
-   Search-engine-friendly page structure.
-   Consistent PostKore brand identity.
-   Clear primary call to action.

### Proposed component sequence

The landing page should be implemented and reviewed in this order:

1.  Header
2.  Hero section
3.  Product explanation / how it works
4.  Core capabilities
5.  Platform support section
6.  FAQ
7.  Final call to action
8.  Footer

This sequence is a proposed content structure. Copy and final section
order can be refined during implementation.

### Header

Expected elements: - PostKore logo and brand mark. - Public navigation
links, where needed. - Login action. - Primary sign-up action.

Acceptance criteria: - Responsive at mobile, tablet, and desktop
widths. - Navigation links work. - Sign-up and login actions lead to the
correct routes. - Header spacing and visual hierarchy follow the Design
System.

### Hero

Confirmed visual direction: - Strong product headline and concise
supporting explanation. - Primary call to action. - Floating glossy,
dimensional purple "P" tile. - Recognisable social-platform icons
arranged around the mark on curved orbital paths. - Layered assets and
frontend animation rather than a flat dashboard screenshot.

Acceptance criteria: - Hero communicates the product without requiring
users to understand the illustration. - Text remains readable at every
supported viewport. - Decorative animation does not block interaction or
cause excessive movement. - Reduced-motion preferences are respected. -
No unsupported product claims are introduced.

### FAQ section

**Proposed landing-page section.** Include an FAQ section after the
platform support section and before the final call to action. Its
purpose is to answer the questions most likely to prevent a visitor from
understanding PostKore or feeling confident enough to sign up.

**Proposed questions/topics for the first version:**

1.  What is PostKore?
2.  Which social platforms can I connect to PostKore?
3.  Does PostKore publish content automatically?
4.  How does the AI Persona personalise my content?
5.  Can I review and edit AI-generated content before publishing?
6.  Do I need to connect a social account to use PostKore?
7.  What is included in each PostKore plan?
8.  How do AI generation credits work?
9.  Is there a free trial?
10. How does PostKore handle subscriptions and payments?
11. What analytics can PostKore show me?
12. How does PostKore handle my connected accounts and data?

These are proposed question topics, not final approved marketing copy.
Write concise answers using the confirmed product, monetisation, and
security specifications. Where a detail remains unresolved or depends on
an external platform API, do not guess or make a promise; leave the
answer out until it is verified.

**Interaction and accessibility requirements:**

-   Use an accessible accordion or equivalent expandable FAQ pattern.
-   Each question must be a real button with an accessible name and
    correctly exposed expanded/collapsed state.
-   Support keyboard operation and visible focus states.
-   Keep answers concise, readable, and usable on mobile and desktop.
-   Do not use FAQ answers to introduce features that are not in the
    approved product scope.
-   Do not make unsupported claims about platform capabilities,
    security, analytics, pricing, or performance.

### Remaining landing-page decisions

-   Final headline and supporting copy.
-   Exact public navigation links.
-   Final section copy and order.
-   Final FAQ answers and approved wording.
-   Whether pricing is displayed on the landing page at launch.

------------------------------------------------------------------------

## Pricing page and plan selection

**Proposed structure based on the current monetisation direction.**

The public pricing page should present only the three paid plans. Do not
display Free as a fourth pricing card. Account registration remains
free; the Free experience is the default experience for users who do not
have an active paid subscription.

### Pricing cards

Display these plans and monthly reference prices:

| Plan | Monthly reference price | Proposed monthly AI credits |
|---|---:|---:|
| Starter | $9 | 100 |
| Creator | $19 | 400 |
| Pro | $29 | 1,000 |

The credit quantities are provisional and must not be represented as
financially final until actual AI inference and infrastructure costs
have been measured.

Each card must clearly communicate: - Plan name and monthly price. - AI
generation credit allowance. - Who the plan is intended for. - Included
features. - Trial availability and duration, if the trial offer is
approved. - A clear plan-selection action.

### Feature comparison

| Feature | Starter | Creator | Pro |
|---|---|---|---|
| Social account management | Included | Included | Included |
| Content calendar | Included | Included | Included |
| Manual content creation | Included | Included | Included |
| Draft management | Included | Included | Included |
| Scheduling and publishing | Included | Included | Included |
| Media Library | Included | Included | Included |
| AI generation credits | 100/month (provisional) | 400/month (provisional) | 1,000/month (provisional) |
| AI writing assistance | Included | Included | Included |
| AI Persona | Basic | Advanced | Advanced |
| Multi-platform campaigns | Not included | Included | Included |
| AI-powered recommendations | Basic | Enhanced | Advanced |
| Performance insights | Basic | Detailed | Advanced |
| Personal learning | Basic | Included | Included |
| Advanced AI capabilities | Not included | Selected capabilities | Full access (scope to be defined) |

Creator's description must explicitly say **Everything in Starter,
plus**. Pro's description must explicitly say **Everything in Creator,
plus**. Avoid repeating the entire lower-tier feature list in each card.

The precise meaning of Basic, Advanced, Enhanced, Detailed, Selected
capabilities and Full access must be defined before implementation. Do
not invent premium features solely to make the higher-priced plan look
more valuable.

### Free experience and trials

-   Registration is free; the pricing page does not need a separate Free
    pricing card.
-   Manual social media management is intended to remain available in
    the permanent Free experience, subject to reasonable product limits
    and external platform restrictions.
-   A seven-day trial is proposed as an offer attached to each paid
    plan, not as a separate fourth plan.
-   The proposed flow lets a user select Starter, Creator or Pro to
    trial.
-   Trial activation should be user-initiated rather than starting
    automatically at signup.
-   Trial credit allowance must be defined separately; do not assume a
    trial receives the entire monthly plan allowance.
-   After the trial, the user is proposed to return to the Free
    experience unless they subscribe.
-   Trial eligibility, payment-card requirement, one-trial policy,
    conversion behaviour and cancellation details remain unresolved.

### Pricing-page messaging

The page may communicate that users can start for free and upgrade when
they need more AI assistance. Do not imply that manual drafting,
organising, scheduling or publishing requires a paid subscription.

### Frontend acceptance criteria

-   Only Starter, Creator and Pro appear as paid pricing cards.
-   Monthly prices and AI credit allowances are visible and easy to
    compare.
-   The credit amounts are labelled as monthly allowances.
-   Creator and Pro use the cumulative "Everything in..." presentation.
-   Trial terms are explicit and do not imply an automatic charge unless
    the final billing flow has been approved.
-   No unsupported or unverified feature claims appear.
-   The page works on mobile and desktop and remains accessible.
-   The UI reflects the actual plan entitlements returned by the
    backend; it must not independently enforce plan permissions.

### Unresolved

-   Final AI credit quantities after cost validation.
-   Exact feature entitlements and account limits per plan.
-   Trial eligibility and payment-card requirement.
-   Trial credit amount and expiry handling.
-   Whether the pricing page displays regional currencies.
-   Final payment provider and checkout integration.

## 5. Authentication screens

Authentication is initially powered by Supabase Auth, behind a
provider-independent frontend/backend boundary.

PostKore owns the authentication interface and user experience.

### Sign-up

Expected fields and actions: - Email. - Password. - Password
confirmation if required by the chosen flow. - Terms/privacy
acknowledgement where legally required. - Submit action. - Link to
login.

Acceptance criteria: - Clear inline validation. - Loading and disabled
states during submission. - Useful error messages that do not expose
sensitive system details. - Clear confirmation that email verification
is required. - No access to the main workspace before the required
verification is complete.

### Login

Expected elements: - Email and password. - Login action. -
Forgot-password link. - Sign-up link. - Google sign-in only if confirmed
for launch.

Acceptance criteria: - Invalid credentials produce a safe,
understandable error. - Submission cannot be accidentally duplicated. -
Successful authentication routes the user appropriately. - Unverified
users are directed to the verification flow.

### Email verification

Expected elements: - Confirmation that a verification email was sent. -
Resend action. - Clear explanation of what to do next. - Expired or
invalid link handling.

### Password recovery

Expected flow: 1. User enters their email. 2. PostKore requests a reset
email. 3. User opens the time-limited reset link. 4. User chooses a new
password. 5. PostKore confirms the result.

Do not reveal whether an arbitrary email address has an account. Use
safe response wording.

### Authentication decisions still unresolved

-   Whether Google sign-in is included at launch.
-   Exact password requirements.
-   Whether password confirmation is used.
-   Final terms/privacy acknowledgement wording.
-   Exact session and device-management interface.

------------------------------------------------------------------------

## 6. Onboarding

### Purpose

Collect the minimum information needed to configure the user's initial
PostKore experience and AI Persona.

### Proposed onboarding sequence

1.  Welcome / introduction.
2.  Basic profile information.
3.  Content interests and goals.
4.  Writing-style and tone preferences.
5.  Preferences and restrictions.
6.  Connect social accounts (optional and skippable).
7.  Review and enter the workspace.

The sequence is proposed and can be simplified after usability review.

### Important behaviour

-   Do not force users to connect a social account before exploring the
    product unless a specific feature genuinely requires one.
-   Explain why information is requested.
-   Allow users to skip optional questions.
-   Do not invent details about the user.
-   Make it possible to edit Persona information later in Profile.
-   Show progress without making onboarding feel unnecessarily long.

### Acceptance criteria

-   Onboarding data is saved safely.
-   Users can resume if they leave partway through, where supported by
    the backend.
-   Optional integration steps can be skipped.
-   The user can review the information used to initialise their
    Persona.

------------------------------------------------------------------------

## 7. Authenticated application shell

The application shell is shared across the main workspace.

### Required elements

-   PostKore brand mark.
-   Current page content area.
-   Primary navigation.
-   User/profile access.
-   Theme support.
-   Notification presentation.
-   Responsive layout.

### Notifications

**Confirmed direction:** - Toast notifications fade away after
approximately 3.5 seconds. - Motion is primarily vertical (Y-axis).

**Implementation guidance:** - Use clear success, information, warning,
and error styles. - Do not communicate critical or persistent
information only through a disappearing toast. - Important failures
should remain visible in the relevant screen. - Avoid stacking so many
notifications that they cover the interface. - Respect reduced-motion
settings.

------------------------------------------------------------------------

## 8. Home

### Purpose

Provide a command centre showing what needs attention and what is
happening across the user's social content.

### Confirmed content areas

-   Quick content creation.
-   Performance overview.
-   Upcoming content.
-   AI recommendations.
-   Recent activity.
-   Recent drafts.

### Proposed component order

1.  Welcome/header area.
2.  Quick-create action.
3.  Performance overview.
4.  Upcoming content.
5.  AI recommendations.
6.  Recent drafts and activity.

### Behaviour

-   Quick-create opens the Create workflow.
-   Upcoming content links to the relevant calendar item or post detail.
-   Performance figures show their platform and last-updated context.
-   AI recommendations must be based on available evidence and should
    not imply certainty.
-   Empty states explain how to get started.
-   Failed analytics retrieval must not be displayed as zero
    performance.

### Analytics freshness

There is no real-time social analytics requirement.

Where metrics are shown: - Display a last-updated timestamp. - Make
unavailable or delayed data clear. - Allow refresh where supported. - Do
not imply that a metric is live when it is periodically retrieved.

------------------------------------------------------------------------

## 9. Calendar

### Purpose

Show and manage planned, scheduled, and published content.

### Confirmed views

-   Month
-   Week
-   Agenda

### Confirmed filtering direction

-   Platform filters.
-   Content-status filters.

### Core interactions

-   Switch between calendar views.
-   Filter by connected platform.
-   Filter by status.
-   Open a content item.
-   Review scheduled content.
-   Access editing or scheduling actions where permitted.
-   Navigate between dates.

### Proposed statuses

The interface may need to represent: - Draft - Awaiting approval -
Scheduled - Publishing - Published - Failed - Cancelled

The final status model must match the backend and publishing workflow.
Do not invent status transitions in the frontend.

### Acceptance criteria

-   Calendar dates and time zones are displayed consistently.
-   Empty dates and empty calendars have useful states.
-   Failed publishing is clearly distinguishable from successful
    publishing.
-   A user can identify the destination platform for each item.
-   Calendar interactions remain usable on narrow screens.

------------------------------------------------------------------------

## 10. Create

### Purpose

The central content creation and publishing workspace.

### Confirmed principle

The user chooses the platform before generation. This prevents
generating content for a platform the user does not intend to use and
avoids unnecessary AI usage.

### Main creation workflows

1.  **Create for me** --- generate content from the user's request.
2.  **Help me write** --- improve user-provided writing while preserving
    its original meaning and intent by default.
3.  **Work with my ideas** --- organise rough or scattered thoughts into
    usable content.

All workflows may use relevant Persona information.

### Proposed interaction sequence

1.  Choose one or more connected target platforms.
2.  Choose a creation workflow.
3.  Enter a topic, prompt, draft, or rough idea.
4.  Configure relevant options.
5.  Generate or improve content.
6.  Review the result.
7.  Edit or request targeted changes.
8.  Preview the platform-specific result.
9.  Save as draft, schedule, or publish after approval.

### Editing requirements

-   Manual editing must be possible.
-   Users can select a sentence or section for targeted AI editing.
-   Targeted edits should preserve unaffected content.
-   Show the difference between original and improved text when
    appropriate.
-   Never silently overwrite the user's writing.
-   AI-generated changes require user review and approval.
-   Manual editing and reformatting of existing generated content do not
    consume AI generation allowance under the current proposed pricing
    model.
-   AI rewrites, alternatives, and new outputs consume allowance
    according to the final usage policy.

### Platform-specific creation

The interface must adapt to the selected platform's supported content
types and formatting requirements.

Examples of platform-specific needs include: - X multi-post threads. -
LinkedIn text, image, multi-image, and link posts. - Facebook Page
posts. - Instagram images, carousels, and user-provided Reels video. -
Threads text sequences, images, and user-provided videos.

**External verification:** The exact publishing formats, limits, media
rules, and scheduling capabilities must be confirmed against each
platform's current official API documentation before implementation is
treated as complete.

### Campaign-based generation

**Confirmed MVP feature.**

Two workflows: 1. Adapt existing content for selected platforms. 2.
Generate platform-specific versions from one idea.

The interface should: - Group all versions under one campaign. -
Preserve the central message, facts, brand identity, and intent. - Allow
each platform version to be reviewed and edited independently. - Require
separate approval before scheduling or publishing each version.

Content Series is deferred to V2 and must not be included in the MVP
scope.

### Preview and approval

-   Show a platform-aware preview.
-   Make the destination account/platform clear.
-   Provide a clear approval step before scheduling or publishing.
-   Never publish automatically.
-   Clearly distinguish Save Draft, Schedule, and Publish actions.

### Media selection

Users should be able to select existing Media Manager assets or upload
new files from Create.

------------------------------------------------------------------------

## 11. Library and Media Manager

### Purpose

Provide one shared place to manage reusable content and media assets.

### Confirmed Library content

-   Saved drafts.
-   Generated content.
-   Reusable content.
-   Media assets.
-   Collections.

### Media Manager capabilities

-   Upload from local device.
-   Import from Google Drive.
-   Use AI-generated images.
-   Reuse previously uploaded assets.
-   Preview images and videos.
-   Search and filter.
-   Sort.
-   Rename and delete.
-   View where an asset is used, where that information is available.

### Upload interactions

-   File picker.
-   Drag and drop where supported.
-   Multiple-file upload.
-   Upload directly from Create.

### Processing states

The interface must represent: - Uploading. - Processing. - Security
scanning. - Ready. - Failed. - Quarantined or blocked.

Do not make an asset available for use before required security checks
have passed.

### Important media rules

-   Media is reusable across posts and platforms.
-   Deleting a post must not automatically delete its media.
-   Deleting media used by scheduled content requires a clear warning
    and safe handling.
-   Google Drive imports are copied into PostKore storage so the
    imported asset remains available if the original file changes or is
    removed.
-   Actual file storage and access control are handled by the backend
    and Supabase Storage.

### Unresolved

-   Exact supported file types and size limits per platform.
-   Whether collections can contain both media and content.
-   Whether bulk delete is included in MVP.
-   Exact asset-usage display and deletion confirmation behaviour.

------------------------------------------------------------------------

## 12. Profile and AI Persona

### Purpose

Allow users to manage their account profile and the information PostKore
uses to personalise content.

### Profile areas

-   Personal information.
-   AI Persona.
-   Brand identity.
-   Connected social platforms.

### Persona categories

1.  Identity and Background.
2.  Writing Style.
3.  Content Interests.
4.  Preferences and Restrictions.
5.  Audience and Goals.
6.  Learned Behaviour.

### Persona management

Users should be able to: - View stored Persona information. - Add
information manually. - Edit information. - Delete individual
memories. - Reset Persona. - Control automatic personal learning. -
Review uncertain memory suggestions. - See the source and confidence of
a memory where available. - See when information was last updated.

### Learning behaviour

-   Persona learns from relevant onboarding information, approved
    content, edits, feedback, and available performance evidence.
-   A single edit must not automatically become a permanent preference.
-   Repeated, reliable, low-risk patterns may be learned automatically.
-   Significant or uncertain changes should be suggested for approval.
-   Performance is evidence of audience response, not proof of the
    user's personal preference.
-   Personal learning and collective learning have separate consent
    controls.

Resetting Persona must not delete posts, drafts, or media.

------------------------------------------------------------------------

## 13. Settings

Settings is separate from the Profile destination.

### Proposed settings groups

-   Account and security.
-   Sessions/devices.
-   Notifications.
-   Appearance and theme.
-   Privacy and learning consent.
-   Subscription and usage.
-   Data export and account deletion.

These groups are a proposed organisation. Exact settings and launch
scope need confirmation.

### Security-related settings

The UI should support backend capabilities for: - Password changes. -
Session/device review. - Revoking sessions where supported. - Signing
out other devices. - Reviewing connected integrations and permissions. -
Disconnecting and reconnecting integrations.

Do not show controls that the backend cannot actually enforce.

### Privacy and learning settings

Provide separate controls for: - Personal Learning. - Collective
Learning.

Explain what each setting means before the user changes it. Reflect the
actual consent and deletion behaviour defined in the Security & Privacy
specification.

------------------------------------------------------------------------

## 14. Connected platform experience

The user should be able to see: - Which social accounts are connected. -
Which platform/account each connection represents. - Connection
status. - Granted permissions/scopes where available. - Whether
reconnection is required. - How to disconnect an account.

The interface must distinguish social publishing connections from
developer integrations.

### Social platforms

-   X
-   LinkedIn
-   Facebook Pages
-   Instagram Professional accounts (Business and Creator)
-   Threads

### Developer integrations

-   GitHub
-   GitLab

GitHub and GitLab are read-only sources for project and activity
information used to suggest content ideas. They are not publishing
destinations.

Google Drive is a media-import source.

**External verification:** OAuth scopes, account eligibility, supported
actions, API limitations, and review requirements must be checked
against current official documentation.

------------------------------------------------------------------------

## 15. Shared interface states

Every major screen and asynchronous component must account for the
following states where applicable.

### Loading

-   Use skeletons or clear progress indicators.
-   Preserve layout to reduce visual movement.
-   Avoid indefinite spinners without explanation.

### Empty

-   Explain why the area is empty.
-   Provide a relevant next action.
-   Do not populate empty states with fake user data presented as real.

### Error

-   Use understandable language.
-   Preserve user-entered content where possible.
-   Provide retry when retry is safe.
-   Do not expose stack traces, tokens, provider secrets, or internal
    implementation details.

### Success

-   Confirm the action that actually succeeded.
-   Do not show success before the backend confirms it.
-   For publishing, distinguish request accepted, publishing in
    progress, and confirmed published status.

### Disabled or unavailable

-   Explain why an action is unavailable where useful.
-   Do not make unsupported platform features appear available.
-   Distinguish missing permissions from temporary service failures.

------------------------------------------------------------------------

## 16. Responsive behaviour and accessibility

### Confirmed direction

-   Mobile-first interaction design.
-   One-handed mobile actions.
-   Light mode only (owner decision superseding the earlier full
    dark-mode direction); no theme toggle or persisted preference.
-   Smooth but restrained motion.

### Requirements

-   Support narrow mobile, tablet, laptop, and desktop widths.
-   Keep primary actions reachable on mobile.
-   Avoid horizontal overflow.
-   Ensure forms and dialogs fit small screens.
-   Keep text readable and controls sufficiently large.
-   Use semantic headings, labels, and buttons.
-   Provide keyboard navigation and visible focus.
-   Provide accessible names for icon-only buttons.
-   Maintain sufficient contrast in both themes.
-   Respect reduced-motion preferences.
-   Do not rely on colour alone to communicate status.

Exact browser support and minimum viewport targets remain unresolved and
should be defined before release testing.

------------------------------------------------------------------------

## 17. Frontend architecture and code organisation

### Proposed structure

```text
src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── (onboarding)/
│   └── (workspace)/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── navigation/
│   ├── forms/
│   └── feedback/
├── features/
│   ├── home/
│   ├── calendar/
│   ├── create/
│   ├── campaigns/
│   ├── library/
│   ├── media/
│   ├── profile/
│   ├── persona/
│   ├── settings/
│   ├── integrations/
│   └── notifications/
├── lib/
│   ├── api/
│   ├── auth/
│   ├── validation/
│   ├── formatting/
│   └── utilities/
├── hooks/
├── types/
└── styles/
```

This is a proposed starting structure. Adjust it if implementation
evidence supports a simpler or clearer organisation.

### Boundaries

-   `app/` owns routing and page composition.
-   `components/ui/` contains reusable primitives.
-   `features/` contains feature-specific UI and logic.
-   `lib/api/` contains the typed API client and request helpers.
-   `lib/auth/` contains frontend authentication integration.
-   `types/` contains shared frontend types.
-   Backend business rules remain in the backend.
-   No private provider secrets or privileged service-role keys may
    appear in frontend code.

### API integration

-   Use typed request and response definitions.
-   Centralise authentication-aware API communication.
-   Handle expired sessions consistently.
-   Handle network errors and retries carefully.
-   Use optimistic updates only when rollback is reliable.
-   Prevent duplicate submissions for costly or irreversible actions.
-   Treat frontend validation as user assistance, not a security
    boundary.

The final API client design depends on the API Contracts document.

------------------------------------------------------------------------

## 18. Incremental implementation and approval workflow

**This is a confirmed development requirement.**

The agent must not build an entire page or feature and only show it
after everything is finished.

### Required hierarchy

`Phase → Milestone → Module → Task → Component`

### Required cycle

1.  Read the relevant documentation.
2.  Implement one assigned component.
3.  Run the application and relevant tests.
4.  Perform technical validation.
5.  Inspect the actual rendered component.
6.  Check responsive behaviour and relevant states.
7.  Show the result to the product owner.
8.  Wait for explicit approval or requested changes.
9.  Make corrections and repeat validation.
10. Commit the approved work.
11. Move to the next component only after approval.

### Example: landing page

1.  Build the header.
2.  Run and show the header.
3.  Wait for review and approval.
4.  Build the hero.
5.  Run and show the hero.
6.  Wait for review and approval.
7.  Continue with the next section.

Approval of one component does not mean approval of the whole page.

### Agent restrictions

-   Do not silently change confirmed product decisions.
-   Do not invent missing requirements.
-   Ask when a decision blocks implementation.
-   Clearly label temporary mock data.
-   Do not claim an integration works when only a visual mockup exists.
-   Do not proceed to the next component while approval is pending.
-   Keep `PROJECT_STATUS.md` updated.

------------------------------------------------------------------------

## 19. Frontend quality and acceptance criteria

A frontend task is not complete merely because the code compiles.

Before presenting a component for approval, the agent must verify:

### Technical

-   The application starts successfully.
-   No relevant build or runtime errors.
-   Type checks pass.
-   Relevant lint checks pass.
-   Relevant tests pass.
-   API failures are handled safely.
-   No secrets are exposed.

### Visual

-   Matches the approved Design System.
-   Spacing, typography, colours, and component states are consistent.
-   Looks correct at relevant mobile and desktop sizes.
-   Dark mode is checked.
-   Motion and focus behaviour are checked.

### Product behaviour

-   All visible actions have a defined behaviour.
-   Navigation destinations work.
-   Loading, empty, error, and success states are handled where
    applicable.
-   No unsupported capability is presented as working.
-   User approval is required before publishing.

### Product-owner approval

The product owner must see the actual result and explicitly approve it
before the next component begins.

------------------------------------------------------------------------

## 20. Items to resolve before or during implementation

| Item | Status |
|---|---|
| Exact landing-page copy and final section order | Unresolved |
| FAQ answers and approved wording | Proposed questions; answers require product-owner approval |
| Public navigation links | Unresolved |
| Pricing display on landing page | Unresolved |
| Google sign-in at launch | Unresolved |
| Final onboarding questions and sequence | Proposed |
| Exact desktop navigation layout | Proposed |
| State-management and data-fetching libraries | Unresolved |
| Exact responsive breakpoints and browser support | Unresolved |
| Calendar status model | Requires backend alignment |
| Supported media types and limits | External verification |
| Exact platform publishing and preview capabilities | External verification |
| Final settings groups and launch scope | Proposed |
| Exact API request/response formats | Deferred to API Contracts |
| Final frontend test framework | Unresolved |

------------------------------------------------------------------------

## 21. Next document

**Next:** `04-backend-architecture.md`

That document will define the backend structure, services,
responsibilities, data flow, background processing, and how the frontend
communicates with the backend.
