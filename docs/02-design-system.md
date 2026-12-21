
# PostKore --- Design System

**Document:** 02 --- Design System\
**Status:** Working specification based on approved visual direction\
**Parent document:** `01-project-blueprint.md`\
**Purpose:** Define the visual language and reusable interface rules for
PostKore so that every page and component feels consistent.

> This document defines the current design direction and reusable rules.
> Where an exact value or behaviour has not yet been approved, it is
> labelled as a proposal or left for review rather than invented as a
> final decision.

------------------------------------------------------------------------

## 1. Design Goals

PostKore's interface should feel:

-   Clean and spacious.
-   Modern and professional without feeling cold.
-   Calm and easy to understand.
-   Visually consistent across landing page, dashboard, and other
    product areas.
-   Comfortable to use on mobile, including one-handed use.
-   Focused on content and meaningful actions rather than decoration.

The interface should help users understand what they can do next without
overwhelming them.

### Core design principles

1.  **Clarity before decoration.** Visual effects must not make the
    interface harder to use.
2.  **Consistent patterns.** Similar actions and states should look and
    behave consistently.
3.  **Mobile-first thinking.** Important actions should be easy to reach
    on smaller screens.
4.  **Generous spacing.** Avoid cramped layouts and unnecessary visual
    density.
5.  **Accessible contrast and interaction.** Colour must not be the only
    way to communicate meaning.
6.  **Responsive by design.** Components must adapt to screen size
    rather than simply shrink.
7.  **Reusable components.** Build shared components instead of creating
    slightly different versions on every page.
8.  **Respect user content.** Generated posts, drafts, and media should
    remain the visual focus.

------------------------------------------------------------------------

## 2. Brand and Visual Direction

### 2.1 Primary colour

The agreed primary brand colour is:

| Token | Value | Intended use |
|---|---|---|
| Primary violet | `#6C4DFF` | Main brand colour, primary actions, selected states, and key highlights |

The primary violet should be used consistently, not applied to every
element. Neutral surfaces and text should provide balance.

### 2.2 Neutral palette

The agreed direction uses white and neutral greys. The exact neutral
values are **not yet locked**.

The design system should define tokens for:

-   Main page background.
-   Elevated surface/card background.
-   Primary text.
-   Secondary text.
-   Muted/disabled text.
-   Borders and dividers.
-   Subtle shadows.
-   Hover and pressed surfaces.

Choose neutral values that maintain readable contrast in both light and
dark themes. Do not introduce a large collection of decorative colours
without a clear purpose.

The current frontend implementation proposes a warm paper canvas:
`#FBFAF8` for the page background, `#FFFFFF` for the main surface,
`#F4F2EE` for the muted surface, `#E8E3DC` for borders, `#211D26` for
primary text, and `#6B665E` for secondary text. These are implementation
values for visual review, not locked brand decisions. They are defined as
primitive and semantic tokens in `frontend/src/app/globals.css`.

### 2.3 Semantic colours

The implementation should define semantic tokens for:

-   Success.
-   Warning.
-   Error/destructive action.
-   Informational status.

These colours must be distinguishable and accessible. Do not rely on
colour alone; pair status colours with labels or icons.

### 2.4 Brand mark

The same recognizable PostKore mark should be used across:

-   PWA/app icon.
-   Landing page.
-   Dashboard and product navigation.
-   Other product surfaces where a brand mark is needed.

The previously selected direction is a glossy, rounded, dimensional
purple **P** mark. Keep the mark recognisable and consistent. Do not
create unrelated alternative logos for different parts of the product.

The landing-page hero may use a floating 3D P tile with recognisable
social-platform icons arranged around it on curved orbital paths. This
is the agreed visual direction for the hero visual; implement it as
layered assets and frontend elements/animation where appropriate rather
than treating it as a flat screenshot.

------------------------------------------------------------------------

## 3. Typography

### 3.1 Typeface

The agreed typeface is **Inter**.

