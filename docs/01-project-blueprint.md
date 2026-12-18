
# PostKore --- Global Project Blueprint

**Document:** 01 --- Global Project Blueprint  
**Status:** Working baseline  
**Purpose:** Establish the shared product and architecture context for planning, implementation, testing, and review.

> This document is the central orientation document for PostKore. It records established decisions and identifies proposals and unresolved items. It does not replace the detailed specifications for individual modules.

---

## 1. Product Overview

**PostKore** is an AI-powered social media management platform. It helps users plan, create, improve, organise, schedule, publish, and analyse content across supported social platforms.

PostKore is intended to be more than a caption generator. Its core workflow is:

**Idea → Generate or Improve → Edit → Preview → Approve → Schedule or Publish → Analyse → Improve**

Publishing must never happen without the user's approval.

### Product direction

- Build a Progressive Web App (PWA) first.
- Consider a native mobile application later.
- Support multiple social platforms through their official APIs and permissions.
- Provide AI-assisted content creation while keeping users in control.
- Build an AI Persona that can progressively learn an individual user's content preferences.
- Keep the architecture modular and provider-independent where practical.

### Out of scope for the MVP

- AI video generation. Users may upload their own video media.
- Content Series functionality. This is deferred to V2.
- Training a foundation model from scratch. The initial product will use existing external AI models.

---

## 2. Product Principles

1. **User approval before publishing.** PostKore must not publish generated or scheduled content without the required user approval.
2. **User control.** Users can review, edit, reject, or approve AI-generated content.
3. **Platform-aware content.** Content should be adapted to the selected platform rather than blindly copied across platforms.
4. **Meaning preservation.** When improving existing user writing, preserve its original meaning and intent by default.
5. **Privacy by design.** Personal data, Persona memories, integration credentials, and user media must be protected.
6. **Incremental implementation.** Build and validate small components and tasks rather than attempting entire modules in one pass.
7. **Documented decisions.** Implementation agents must follow confirmed decisions and must not silently replace them.
8. **Provider independence.** Avoid unnecessary coupling to a single AI or authentication provider.
9. **Cost awareness.** Track AI and infrastructure costs and avoid unnecessary model calls.
10. **Honest product behaviour.** Do not invent user progress, unsupported facts, analytics, testimonials, or user counts.

---

## 3. Target Product Experience

### 3.1 Main navigation

The agreed primary bottom navigation is:

**Home | Calendar | Create | Library | Profile**

The Create action is the prominent central action.

Settings is separate from Profile.

### 3.2 Home

The Home screen is the user's command centre. It is expected to contain:

- Quick content creation.
- Performance overview.
- Upcoming content.
- AI recommendations.
- Recent activity.
- Recent drafts.

### 3.3 Calendar

The Calendar supports:

- Month, Week, and Agenda views.
- Platform filters.
- Content-status filters.
- Schedule management.

### 3.4 Create

The Create workflow allows the user to choose a platform before generation. This avoids generating content for a platform the user does not intend to use.

The workflow should support the creation modes described in the AI Engine specification:

1. **Create for me:** The user has an idea but no complete content.
2. **Help me write:** The user has a draft and wants help improving its expression while preserving meaning by default.
3. **Work with my ideas:** The user has rough or scattered thoughts that need organising into coherent content.

The user can edit, preview, approve, save as a draft, schedule, or publish where the connected platform and permissions support the action.

Manual editing and formatting of existing text should not trigger an AI generation. AI rewriting, alternatives, and newly generated content do require AI processing.

### 3.5 Library

The Library is the home for saved drafts, generated content, reusable content, media assets, and collections.

### 3.6 Profile

Profile contains personal information, AI Persona management, brand identity, and connected social accounts.

AI Persona management should let users inspect and edit what PostKore remembers, correct or delete memories, control automatic learning, review uncertain suggestions, and reset the Persona.

### 3.7 Notifications

Notifications use brief, fading toast messages (approximately 3.5 seconds was the agreed design direction). The intended scroll direction is vertical.

---

## 4. Visual Design Direction

The agreed visual direction is:

- Clean, light, spacious interface.
- Primary violet: `#6C4DFF`.
- White and neutral-grey surfaces.
- Rounded cards, approximately 20px radius as a design direction.
- Subtle shadows.
- Inter typography.
- Bold, clear headings and calm body text.
- Smooth slide/fade transitions.
- Full dark-mode support.
- Important actions accessible in the lower portion of mobile screens for one-handed use.

The same recognizable brand mark should be used consistently across the PWA icon, landing page, and dashboard.

Detailed tokens, component rules, responsive behaviour, and accessibility requirements belong in `02-design-system.md`.

---

## 5. Supported Integrations