Use a consistent type scale and clear hierarchy.

### 3.2 Typography roles

Define reusable text styles for:

-   Display/hero heading.
-   Page heading.
-   Section heading.
-   Card heading.
-   Body text.
-   Secondary/help text.
-   Labels.
-   Buttons.
-   Metadata and timestamps.

Headings should be clear and confident. Body text should remain calm and
easy to read.

### 3.3 Typography rules

-   Avoid using too many font sizes or weights.
-   Use line height that supports comfortable reading.
-   Keep long lines of body text within a readable measure.
-   Use stronger weight and size for hierarchy, not excessive colour
    changes.
-   Ensure text remains readable at mobile sizes.
-   Do not use tiny text for important instructions, errors, or
    controls.

Exact font sizes, weights, and line-height tokens should be recorded in
the implementation token file and reviewed in the first visual
validation.

------------------------------------------------------------------------

## 4. Spacing and Layout

The interface should feel spacious and uncluttered.

Create a consistent spacing scale and apply it across pages and
components. Exact spacing tokens can be finalised during implementation,
but they must be centralised rather than chosen independently in every
component.

### Layout rules

-   Use consistent page gutters.
-   Align content to a shared layout grid.
-   Group related controls and information.
-   Leave enough space between separate sections.
-   Avoid excessive empty space that makes important content difficult
    to find.
-   Use a clear maximum content width on large screens.
-   Allow mobile layouts to use available width without horizontal
    overflow.

### Cards and surfaces

The agreed card direction is:

-   Rounded corners, approximately **20px** as the current design
    reference.
-   White or theme-appropriate neutral surface.
-   Subtle shadow where elevation helps explain hierarchy.
-   Comfortable internal padding.
-   Clear separation between card title, content, and actions.

Not every element needs to be inside a card. Use cards when they help
group related information.

------------------------------------------------------------------------

## 5. Shape, Borders, and Elevation

### Corner radius

Use a consistent radius scale for:

-   Small controls and badges.
-   Inputs and buttons.
-   Standard cards.
-   Large panels and modal surfaces.

The approximately 20px card radius is the current visual reference, not
a requirement that every control use the same radius.

### Borders

-   Prefer subtle neutral borders.
-   Use stronger borders for focus, selection, or validation states.
-   Avoid heavy borders around every element.
-   Ensure boundaries remain visible in both light and dark themes.

### Shadows

-   Use soft, restrained shadows.
-   Use elevation to communicate layering, not as decoration.
-   Avoid stacking multiple strong shadows.
-   Ensure dark mode does not rely on light-mode shadows to separate
    surfaces.

------------------------------------------------------------------------

## 6. Buttons and Actions

Create reusable button variants:

-   **Primary:** Main action, using the brand colour.
-   **Secondary:** Supporting action with a quieter surface or outline.
-   **Tertiary/Ghost:** Low-emphasis action.
-   **Destructive:** Actions that remove or permanently change data.
-   **Icon button:** Compact action with an accessible name or tooltip.

### Button behaviour

Every interactive button should have appropriate states:

-   Default.
-   Hover (where a hover pointer exists).
-   Focus-visible.
-   Pressed/active.
-   Disabled.
-   Loading.

Rules:

-   Use clear action labels.
-   Avoid vague labels such as "OK" when a specific action name is
    possible.
-   Prevent duplicate submissions while an action is processing.
-   Show progress for actions that take noticeable time.
-   Confirm destructive actions when the result is significant or
    irreversible.
-   Do not make disabled controls look like active controls.

------------------------------------------------------------------------

## 7. Forms and Inputs

Use consistent styles for:

-   Text inputs.
-   Text areas.
-   Search fields.
-   Selects and dropdowns.
-   Checkboxes.
-   Radio controls.
-   Switches/toggles.
-   File upload controls.

### Form rules

-   Every input must have a visible or programmatically associated
    label.
-   Use helper text for useful guidance.
-   Show validation errors close to the relevant field.
-   Explain how to correct an error where possible.
-   Preserve user-entered data when validation fails.
-   Do not rely only on placeholder text as a label.
-   Clearly distinguish required and optional fields.
-   Provide visible keyboard focus.

For AI writing workflows, the original user text must not be silently
overwritten by an improved version. Present the original and improved
content clearly and let the user decide what to keep.

------------------------------------------------------------------------

## 8. Navigation

### 8.1 Primary mobile navigation

The agreed primary navigation is:

**Home | Calendar | Create | Library | Profile**

The Create action is the prominent central action.

### 8.2 Navigation behaviour

-   Clearly indicate the active destination.
-   Use consistent icons and labels.
-   Keep navigation predictable.
-   Respect safe areas on mobile.
-   Ensure navigation does not cover important page content.
-   Make the central Create action visually prominent without making the
    other destinations difficult to use.

### 8.3 Desktop navigation

The exact desktop navigation pattern is not yet finalised. It should
preserve the same information architecture and destinations while
adapting to available screen space. Do not change the underlying product
navigation without approval.

### 8.4 Settings

Settings is separate from Profile. Do not merge all settings into the
Profile screen.

------------------------------------------------------------------------

## 9. Cards, Lists, Tables, and Content Surfaces

Use shared patterns for:

-   Dashboard summary cards.
-   Upcoming content cards.
-   Draft and post cards.
-   Media asset tiles.
-   Campaign groups.
-   Analytics summaries.
-   Activity lists.
-   Data tables where appropriate.

### Content presentation rules

-   Make status, platform, and scheduling information easy to scan.
-   Use consistent platform identifiers.
-   Keep primary actions visible and secondary actions discoverable.
-   Avoid displaying too much metadata at once.
-   Support empty, loading, error, and populated states.
-   On mobile, transform wide tables into readable cards or responsive
    layouts rather than forcing horizontal scrolling where avoidable.

------------------------------------------------------------------------

## 10. Modals, Drawers, Menus, and Tooltips

Use overlays only when they help focus attention or provide contextual
actions.

### Rules

-   Give each modal a clear title and purpose.
-   Provide an obvious close or cancel action.
-   Keep destructive confirmation language explicit.
-   Avoid opening unnecessary layers of nested modals.
-   Ensure keyboard focus moves into a modal and returns appropriately
    when it closes.
-   Support Escape to close where appropriate and safe.
-   On mobile, use a suitable full-screen or bottom-sheet pattern when a
    small centred modal would be cramped.

Tooltips should explain an icon or unfamiliar control, not carry
essential information that users cannot otherwise access.

------------------------------------------------------------------------

## 11. Feedback and Notification Patterns

The agreed notification direction is a brief, fading toast of
approximately **3.5 seconds**, with vertical movement/scroll direction.

Use feedback patterns consistently:

-   Success confirmation.
-   Non-blocking information.
-   Warning.
-   Error.
-   Persistent action-required notice when the user must respond.

### Important behaviour

-   Do not communicate critical errors only through a short-lived toast.
-   Important errors should remain visible until understood or resolved.
-   Do not show success until the action has actually succeeded.
-   Avoid duplicate notifications for the same event.
-   Provide a clear next step when an operation fails.

------------------------------------------------------------------------

## 12. Loading, Empty, Error, and Disabled States

Every data-driven component must define its important states.

### Loading

-   Use skeletons or progress indicators appropriate to the content.
-   Avoid flashing empty content before data loads.
-   Indicate when a longer operation is still running.
-   Do not imply that a post has published while publishing is still in
    progress.

### Empty

-   Explain what the area is for.
-   Provide a useful next action where appropriate.
-   Do not fabricate sample user activity or fake performance metrics.

### Error

-   Explain what failed in user-friendly language.
-   Preserve user work where possible.
-   Offer retry only when retry is safe.
-   Avoid exposing stack traces, secrets, or internal system details.