The intended launch integrations are listed below. Their exact permissions, API capabilities, approval requirements, limits, and policy restrictions must be verified against current official platform documentation before implementation.

| Platform | Intended use |
|---|---|
| X | Create and manage posts and multi-post threads; edit, preview, draft, schedule, publish, and use available analytics where permitted. |
| LinkedIn | Text, image, multi-image, and link posts; edit, preview, draft, schedule, publish, and use available insights where permitted. |
| Facebook Pages | Manage Page content, including text, image, multi-image, and link posts; schedule, publish, and use available insights where permitted. Personal Facebook profiles are not a publishing target. |
| Instagram Professional accounts | Support eligible Business and Creator accounts; captions, single images, carousels, and Reels using user-provided video; publishing and available insights subject to API permissions. |
| Threads | Text, multi-post sequences, images, and user-provided videos; draft, schedule, publish, and use available historical insights. Do not promise real-time analytics. |
| GitHub | Optional, read-only source of project and developer activity for content ideas. Public and private repositories are available only when the user explicitly grants permission and selects repositories. |
| GitLab | Optional, read-only source of project and developer activity for content ideas. Public and private projects are available only when the user explicitly grants permission and selects projects. |
| Google Drive | User-authorised media import. Imported files are copied into PostKore-managed storage so they remain available if the original Drive file changes or is deleted. |

GitHub and GitLab are content-idea sources, not social publishing destinations. PostKore must not modify repositories or projects.

### Analytics direction

- Do not promise real-time analytics.
- Retrieve platform data periodically, subject to each platform's API limits.
- Store historical metrics where permitted.
- Show a `Last updated` timestamp.
- Provide dashboard summaries and AI recommendations only where the available data supports them.
- Product analytics (for example, PostHog) are separate from social-platform analytics.

---

## 6. Media Manager

PostKore will have a shared, platform-wide Media Manager rather than a one-off upload control inside Create.

### Agreed direction

- Supabase Storage stores actual media files.
- PostgreSQL stores metadata and relationships.
- Sources include local uploads, Google Drive imports, AI-generated images, and previously uploaded assets.
- Users can upload by drag-and-drop, file picker, multi-file upload, or from the Create workflow.
- Users can search, filter, sort, preview, rename, delete, organise into collections, and see where assets are used.
- Media should be reusable across posts and platforms.
- Deleting a post must not automatically delete its media.
- Media storage is private by default.
- Validate actual file content, not only filename extensions or client-supplied MIME types.
- Apply file-size limits, malware/security scanning, quarantine, safe retry handling, and secure media processing.
- Scan every uploaded or imported file before it becomes available for use, including Google Drive imports and externally generated media.
- Use temporary signed URLs when appropriate; do not expose permanent public URLs for private assets.

Detailed media processing, security, and lifecycle rules belong in the relevant technical specifications.

---

## 7. AI Product Direction

### 7.1 Central AI Engine

PostKore will use one central AI Engine to coordinate specialised internal components. Initially, it will be organised as a module within the FastAPI backend. It may become a separately deployed service later if scale justifies it.

The initial system will use existing external AI models. PostKore will not train a foundation model from scratch for the MVP.

### 7.2 Long-term AI direction

The agreed direction is:

**External AI models first → PostKore's own learning systems → specialised PostKore models when justified.**

PostKore should build and retain its own authorised product-side interaction data, Persona, evaluation systems, and provider-independent learning infrastructure. Data from an AI provider must not be assumed to be available for PostKore's use.

### 7.3 AI Persona

The Persona is a persistent, user-specific representation of content and communication preferences. It is not simply a static onboarding prompt.

Its memory categories are:

1. Identity and Background.
2. Writing Style.
3. Content Interests.
4. Preferences and Restrictions.
5. Audience and Goals.
6. Learned Behaviour.

Memories should distinguish explicit information from observed or inferred preferences. They should carry source, confidence, timestamps, and traceable evidence. One-off instructions must not automatically become permanent preferences.

Users must be able to view, add, edit, correct, delete, and reset Persona memories and control automatic learning.

### 7.4 Personal and Collective Learning

The learning system has two separate pipelines:

- **Personal Learning:** learns one user's preferences and updates only that user's Persona.
- **Collective Learning:** may use separately authorised, privacy-protected data to discover general patterns and improve shared product intelligence.

Permission for Personal Learning does not automatically authorise Collective Learning. Consent, deletion, privacy processing, and dataset eligibility must be enforced.

### 7.5 Content generation and editing

The generation system should understand the request, retrieve relevant context, plan complex content, coordinate a model, process output, and evaluate quality.

Simple tasks may generate directly. Complex tasks such as long X threads, thought leadership, or multi-platform campaigns should use planning before generation.