### Disabled

-   Make unavailable actions visibly disabled.
-   Where useful, explain why the action is unavailable and what the
    user can do.
-   Do not use disabled appearance for actions that are actually
    available.

------------------------------------------------------------------------

## 13. Dark Mode

Full dark-mode support is part of the agreed product direction.

**Current theme behaviour:** Light mode only. The dark-mode toggle and
system-preference following are disabled for now because the dark palette
does not yet match the light design. Dark tokens remain defined in
`frontend/src/app/globals.css` but are not activated anywhere.

Dark mode must be designed as a first-class theme, not created by
mechanically inverting light-mode colours.

Requirements:

-   Define separate semantic colour tokens for light and dark themes.
-   Preserve readable text contrast.
-   Keep borders and surfaces distinguishable.
-   Adapt shadows and elevation.
-   Check icons, charts, media controls, forms, menus, dialogs, and
    notifications.
-   Avoid bright surfaces that cause unnecessary glare.
-   Ensure selected, focus, error, warning, and success states remain
    clear.

Theme-selection behaviour is specified in `03-frontend-specification.md`:
light mode only for now, with no toggle or system-preference following.

------------------------------------------------------------------------

## 14. Responsive Design

PostKore is PWA-first and must work well on mobile, tablet, and desktop.

### General requirements

-   Start with the mobile experience and expand layouts for larger
    screens.
-   Do not simply scale desktop layouts down.
-   Avoid horizontal overflow.
-   Keep touch targets comfortably usable.
-   Keep important actions reachable, especially in the lower portion of
    mobile screens.
-   Respect device safe areas.
-   Ensure text, forms, menus, dialogs, media previews, and navigation
    adapt to screen size.
-   Reflow multi-column layouts appropriately.
-   Test at narrow mobile widths, common phone widths, tablet widths,
    and large desktop widths.

Exact breakpoints should be centralised in the design
tokens/configuration and documented in the frontend specification. Do
not scatter arbitrary breakpoint values across components.

------------------------------------------------------------------------

## 15. Motion and Animation

The agreed direction includes smooth slide and fade transitions.

The frontend uses **Motion for React** (`motion`, imported from
`motion/react`).

### Motion principles

-   Motion should clarify state changes or provide continuity.
-   Keep transitions subtle and purposeful.
-   Avoid distracting or continuous decorative animation.
-   Respect reduced-motion preferences.
-   Do not delay important interactions for animation.
-   Ensure animations remain performant on mobile devices.
-   Provide immediate feedback for actions such as opening a panel,
    changing a tab, or showing a toast.

The landing-page hero may use layered motion for the floating 3D P tile
and orbiting social-platform icons. The animation must not make the
headline or primary CTA difficult to read or interact with.

------------------------------------------------------------------------

## 16. Icons and Platform Identity

-   Use one consistent icon family throughout the interface.
-   Keep icon stroke, size, and alignment consistent.
-   Use recognisable official platform marks where platform identity is
    needed and permitted.
-   Do not recolour official platform marks in a way that misrepresents
    the platform.
-   Provide text labels or accessible names for icon-only controls.
-   Avoid using emoji as substitutes for core interface icons.

The exact icon library is not yet locked and should be selected in the
frontend specification.

------------------------------------------------------------------------

## 17. Accessibility Requirements

Accessibility is a product requirement.

At minimum:

-   Use semantic HTML elements.
-   Support keyboard navigation.
-   Provide visible focus indicators.
-   Associate labels with form controls.
-   Provide accessible names for icon-only buttons.
-   Maintain sufficient text and control contrast.
-   Do not use colour alone to convey status.
-   Provide meaningful alternative text for informative images.
-   Mark decorative images appropriately.
-   Respect reduced-motion preferences.
-   Ensure dialogs and menus manage focus correctly.
-   Make error messages understandable to assistive technologies.
-   Test important workflows without a mouse.

Use WCAG 2.2 AA as the target accessibility standard, subject to
practical testing and review.