Targeted editing is supported: a user can select a sentence or section and ask for an improvement without regenerating the entire post. The rest of the content should remain unchanged.

### 7.6 Campaigns and Content Series

Campaign-Based Content Generation is included in the MVP:

- Adapt existing content for selected platforms; or
- Generate platform-specific versions from one idea.

A campaign groups versions of the same central idea. Each platform version can be reviewed, edited, approved, scheduled, and published independently.

Content Series is deferred to V2. Examples include sequential learning or building-in-public posts. Do not implement Content Series as an MVP requirement.

### 7.7 Model routing and evaluation

- Automatic, task-based model routing is the default.
- Use cost-aware routing: simpler tasks should use an appropriately economical model; complex tasks may use a more capable model.
- Maintain provider-independent interfaces and fallback handling.
- Evaluate generated output before presenting it to the user.
- Check instruction-following, Persona consistency, platform format, readability, unsupported claims, and safety.
- Use controlled correction with retry limits; do not create endless regeneration loops.
- Maintain a separate evaluation/testing system for model, prompt, and regression testing.

Actual model providers, model names, current prices, and per-feature costs remain to be selected and verified.

---

## 8. Monetization --- Current Working Direction

The current proposed launch pricing baseline is:

| Plan | Monthly price |
|---|---:|
| Starter | USD $9/month |
| Creator | USD $19/month |
| Pro | USD $29/month |

This is a **proposed pricing baseline**, not a completed financial approval.

### Current monetization direction

- Monthly subscriptions only; weekly billing has been removed from the current proposal.
- AI generation allowances should be shared across supported platforms, not restricted to X.
- Users choose how to distribute their allowance across supported platforms.
- PostKore covers the AI inference cost within subscription revenue.
- Manual editing and formatting of existing content should not consume AI generation allowance.
- AI rewriting, alternatives, and newly generated outputs consume allowance.
- Track actual model and token costs internally, separately from user-facing generation units.

Earlier illustrative allowance proposals were 100, 400, and 1,000 generations per month for Starter, Creator, and Pro respectively.

**These allowances are not final.** They must be validated against real model costs, request complexity, user behaviour, infrastructure, payment fees, and sustainable margins.

The final plan feature differences, account-connection limits, usage enforcement, overage behaviour, upgrade/downgrade rules, refunds, and payment provider remain unresolved.

A Lemon Squeezy eligibility enquiry was submitted about the earlier one-time AI-credit business model. Do not assume the response or approval has been received. The subscription direction is under consideration, but payment-provider eligibility still requires confirmation.

---

## 9. Technical Architecture --- Working Baseline

The following is the current proposed stack. Items explicitly marked unfinalised must not be treated as locked implementation choices.

| Layer | Working choice | Status |
|---|---|---|
| Frontend | Next.js, React, TypeScript | Proposed |
| Styling | Tailwind CSS, shadcn/ui | Proposed |
| Motion | Motion for React (`motion`, imported from `motion/react`) | Current frontend implementation |
| App delivery | PWA | Product direction agreed |
| Backend | Python + FastAPI | Proposed |
| Database | PostgreSQL via Supabase | Proposed |
| Authentication | Supabase Auth behind an internal abstraction | Agreed direction |
| File storage | Supabase Storage | Agreed direction |
| Background jobs | Redis + Celery | Not finalised |
| Frontend hosting | Vercel | Proposed |
| Backend hosting | Not selected | Unresolved |
| Product analytics | PostHog | Proposed |
| Error monitoring | Sentry | Proposed |
| Source control | GitHub | Agreed workflow |

The backend should begin as a modular monolith rather than premature microservices. The AI Engine should have a clear internal service boundary so it can be separated later if necessary.

Development, staging, and production environments must use separate credentials and configuration.

---

## 10. Security and Privacy Baseline

Security and privacy are foundational requirements, not optional later enhancements.

The established security direction includes:

- Supabase Auth initially, with provider-independent identity and an internal authentication abstraction.
- Email verification before main workspace access.
- Secure password reset and account recovery.
- JWT verification by FastAPI; identity tokens do not replace resource-level authorisation.
- App-level session/device management, subject to verification of provider capabilities.
- External OAuth tokens encrypted before database storage; encryption keys held separately in a secret manager.
- Least-privilege integration scopes and explicit user consent.
- PostgreSQL Row-Level Security (RLS) on every user-owned table, plus independent backend ownership checks.
- Backend-only service-role keys and provider secrets.
- Private media storage, file validation, scanning, quarantine, and temporary signed URLs.
- HTTPS/TLS, input validation, safe output rendering, rate limiting, strict CORS, and CSRF protections appropriate to the authentication transport.
- SSRF protections for server-side URL fetching.
- Webhook signature verification, replay protection, deduplication, and idempotency.
- User data access, consent withdrawal, account deletion, and documented backup-retention handling.
- Audit logging that excludes passwords, tokens, private keys, and sensitive content.
- Incident response, dependency scanning, secret scanning, automated security tests, and independent penetration testing before public launch.

Detailed controls and test requirements belong in `07-security-privacy.md`.

---

## 11. Development Method: Incremental Implementation and Approval

PostKore must be built in small, reviewable pieces. The coding agent must not attempt to implement an entire page or module in one large pass and only reveal it at the end.

### Development hierarchy

**Phase → Milestone → Module → Task → Component**

### Agreed workflow

**Documentation → Phase → Milestone → Task → Component → Test → Commit → Review → Next Task**

### Component-level approval cycle

For each component:

1. Read the relevant project documentation.
2. Implement only the assigned component or task.
3. Run the application and relevant checks.
4. Perform technical validation.
5. Inspect the visual result where applicable.
6. Present the working result to the user.
7. Wait for explicit user approval or requested changes.
8. Make corrections and repeat validation as needed.
9. Commit the approved work using the agreed Git workflow.
10. Proceed to the next component only after approval.

For example, a landing page should be built and reviewed in pieces: header, hero, features, how-it-works, pricing, and footer. The exact component order may be adjusted in the detailed frontend plan.

Approval of one component does not mean approval of the whole page or module.

### Three separate validation types

- **Technical validation:** Does it work correctly?
- **Visual validation:** Does it match the approved design and responsive requirements?
- **Product-owner approval:** Is the user satisfied with the result?

All three are required where applicable.

### Git and reporting

- Use GitHub Issues and feature branches.
- Use meaningful commits.
- Never commit secrets.
- Review changes before merging.
- Suggested commit prefixes: `feat`, `fix`, `ui`, `refactor`, `chore`, `docs`, `test`.
- Maintain `PROJECT_STATUS.md` with current phase, milestone, completed work, pending tasks, known bugs, latest commit, and next task.
- After each task, the agent reports the phase, milestone, task, files changed, functionality, tests and results, branch, commit, remaining tasks, and blockers.

The user is the product owner. ChatGPT supports planning, architecture, specifications, and review. OpenHands is the primary implementation agent.

---

## 12. Outstanding Decisions and Verification

The following items remain open and must be resolved in their detailed specifications:

1. **Social APIs:** Verify current official API permissions, publishing formats, review requirements, limits, analytics access, and platform-specific restrictions.
2. **Payments:** Confirm provider eligibility, select provider, finalise subscription handling, regional pricing, payment verification, webhooks, refunds, and billing lifecycle.
3. **Pricing allowances:** Validate generation allowances and plan economics using real model prices and measured usage.
4. **Frontend:** Define page-by-page behaviour, component hierarchy, states, accessibility, responsive behaviour, and visual acceptance criteria.
5. **Backend and API contracts:** Define database schema, relationships, endpoints, request/response formats, service boundaries, and error handling.
6. **Background jobs:** Decide whether Redis and Celery are both needed initially and define job lifecycle, retries, and idempotency.
7. **Deployment:** Select backend hosting and define production topology, CI/CD, secrets, backups, monitoring, scaling, and recovery.
8. **AI providers:** Select providers and models only after comparing current official capabilities, terms, prices, and data-handling conditions.
9. **Documentation consistency:** Complete detailed specifications and ensure no document contradicts this blueprint or a later explicitly approved decision.

When an external API, vendor policy, price, or technical capability may have changed, verify it using current official documentation before treating it as fact.

---

## 13. Documentation Governance

Every detailed specification should clearly label information as one of:

- **Confirmed:** Explicitly agreed product or architecture decision.
- **Proposed:** A recommendation that has not yet been approved.
- **Unresolved:** A decision still requiring discussion or verification.
- **Verified external constraint:** A current capability, limitation, or policy supported by official documentation.

Do not silently convert a proposal into a confirmed decision.

If a new decision changes an existing one:

1. Identify the earlier decision.
2. Explain the proposed change and its impact.
3. Obtain product-owner approval.
4. Update the relevant source-of-truth document.
5. Record the change in the project's decision history.

Detailed documents should link to related documents instead of duplicating large sections. This blueprint provides shared context; it is not a substitute for detailed implementation requirements.

---

## 14. Immediate Next Step

Create and maintain the documentation set in Markdown (`.md`) inside the project repository.

The next document should be:

**`02-design-system.md`**
It should define the approved visual language, design tokens, typography, spacing, components, responsive rules, interaction states, accessibility expectations, and visual validation criteria.

Implementation should begin only when the relevant specifications for the first implementation milestone are sufficiently clear.