------------------------------------------------------------------------

## 18. Content and AI-Specific Interface Rules

The design system must support PostKore's content workflows.

### Original and improved content

When users choose **Help me write**:

-   Make the original text and improved version distinguishable.
-   Do not silently replace the original.
-   Make it clear what changed.
-   Allow the user to accept, reject, or continue editing the
    suggestion.

### Targeted editing

When a user selects a sentence or section for AI assistance:

-   Clearly show which text is selected.
-   Make the scope of the requested change understandable.
-   Preserve the rest of the content.
-   Show the proposed change before applying it.

### Multi-platform campaigns

-   Group platform versions under a shared campaign.
-   Make each platform version identifiable.
-   Allow each version to be reviewed and edited separately.
-   Show approval and publishing status independently for each platform.
-   Do not imply that approving one version approves every version.

### Publishing

-   Show the destination platform and account clearly.
-   Distinguish draft, scheduled, publishing, published, and failed
    states.
-   Never display a published-success state until the platform confirms
    success.
-   Make user approval explicit before publishing.

------------------------------------------------------------------------

## 19. Design Tokens and Implementation

Design values should be centralised in reusable tokens rather than
duplicated throughout the codebase.

The implementation should define tokens for:

-   Brand and semantic colours.
-   Light and dark theme surfaces.
-   Typography.
-   Spacing.
-   Corner radii.
-   Borders.
-   Shadows/elevation.
-   Layout widths.
-   Breakpoints.
-   Motion durations and easing.
-   Layering/z-index.

The frontend should use reusable components built from the approved
design system. Avoid one-off styling unless the component has a
documented reason.

The exact component library and implementation approach should be
documented in `03-frontend-specification.md`.

------------------------------------------------------------------------

## 20. Visual Validation and Component Approval

The design system must be validated through the agreed incremental
development workflow.

For each component:

1.  Read the relevant design and product requirements.
2.  Implement only the assigned component.
3.  Run the application.
4.  Inspect the component at relevant mobile and desktop sizes.
5.  Check light and dark themes where applicable.
6.  Check hover, focus, pressed, disabled, loading, empty, and error
    states as relevant.
7.  Check keyboard interaction and basic accessibility.
8.  Present the actual working result to the product owner.
9.  Wait for explicit approval or requested changes.
10. Correct and revalidate until approved.
11. Commit the approved component.
12. Only then proceed to the next component.

### Approval is component-specific

Approval of the landing-page header does not approve the hero section.
Approval of the hero does not approve the whole landing page.

Technical validation, visual validation, and product-owner approval are
separate requirements.

------------------------------------------------------------------------

## 21. Unresolved Design Decisions

The following details still require specification or approval:

-   Exact neutral and semantic colour values.
-   Exact typography scale and weights.
-   Exact spacing and radius token values beyond the current
    approximately 20px card reference.
-   Desktop navigation pattern.
-   Exact responsive breakpoints.
-   Icon library.
-   Theme preference and persistence behaviour.
-   Detailed component inventory and variants.
-   Accessibility test procedure and acceptance checklist.
-   Exact hero animation assets and implementation details.

Do not invent these as confirmed product decisions. Propose values, show
them in the running interface, and obtain approval through the component
review process.

------------------------------------------------------------------------

## 22. Related Documents

-   `01-project-blueprint.md` --- product overview, architecture,
    product principles, and development method.
-   `03-frontend-specification.md` --- page structure, component
    hierarchy, interaction behaviour, responsive implementation, and
    frontend acceptance criteria.
-   `11-development-workflow.md` --- implementation-agent workflow, task
    boundaries, reporting, testing, commits, and approval process.

------------------------------------------------------------------------

## 23. Next Step

The next document is **`03-frontend-specification.md`**.

It will translate this visual system and the agreed product workflows
into an implementation-ready description of the landing page and
application screens, including component boundaries and the
component-by-component review process.
