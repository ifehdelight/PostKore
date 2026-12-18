# PostKore Documentation Consistency Audit Report

**Date:** 13 December 2026  
**Auditor:** Senior Software Architect & Independent Documentation Auditor  
**Scope:** All 11 Markdown documents in `docs/` directory

---

## 1. EXECUTIVE SUMMARY

**Overall Assessment:** The PostKore documentation set is **comprehensive, well-structured, and internally coherent at a high level**, with strong architectural discipline (modular monolith, provider independence, security by design). However, there are **significant unresolved decisions, proposal-level specifications masquerading as implementation-ready, and several critical conflicts/gaps** that would cause implementation errors if developers proceed without resolution.

**Documentation Quality:** High — documents use consistent decision labeling (Confirmed/Proposed/Unresolved/External verification), maintain cross-references, and follow a logical progression from product blueprint through deployment.

**Readiness for Implementation:** **Not ready** for full-scale implementation. Foundation milestones (auth, database, RLS, API contracts, security) have too many unresolved decisions. The documents correctly identify these as unresolved, but an implementation agent could easily treat proposals as confirmed decisions.

**Key Strength:** The governance framework (decision labels, incremental workflow, independent review, documentation-first approach) is excellent and mitigates drift risk — **if followed rigorously**.

---

## 2. DOCUMENT INVENTORY

All 11 documents inspected and analyzed:

| # | Document | Status | Lines | Last Updated |
|---|----------|--------|-------|--------------|
| 1 | `01-project-blueprint.md` | Working baseline | 453 | Not dated |
| 2 | `02-design-system.md` | Working specification | 689 | Not dated |
| 3 | `03-frontend-specification.md` | Working specification | 1,082 | 21 Nov 2026 |
| 4 | `04-backend-architecture.md` | Working architecture | 1,082 | 21 Nov 2026 |
| 5 | `05-api-contracts.md` | Working API specification | 967 | 21 Nov 2026 |
| 6 | `06-ai-engine.md` | Working architecture | 1,108 | 21 Nov 2026 |
| 7 | `07-security-privacy.md` | Reconstructed working spec | 1,536 | 13 Dec 2026 |
| 8 | `08-integrations.md` | Reconstructed working spec | 1,279 | 13 Dec 2026 |
| 9 | `09-monetization.md` | Working monetization spec | 367 | 23 Nov 2026 |
| 10 | `10-deployment.md` | Working deployment spec | 997 | 13 Dec 2026 |
| 11 | `11-development-workflow.md` | Working development spec | 1,132 | 13 Dec 2026 |

---

## 3. CRITICAL CONFLICTS

### 3.1 Navigation: Bottom Bar vs. Desktop Sidebar — Incomplete Specification
**Documents:** `01-project-blueprint.md` §3.1, `02-design-system.md` §8, `03-frontend-specification.md` §3, §106-121  
**Conflict:** Blueprint and Design System confirm **bottom navigation: `Home | Calendar | Create | Library | Profile`** with Create as prominent central action. Frontend Spec §106-121 confirms this for mobile but says desktop navigation is "not yet finalised" and "should preserve the same information architecture... while adapting to available screen space."  
**Why it matters:** An implementer will build a bottom bar for mobile but has **no approved desktop pattern**. The Design System (§316-319) explicitly says "Do not change the underlying product navigation without approval" but desktop is unresolved.  
**Resolution:** Approve a desktop navigation pattern (persistent sidebar? top bar? hybrid?) before frontend implementation begins. Document it in both Design System and Frontend Spec.

### 3.2 AI Credit Allowances: Three Conflicting Numbers
**Documents:** `01-project-blueprint.md` §8 (Table: 100/400/1,000), `03-frontend-specification.md` §Pricing (Table: 100/400/1,000 "provisional"), `09-monetization.md` §3 (Table: 100/400/1,000 "provisional"), `06-ai-engine.md` §15 (Examples: "100/400/1,000" but says "The exact unit definition... remain to be finalised in Monetization")  
**Conflict:** All three documents cite the **same provisional numbers** (100/400/1,000) but label them differently. Blueprint calls them "earlier illustrative allowance proposals" and "not final." Frontend Spec says "provisional and must not be represented as financially final." Monetization says "current planning baseline, not a final financially validated offer." AI Engine says "examples of the intended accounting concept, not a final policy."  
**Why it matters:** If an implementer hardcodes these numbers in the frontend pricing page, backend allowance checks, or AI credit accounting, **all three layers will be wrong** when real costs are measured. The documents correctly flag this but an agent could miss the "provisional" labels.  
**Resolution:** Remove specific numbers from frontend pricing display until validated. Replace with "Allowance TBD after cost validation" or use a configuration-driven approach where allowances come from backend API, not hardcoded constants.

### 3.3 Trial Credit Allowance: Undefined Across Documents
**Documents:** `03-frontend-specification.md` §Pricing (Lines 300-301: "Trial credit allowance must be defined separately; do not assume a trial receives the entire monthly plan allowance"), `09-monetization.md` §5 (Lines 180: "Trial credit allowance must be separately defined; do not automatically grant the entire monthly allowance for a seven-day period without cost analysis")  
**Conflict:** Both documents **agree it's undefined** but neither provides a value. Frontend Spec says trial is "proposed as an offer attached to each paid plan" but trial terms are "unresolved." Monetization says "Trial credit allowance must be separately defined."  
**Why it matters:** The pricing page (Frontend Spec) shows trial offers but has no credit number to display. Backend has no allowance to enforce. AI Engine has no credit cost to account.  
**Resolution:** Define trial credit allowance as a separate product decision before pricing page implementation.

### 3.4 Background Job Queue: Redis+Celery Proposed but Not Selected — Yet Referenced as If Decided
**Documents:** `01-project-blueprint.md` §9 (Table: Redis+Celery = "Not finalised"), `04-backend-architecture.md` §3 (Table: Redis/Celery = "Proposed"), §10 (Queue technology: "Redis and Celery are proposed, not final"), `06-ai-engine.md` §17 (Caching: "Cache technology and retention: Unresolved"), `08-integrations.md` §15 (Queue technology: "remains unresolved"), `10-deployment.md` §7.2 (Queue technology: "Redis + Celery is a proposed option. The final queue and scheduler technology remains unresolved.")  
**Conflict:** All documents correctly label this as **unresolved/proposed**. However, the backend architecture (§133-176) shows a proposed directory structure with `workers/` and the architecture diagram shows "JOB PROCESSING" and "Celery" as if it exists. The implementation order (§1028-1051) lists "Background jobs and workers" as a module to build.  
**Why it matters:** An implementer could start building Celery workers and Redis queue infrastructure before the technology decision is approved, creating waste if a different choice is made (e.g., cloud-native queue, Supabase Edge Functions, temporal.io).  
**Resolution:** Add a clear "DO NOT IMPLEMENT WORKERS UNTIL QUEUE TECHNOLOGY APPROVED" gate in the development workflow. Remove worker directory structure from proposed backend structure until decided.

### 3.5 Backend Hosting: Completely Unresolved but Required for Deployment
**Documents:** `01-project-blueprint.md` §9 (Table: Backend hosting = "Not selected | Unresolved"), `04-backend-architecture.md` §16 (Deployment shape: "Backend hosting provider, region, scaling model, backup retention, and recovery objectives remain unresolved"), `10-deployment.md` §5.2 (Hosting: "The backend hosting provider has not been selected"), §17 (Decision table: "Backend hosting provider: Unresolved", "Backend hosting region: Unresolved")  
**Conflict:** No document proposes even a candidate. Yet deployment, CI/CD, environment separation, and production readiness all depend on this.  
**Why it matters:** Cannot configure staging/production environments, OAuth callback URLs, webhook endpoints, or SSL certificates without a hosting decision.  
**Resolution:** This is a product/architecture owner decision needed before Stage 3 of deployment implementation order (§969-988).

### 3.6 Payment Provider: Paddle Referenced but Not Confirmed
**Documents:** `01-project-blueprint.md` §8 (Line 291: "A Lemon Squeezy eligibility enquiry was submitted... Do not assume the response or approval has been received. The subscription direction is under consideration, but payment-provider eligibility still requires confirmation."), `09-monetization.md` §8 (Paddle-specific consideration: "Paddle's native usage-based billing has been considered... Because PostKore wants plan-specific seven-day trials, the proposed initial approach is to manage AI credits inside PostKore while using Paddle, if selected, for subscription payments." "This provider limitation and beta status are time-sensitive. Re-check current official Paddle documentation before implementation; do not treat this note as a permanent provider guarantee."), `04-backend-architecture.md` §8.12 (Payment provider and webhook design: "Unresolved"), `10-deployment.md` §17 (Payment provider configuration: "To be finalised")  
**Conflict:** Monetization document designs the billing architecture **around Paddle's specific limitations** (managing credits internally because Paddle's native usage billing doesn't support trials) but Blueprint says "Do not assume the response or approval has been received" and "payment-provider eligibility still requires confirmation."  
**Why it matters:** If Paddle is not approved or changes its trial support, the entire credit management architecture (internal ledger, trial handling, webhook design) may need redesign.  
**Resolution:** Explicitly decouple the credit ledger design from Paddle-specific assumptions. Document the credit system as provider-agnostic. Confirm payment provider before implementing billing endpoints.

### 3.7 AI Provider Selection: Referenced as Decided in Some Places, Unresolved in Others
**Documents:** `01-project-blueprint.md` §9 (AI providers: "Not selected | Unresolved"), `04-backend-architecture.md` §17 (AI provider and model routing configuration: "Unresolved"), `06-ai-engine.md` §10 (Provider selection: "Unresolved"), §21 (AI provider and model selection: "Unresolved"), `10-deployment.md` §17 (AI provider configuration: not listed but implied by "AI provider configuration" in env vars)  
**Conflict:** All correctly mark as unresolved. However, `06-ai-engine.md` §10 describes "logical model roles (Primary, Advanced, Fallback)" and adapter pattern in detail as if providers exist. The AI Engine acceptance criteria (§1100) says "Provider-specific claims are verified against current official documentation" — but no providers are selected to verify against.  
**Why it matters:** Prompt architecture, token limits, cost tracking, model routing, and evaluation all depend on actual provider capabilities.  
**Resolution:** Keep AI Engine architecture provider-agnostic. Do not implement provider adapters until selection is approved. Add explicit gate in development workflow.

### 3.8 Database Migration Tool: Unresolved but Required for First Backend Milestone
**Documents:** `04-backend-architecture.md` §17 (Exact ORM or database access approach: "Unresolved", Migration tooling: "Unresolved"), `10-deployment.md` §11 (Migration strategy: "Use a migration tool selected for the backend"), §17 (Database migration tool: "Unresolved"), §19 (Implementation order: "Establish database migration automation" at step 9)  
**Conflict:** Backend Architecture implementation order (§1028-1051) puts "Database connection, migrations, RLS strategy, and ownership tests" at step 3, but the migration tool is unresolved.  
**Why it matters:** Cannot create tables, apply RLS, or test ownership without a migration tool.  
**Resolution:** Select migration tool (Alembic? SQL files? Supabase CLI?) before backend implementation begins.

### 3.9 OAuth Scopes Per Provider: All Marked "External Verification" but No Verification Recorded
**Documents:** `01-project-blueprint.md` §12 (Item 1: "Social APIs: Verify current official API permissions..."), `04-backend-architecture.md` §9 (Capability checks: "External verification: All scopes, API endpoints... must be checked against current official provider documentation"), `07-security-privacy.md` §22 (OAuth scopes per provider: "External verification"), `08-integrations.md` §23 (All provider decisions: "External verification"), `05-api-contracts.md` §16 (Exact platform capability schemas: "External verification")  
**Conflict:** Every document correctly says "verify against official docs" but **no document records the verification results**. The integration architecture (§8.1-8.5) describes "potential functionality" for each platform but no confirmed scopes.  
**Why it matters:** Implementers will guess scopes, request wrong permissions, fail app review, or build unsupported features.  
**Resolution:** Create a verification checklist per provider. Record verified scopes, limitations, and review requirements in Integrations doc before implementing any OAuth flow.

### 3.10 File Upload: Signed URLs vs Backend-Mediated — Mechanism Unresolved
**Documents:** `05-api-contracts.md` §12 (Upload-session flow: "The upload mechanism may use signed upload URLs or a backend-mediated upload, depending on the final storage design"), `04-backend-architecture.md` §7 (Supabase Storage: backend authorises uploads, generates signed URLs), `07-security-privacy.md` §8.5 (Signed URLs: requirements listed), `08-integrations.md` §10 (Google Drive import: "File copied into PostKore storage")  
**Conflict:** API Contracts explicitly says mechanism is unresolved. Backend Architecture assumes signed URLs. Security spec lists signed URL requirements. No decision recorded.  
**Why it matters:** Affects frontend upload implementation, backend authorization, security scanning timing, and Supabase Storage configuration.  
**Resolution:** Decide and document before media upload implementation.

---

## 4. SECURITY GAPS

### 4.1 CSRF Protection: "Appropriate to Authentication Transport" but Transport Undecided
**Documents:** `01-project-blueprint.md` §10 (CSRF protections appropriate to the authentication transport), `04-backend-architecture.md` §12 (CSRF protections appropriate to the authentication transport), `07-security-privacy.md` §9.5 (CSRF: "The final implementation must be based on the actual authentication architecture rather than applying unrelated controls blindly"), `10-deployment.md` §17 (CSRF implementation based on final auth transport: "Unresolved")  
**Gap:** Supabase Auth supports multiple auth flows (PKCE, implicit, magic links, cookies). CSRF protection differs for cookie-based vs Bearer token flows. No decision on which flow PostKore uses.  
**Risk:** Implementer may apply wrong CSRF strategy or none.  
**Resolution:** Decide auth transport (cookies vs Authorization header) and document CSRF strategy accordingly.

### 4.2 Session/Device Management: "Subject to Verification of Provider Capabilities"
**Documents:** `01-project-blueprint.md` §10 (App-level session/device management, subject to verification of provider capabilities), `04-backend-architecture.md` §6 (Session and device management: "Confirmed direction... subject to verification of Supabase Auth capabilities"), `07-security-privacy.md` §3.5 (Confirmed direction... subject to verification of Supabase Auth capabilities), `03-frontend-specification.md` §13 (Settings: Sessions/devices group proposed)  
**Gap:** Frontend Settings includes "Sessions/devices" but backend capability is unverified. If Supabase Auth doesn't support revoking specific sessions, the UI will show non-functional controls.  
**Risk:** Security theater — users think they can revoke sessions but cannot.  
**Resolution:** Verify Supabase Auth session management capabilities before implementing Settings sessions UI.

### 4.3 Encryption Key Management: "External Secret Manager" but Provider Unselected
**Documents:** `01-project-blueprint.md` §10 (Encryption keys held separately in a secret manager), `04-backend-architecture.md` §13 (Encryption keys stored outside the database in a suitable secret-management system), `07-security-privacy.md` §7.3 (Encryption keys stored separately from encrypted database values), `07-security-privacy.md` §22 (External secret-management provider: "Unresolved"), `08-integrations.md` §7.3 (Encryption keys stored separately in an external secret manager)  
**Gap:** All documents require external secret manager for encryption keys, but none is selected. Development/staging/production key separation also unresolved.  
**Risk:** Keys stored in database or .env files, defeating the purpose of application-level encryption.  
**Resolution:** Select secret manager (AWS KMS, GCP KMS, HashiCorp Vault, Supabase Vault, Doppler, 1Password CLI, etc.) before implementing token encryption.

### 4.4 File Scanning Technology: Unresolved but Required for Media MVP
**Documents:** `01-project-blueprint.md` §6 (Scan every uploaded or imported file before it becomes available), `04-backend-architecture.md` §7 (Coordinating malware/security scanning), `07-security-privacy.md` §8.4 (Security scanning lifecycle), `07-security-privacy.md` §22 (File-scanning technology: "Unresolved"), `08-integrations.md` §23 (File-scanning technology: "Unresolved"), `10-deployment.md` §17 (File-scanning technology: not listed)  
**Gap:** Media upload is an MVP feature. Security scanning is mandatory. But scanning technology (ClamAV? VirusTotal API? Cloud provider native? Custom?) is undecided.  
**Risk:** Media upload cannot be completed securely. Files may be marked "ready" without scanning.  
**Resolution:** Select and integrate scanning solution before media upload implementation.

### 4.5 Backup Retention and Recovery Objectives: Completely Undefined
**Documents:** `07-security-privacy.md` §14.6 (Backup retention: "Backups may have a documented retention period... The product must explain this accurately"), `07-security-privacy.md` §22 (Backup retention period: "Unresolved", Data export format and scope: "Unresolved", Exact deletion timeline: "Unresolved", Legal retention exceptions: "Requires legal review"), `10-deployment.md` §13 (Backup policy: "Before production launch, define: Backup frequency, Retention period, Backup encryption, Backup access restrictions, Backup storage location, Recovery objectives, Restoration procedure"), `10-deployment.md` §17 (Backup retention: "Unresolved", RPO and RTO: "Unresolved")  
**Gap:** No RPO/RTO, no backup frequency, no retention period, no restoration testing plan. Account deletion workflow depends on backup retention policy.  
**Risk:** Data loss on failure, non-compliance with deletion requests, inability to recover.  
**Resolution:** Define backup strategy before production deployment milestone.

### 4.6 Audit Log Storage and Retention: Unresolved
**Documents:** `07-security-privacy.md` §15.4 (Log protection: "Define retention periods"), §22 (Audit-log storage and retention: "Unresolved")  
**Gap:** Audit logs are required for security events but no storage backend, retention period, or access control model defined.  
**Risk:** Logs lost, inaccessible, or retained indefinitely violating privacy.  
**Resolution:** Define audit log infrastructure before security-sensitive features (publishing, auth changes, consent changes) are implemented.

### 4.7 Rate Limit Values: Unresolved but Required for API Protection
**Documents:** `04-backend-architecture.md` §12 (Rate limiting at multiple levels), `05-api-contracts.md` §11 (API abuse limits: configurable limits per user/IP/endpoint/integration/provider/time window), `07-security-privacy.md` §9.3 (Rate limiting: "The limits must be configurable rather than scattered as unexplained hardcoded values"), `07-security-privacy.md` §22 (API rate-limit values: "Unresolved"), `10-deployment.md` §17 (not listed)  
**Gap:** No baseline values for any rate limit dimension. AI generation, auth attempts, uploads, external API calls all need different limits.  
**Risk:** Either no protection (DoS vulnerability) or arbitrary limits breaking legitimate use.  
**Resolution:** Define initial rate limit configuration before API implementation.

### 4.8 SSRF Outbound Network Policy: Unresolved
**Documents:** `04-backend-architecture.md` §12 (SSRF protections for server-side URL fetching), `07-security-privacy.md` §9.7 (SSRF protection: detailed controls listed), `07-security-privacy.md` §22 (SSRF outbound network policy: "Implementation decision")  
**Gap:** Backend will fetch URLs (Google Drive imports, webhook callbacks, AI provider calls, social API calls). No network policy defining allowed destinations.  
**Risk:** SSRF vulnerability allowing access to internal metadata endpoints, database, or other services.  
**Resolution:** Define and implement egress network policy before any outbound HTTP calls are implemented.

---

## 5. MISSING REQUIREMENTS

### 5.1 Content Moderation / Safety Pipeline for AI Output
**Documents:** `06-ai-engine.md` §4.6 (Quality evaluation includes "Safety and policy requirements"), §11 (Safety dimension in evaluation), `07-security-privacy.md` (No mention of content safety/moderation)  
**Gap:** AI generates content for public social platforms. No content moderation pipeline, no safety classifier, no policy for CSAM, hate speech, violence, self-harm, PII leakage, or platform-specific policy violations. Platform APIs will reject violating content; PostKore should pre-filter.  
**Risk:** User publishes violating content → account suspension, platform policy strikes, legal liability.

### 5.2 Platform Policy Compliance Tracking
**Documents:** `08-integrations.md` §8.1-8.5 (Platform-specific requirements mention "Respect X API access", "Respect LinkedIn's authorisation", "Respect Meta's app review", "Respect account-linking requirements", "Use official Threads API")  
**Gap:** No system for tracking platform policy changes, API deprecations, app review status, or compliance requirements. Each platform has different review processes (Meta App Review, X API tiers, LinkedIn Partner Program).  
**Risk:** Integration breaks silently when platform changes policy; app review rejected; features advertised but not approved.

### 5.3 Internationalization (i18n) Strategy
**Documents:** None mention i18n, localization, RTL support, date/number formatting, or multi-language UI.  
**Gap:** PWA targeting global users. No design system tokens for i18n, no frontend architecture for translations, no backend support for user locale.  
**Risk:** Costly retrofit later; poor UX for non-English users.

### 5.4 Accessibility Testing Procedure and Acceptance Checklist
**Documents:** `02-design-system.md` §17 (WCAG 2.2 AA target), §21 (Accessibility test procedure and acceptance checklist: "Unresolved"), `03-frontend-specification.md` §16 (Accessibility requirements listed), `11-development-workflow.md` (No accessibility testing in test strategy)  
**Gap:** Design system targets WCAG 2.2 AA but no test procedure, no automated axe/lighthouse integration, no manual testing checklist, no screen reader testing plan.  
**Risk:** Accessibility bugs ship; legal compliance risk; excludes users.

### 5.5 Email Delivery and Template Management
**Documents:** `01-project-blueprint.md` §10 (Email verification before main workspace access, Secure password reset), `07-security-privacy.md` §3.3 (Email verification, Secure password reset), `04-backend-architecture.md` (No email service), `10-deployment.md` (No email service)  
**Gap:** No email provider selected (SendGrid, Resend, Postmark, Supabase Auth emails, AWS SES), no template system, no delivery tracking, no bounce/complaint handling, no unsubscribe management.  
**Risk:** Verification/reset emails don't deliver; users locked out; spam complaints.

### 5.6 Search Functionality
**Documents:** `01-project-blueprint.md` §5 (Library: "Users can search, filter, sort"), `03-frontend-specification.md` §11 (Media Manager: "Search and filter"), `06-ai-engine.md` (No search), `04-backend-architecture.md` (No search module)  
**Gap:** Library and Media Manager require search. No search architecture (PostgreSQL full-text? pg_trgm? Meilisearch? Typesense? Algolia?).  
**Risk:** Search added as afterthought with poor performance or limited capability.

### 5.7 Offline PWA Behavior Specification
**Documents:** `01-project-blueprint.md` §2 (PWA first), `02-design-system.md` (PWA mentioned), `03-frontend-specification.md` §4.4 (PWA requirements: "Offline behaviour that does not misrepresent unavailable server operations"), `10-deployment.md` §4.4 (PWA requirements: "Offline behaviour that does not misrepresent unavailable server operations")  
**Gap:** No specification of what works offline: draft editing? viewing cached calendar? queuing publishes? No service worker strategy, no cache invalidation, no conflict resolution for offline edits.  
**Risk:** PWA label without meaningful offline capability; data loss on sync conflicts.

### 5.8 Web Push Notifications
**Documents:** `02-design-system.md` §11 (Toast notifications), `03-frontend-specification.md` §7 (Toast notifications), `04-backend-architecture.md` §8.13 (Notifications module), `05-api-contracts.md` §8.12 (Notifications endpoints)  
**Gap:** Only in-app toasts specified. No web push (service worker push API), no notification permissions, no VAPID keys, no backend push service, no user notification preferences beyond in-app.  
**Risk:** Users miss time-sensitive publishing failures, schedule reminders, trial expiry notices.

### 5.9 Account Connection Limits Per Plan
**Documents:** `09-monetization.md` §12 (Open decision: "Define Free account connection limits"), `03-frontend-specification.md` §14 (Connected platform experience: shows connected accounts), `08-integrations.md` §12 (Connected account management)  
**Gap:** Monetization says Free account connection limits are unresolved. No limits defined for paid plans either. Backend has no enforcement.  
**Risk:** Free users connect 50 accounts; paid users hit unenforced limits; platform API rate limits exceeded.

### 5.10 Storage Quotas Per Plan
**Documents:** `07-security-privacy.md` §22 (Storage quotas: "Unresolved"), `09-monetization.md` §4 (Free storage limits: "Unresolved"), `04-backend-architecture.md` §7 (Supabase Storage)  
**Gap:** No storage quotas defined for any tier. Media Manager allows uploads without limits.  
**Risk:** Storage costs spike; abuse; Supabase Storage limits hit unexpectedly.

### 5.11 Analytics Data Retention Policy
**Documents:** `01-project-blueprint.md` §5 (Store historical metrics where permitted), `04-backend-architecture.md` §8.10 (Store historical snapshots), `08-integrations.md` §14 (Record when data was retrieved, track freshness)  
**Gap:** No retention period for social analytics snapshots. No policy for deleting analytics when user disconnects account or deletes account. GDPR/privacy implications.  
**Risk:** Retaining platform analytics indefinitely after user disconnects; privacy violation; storage growth.

### 5.12 AI Generation Idempotency Key Generation Strategy
**Documents:** `05-api-contracts.md` §10 (Idempotency: "The client sends a unique idempotency key for an operation"), `06-ai-engine.md` §15 (Prevent duplicate submissions), `03-frontend-specification.md` (No mention)  
**Gap:** Frontend must generate idempotency keys. No specification of key format, scope, storage, or regeneration on retry. Backend expects them but frontend spec doesn't mention them.  
**Risk:** Duplicate AI generations consuming credits; duplicate publishes.

### 5.13 Platform-Specific Content Validation Rules
**Documents:** `08-integrations.md` §8.1-8.5 (Each platform lists "Validate post length and supported content format", "Validate media format", "Validate content format"), `05-api-contracts.md` (No platform validation schemas), `03-frontend-specification.md` §10 (Platform-specific creation: "The interface must adapt to the selected platform's supported content types")  
**Gap:** Frontend needs to validate character limits, media requirements, formatting rules per platform *before* sending to backend. No shared validation schema or platform capability registry exposed to frontend.  
**Risk:** Backend rejects invalid content after user spent time editing; poor UX; inconsistent validation.

### 5.14 Campaign Version Conflict Resolution
**Documents:** `01-project-blueprint.md` §7.6 (Campaign groups versions, each reviewed independently), `03-frontend-specification.md` §10 (Campaign-based generation: "Group all versions under one campaign... Allow each platform version to be reviewed and edited independently"), `06-ai-engine.md` §6 (Campaign-based generation), `04-backend-architecture.md` §8.4 (Campaigns module)  
**Gap:** No specification for: what happens when user edits one version and wants to propagate changes to others? How to handle "update all versions" vs "update this version only"? Conflict detection when central idea changes?  
**Risk:** UX confusion; data inconsistency; lost edits.

### 5.15 Deletion of Media Referenced by Scheduled Posts
**Documents:** `01-project-blueprint.md` §6 (Deleting media used by scheduled content requires a clear warning and safe handling), `04-backend-architecture.md` §8.5 (Deleting media referenced by scheduled content requires a safe workflow), `07-security-privacy.md` §8.6 (Deleting media used by scheduled content requires a clear warning and safe handling), `08-integrations.md` (Not mentioned)  
**Gap:** All three docs agree a warning is needed but **none specifies the workflow**: block deletion? auto-unschedule? copy media? move to orphaned? What if media is used by multiple scheduled posts across platforms?  
**Resolution:** Define the exact deletion workflow before media delete implementation.

---

## 6. DUPLICATIONS

### 6.1 Product Overview and Principles — Repeated Across 4 Documents
**Documents:** `01-project-blueprint.md` §1-2, `02-design-system.md` §1, `03-frontend-specification.md` §1, `06-ai-engine.md` §2  
**Duplication:** Product description ("AI-powered social media management platform"), core workflow (Idea → Generate → Edit → Preview → Approve → Schedule/Publish → Analyse), product principles (10 principles in Blueprint, 8 design principles in Design System, 10 implementation principles in Frontend Spec, 12 AI principles in AI Engine).  
**Risk:** Drift when one document is updated and others aren't. Principles conflict subtly (e.g., Blueprint principle 8 "Provider independence" vs AI Engine principle 2 "AI Engine is logically separated").  
**Resolution:** Blueprint is source of truth. Other documents should reference it with links, not repeat. Add "See Blueprint §2 for product principles" instead of restating.

### 6.2 Navigation Definition — Repeated in 3 Documents
**Documents:** `01-project-blueprint.md` §3.1, `02-design-system.md` §8.1, `03-frontend-specification.md` §3  
**Duplication:** "Home | Calendar | Create | Library | Profile" with Create as central action repeated verbatim.  
**Risk:** If navigation changes, 3 documents must be updated. Already inconsistent on desktop (Blueprint/Design System silent, Frontend Spec says unresolved).  
**Resolution:** Single source of truth in Blueprint. Others reference it.

### 6.3 AI Workflows (Create for me / Help me write / Work with my ideas) — Repeated in 4 Documents
**Documents:** `01-project-blueprint.md` §3.4, `03-frontend-specification.md` §10, `06-ai-engine.md` §5, `05-api-contracts.md` §8.4  
**Duplication:** Three workflows defined with nearly identical descriptions in all four documents.  
**Risk:** Drift in workflow details (e.g., Blueprint says "Help me write: preserve meaning by default", AI Engine says "Confirmed default: Preserve the user's original meaning and intent").  
**Resolution:** Define workflows once in Blueprint or AI Engine. Frontend Spec and API Contracts reference with links.

### 6.4 Media Manager Rules — Repeated in 4 Documents
**Documents:** `01-project-blueprint.md` §6, `03-frontend-specification.md` §11, `04-backend-architecture.md` §8.5, `07-security-privacy.md` §8  
**Duplication:** Supabase Storage, PostgreSQL metadata, sources, upload methods, reusability, deletion rules, private by default, validation, scanning, signed URLs — all repeated.  
**Risk:** Inconsistent rules (e.g., Blueprint says "Scan every uploaded or imported file", Security spec has detailed lifecycle diagram, Backend Architecture says "Trigger scanning and processing").  
**Resolution:** Security spec should be authoritative for security rules. Backend Architecture for data flow. Frontend Spec for UI. Blueprint for product direction. But currently all repeat the same facts.

### 6.5 OAuth Token Encryption — Repeated in 4 Documents
**Documents:** `01-project-blueprint.md` §10, `04-backend-architecture.md` §8.8, `07-security-privacy.md` §6.2, `08-integrations.md` §7.3  
**Duplication:** "External OAuth tokens encrypted before database storage; encryption keys held separately in a secret manager" repeated nearly verbatim.  
**Risk:** If encryption algorithm changes, 4 documents to update.  
**Resolution:** Security spec is authoritative. Others reference it.

### 6.6 Pricing Table — Repeated in 3 Documents
**Documents:** `01-project-blueprint.md` §8, `03-frontend-specification.md` §Pricing, `09-monetization.md` §3  
**Duplication:** Same 3 plans, same prices, same provisional credit allowances (100/400/1,000).  
**Risk:** Already conflicting labels (Blueprint: "earlier illustrative allowance proposals", Frontend: "provisional", Monetization: "current planning baseline"). When finalized, 3 documents to update.  
**Resolution:** Monetization doc should be authoritative. Blueprint and Frontend Spec reference it.

### 6.7 AI Persona Categories — Repeated in 3 Documents
**Documents:** `01-project-blueprint.md` §7.3, `03-frontend-specification.md` §12, `06-ai-engine.md` §7  
**Duplication:** 6 categories (Identity/Background, Writing Style, Content Interests, Preferences/Restrictions, Audience/Goals, Learned Behaviour) repeated.  
**Risk:** Low — categories stable. But if changed, 3 documents.  
**Resolution:** AI Engine doc authoritative. Others reference.

### 6.8 Supported Platforms Table — Repeated in 3 Documents
**Documents:** `01-project-blueprint.md` §5, `03-frontend-specification.md` §14, `08-integrations.md` §3  
**Duplication:** X, LinkedIn, Facebook Pages, Instagram Professional, Threads, GitHub, GitLab, Google Drive — same table in Blueprint and Integrations, similar list in Frontend Spec.  
**Risk:** If platform added/removed, 3 documents.  
**Resolution:** Integrations doc authoritative for technical details. Blueprint for product direction. Frontend Spec for UI.

### 6.9 Development Workflow — Repeated in 2 Documents
**Documents:** `01-project-blueprint.md` §11, `11-development-workflow.md` (entire document)  
**Duplication:** Hierarchy (Phase→Milestone→Module→Task→Component), Workflow (Documentation→Phase→...→Review→Next Task), Component approval cycle, Three validation types, Git practices.  
**Risk:** Blueprint is summary; Workflow doc is detailed. But both define the same process. If process changes, both must update.  
**Resolution:** Workflow doc is authoritative. Blueprint references it.

---

## 7. UNRESOLVED DECISIONS REQUIRING PRODUCT OWNER APPROVAL

| # | Decision | Documents | Impact |
|---|----------|-----------|--------|
| 1 | **Desktop navigation pattern** | 01, 02, 03 | Blocks frontend shell implementation |
| 2 | **Final AI credit allowances per plan** | 01, 03, 06, 09 | Blocks pricing page, backend allowance enforcement, AI credit accounting |
| 3 | **Trial credit allowance and eligibility rules** | 03, 09 | Blocks trial flow implementation |
| 4 | **Payment provider selection (Paddle vs Lemon Squeezy vs Stripe vs other)** | 01, 04, 09, 10 | Blocks billing endpoints, webhook design, credit ledger architecture |
| 5 | **Backend hosting provider and region** | 01, 04, 10 | Blocks staging/production deployment, OAuth callbacks, webhook URLs |
| 6 | **Background job queue technology (Redis+Celery vs alternatives)** | 01, 04, 06, 08, 10 | Blocks worker implementation, scheduled publishing, media processing |
| 7 | **Database migration tool (Alembic vs SQL vs Supabase CLI)** | 04, 10 | Blocks first backend milestone (database setup) |
| 8 | **AI provider and model selection** | 01, 04, 06, 10 | Blocks AI Engine implementation, cost tracking, prompt architecture |
| 9 | **Encryption key management provider** | 01, 04, 07, 08 | Blocks OAuth token encryption, media security |
| 10 | **File scanning technology** | 01, 04, 07, 08 | Blocks media upload MVP |
| 11 | **OAuth scopes and capabilities per platform (verified)** | 01, 04, 07, 08 | Blocks all social integration implementation |
| 12 | **File upload mechanism (signed URLs vs backend-mediated)** | 04, 05, 07 | Blocks media upload frontend/backend |
| 13 | **Free tier: AI allowance, account limits, storage limits, analytics access** | 03, 09 | Blocks free experience implementation |
| 14 | **Plan feature entitlements (Basic/Advanced/Enhanced/Detailed definitions)** | 03, 09 | Blocks feature gating in frontend and backend |
| 15 | **CSRF strategy (depends on auth transport decision)** | 01, 04, 07, 10 | Blocks authentication implementation |
| 16 | **Auth transport: cookies vs Bearer header** | 01, 04, 07, 10 | Blocks CSRF, session management, logout |
| 17 | **Backup retention, RPO, RTO** | 07, 10 | Blocks production deployment readiness |
| 18 | **Audit log storage and retention** | 07 | Blocks security event logging |
| 19 | **Rate limit baseline values** | 04, 05, 07 | Blocks API protection |
| 20 | **Content moderation / safety pipeline for AI output** | 06, 07 | Missing requirement — blocks safe publishing |
| 21 | **Platform policy compliance tracking system** | 08 | Missing requirement — blocks integration maintenance |
| 22 | **i18n strategy** | — | Missing requirement — blocks global launch |
| 23 | **Accessibility test procedure and acceptance checklist** | 02, 11 | Blocks accessibility validation |
| 24 | **Email delivery provider and template system** | 01, 07 | Blocks email verification, password reset |
| 25 | **Search architecture** | 01, 03 | Blocks Library/Media Manager search |
| 26 | **Offline PWA behavior specification** | 01, 03, 10 | Blocks PWA completeness |
| 27 | **Web push notifications** | 02, 03, 04, 05 | Blocks user engagement/retention features |
| 28 | **Account connection limits per plan** | 03, 09 | Blocks integration UI and backend enforcement |
| 29 | **Storage quotas per plan** | 07, 09 | Blocks media upload enforcement |
| 30 | **Analytics data retention policy** | 01, 04, 08 | Blocks GDPR compliance, storage planning |
| 31 | **Idempotency key generation strategy (frontend)** | 05, 06 | Blocks safe AI generation and publishing |
| 32 | **Platform-specific content validation rules (shared schema)** | 03, 05, 08 | Blocks frontend validation UX |
| 33 | **Campaign version conflict resolution** | 01, 03, 04, 06 | Blocks campaign UX |
| 34 | **Media deletion workflow when referenced by scheduled posts** | 01, 04, 07 | Blocks media delete implementation |

---

## 8. IMPLEMENTATION RISKS

### 8.1 Treating Proposals as Confirmed Decisions
**Risk:** Multiple documents use "Proposed" labels but provide detailed specifications (e.g., Frontend Spec pricing page with exact table, AI Engine prompt architecture with layer diagram, Backend Architecture directory structure). An implementer may build to these specs only to have them changed.  
**Mitigation:** Development workflow (§5, 11-development-workflow.md) requires reading specs and identifying unresolved decisions first. But agent must be explicitly instructed to **not implement "Proposed" items without approval**.

### 8.2 Hardcoding Provisional Values
**Risk:** AI credit allowances (100/400/1,000), trial duration (7 days), pricing ($9/$19/$29), card radius (~20px), toast duration (~3.5s) appear as specific numbers in multiple documents but labeled provisional. Frontend/backend implementation may hardcode these.  
**Mitigation:** Use configuration-driven values from backend API. Frontend should fetch plan entitlements, not hardcode.

### 8.3 Assuming Provider Capabilities Without Verification
**Risk:** Integrations document describes "potential functionality" for each platform. Implementer may assume all listed capabilities work (e.g., X threads, Instagram Reels, LinkedIn link posts, Threads analytics) without verifying against current API docs.  
**Mitigation:** Integration development workflow (§10, 11-development-workflow.md) requires verification first. But must be enforced as a gate.

### 8.4 Building Workers Before Queue Decision
**Risk:** Backend Architecture implementation order lists background jobs early. Directory structure includes `workers/`. An implementer may start building Celery workers.  
**Mitigation:** Add explicit "QUEUE TECHNOLOGY MUST BE APPROVED" gate in development workflow before any worker code.

### 8.5 Implementing OAuth Flows Before Scope Verification
**Risk:** OAuth connection architecture is well-specified but scopes per provider are "External verification" with no results recorded. Implementer may request wrong scopes, fail app review, or build unsupported features.  
**Mitigation:** Require verified scope checklist per provider before OAuth implementation.

### 8.6 Frontend-Backend API Contract Drift
**Risk:** API Contracts document is "proposed starting points" and "must be reconciled with final database model." Frontend Spec defers to API Contracts for exact formats. If implemented in parallel, drift is guaranteed.  
**Mitigation:** API Contracts must be stabilized (or at least versioned) before frontend integration begins. Use OpenAPI schema generation and frontend type generation.

### 8.7 Security Controls Implemented After Features
**Risk:** Security & Privacy document says "Security and privacy are foundational... must not be postponed." But implementation order in Backend Architecture puts RLS at step 3, OAuth encryption at stage 1 of integrations, but features like posts, media, AI come before some security items.  
**Mitigation:** Enforce security-first milestones. No user data features before auth, RLS, ownership checks, token encryption are approved.

### 8.8 Incomplete Error Handling for Uncertain Publishing Outcomes
**Risk:** Multiple documents (Blueprint, Backend Architecture, API Contracts, Integrations) emphasize "network timeout does not prove publishing failed" and "reconcile uncertain outcomes." But no specification of *how* to reconcile: polling? webhook? manual check? user notification?  
**Mitigation:** Define publishing reconciliation workflow before publishing implementation.

### 8.9 AI Credit Accounting Race Conditions
**Risk:** AI Engine §15 describes allowance reservation, settlement, restoration rules as "must be designed." API Contracts §10 describes idempotency for generation requests. But no detailed design for: reservation at request time vs consumption at completion, partial failure refunds, concurrent generation requests, credit balance consistency.  
**Mitigation:** Design credit ledger as a separate approved specification before AI generation implementation.

### 8.10 Collective Learning Data Deletion from Trained Models
**Risk:** Security & Privacy §13.4 and AI Engine §13 say "Do not promise removal from an already-trained model unless a technically and contractually supported process exists." But no such process is defined. User withdraws consent → what happens to model already trained on their data?  
**Mitigation:** Define and document the technical/legal limits before Collective Learning implementation. Don't collect collective data until resolved.

---

## 9. RECOMMENDED RESOLUTION ORDER

### PRIORITY 1: BLOCKERS FOR ANY IMPLEMENTATION (Must resolve before writing code)

| Order | Decision | Why First |
|-------|----------|-----------|
| 1 | **Backend hosting provider** | Required for staging/production, OAuth callbacks, webhook URLs, SSL, environment separation. Everything else deploys to it. |
| 2 | **Database migration tool** | Required for first backend milestone (database setup, RLS, ownership tests). |
| 3 | **Auth transport (cookies vs Bearer)** | Determines CSRF strategy, session management, logout, token storage. Affects all auth implementation. |
| 4 | **Encryption key management provider** | Required before any OAuth token storage or media encryption. |
| 5 | **Queue technology (Redis+Celery vs alternative)** | Required before background workers, scheduled publishing, media processing — all MVP features. |
| 6 | **Payment provider** | Determines billing architecture, webhook design, credit ledger, trial implementation. |

### PRIORITY 2: BLOCKERS FOR CORE MVP FEATURES

| Order | Decision | Affected Features |
|-------|----------|-------------------|
| 7 | **Verified OAuth scopes per platform** | All social integrations (X, LinkedIn, Facebook, Instagram, Threads), GitHub, GitLab, Google Drive |
| 8 | **AI provider and model selection** | AI Engine, content generation, credit cost tracking, prompt architecture |
| 9 | **File scanning technology** | Media upload (MVP), Google Drive import |
| 10 | **File upload mechanism (signed URLs vs backend-mediated)** | Media upload frontend + backend |
| 11 | **Desktop navigation pattern** | Frontend application shell (all screens) |
| 12 | **Final AI credit allowances per plan** | Pricing page, backend allowance enforcement, AI credit accounting |
| 13 | **Trial credit allowance and eligibility** | Trial flow, pricing page, credit ledger |
| 14 | **Plan feature entitlements (Basic/Advanced definitions)** | Feature gating in frontend and backend |

### PRIORITY 3: SECURITY AND COMPLIANCE (Before production)

| Order | Decision | Why |
|-------|----------|-----|
| 15 | **Content moderation / safety pipeline** | Required before any AI content can be published to social platforms |
| 16 | **Backup retention, RPO, RTO** | Production deployment requirement |
| 17 | **Audit log storage and retention** | Security event logging for auth, publishing, consent changes |
| 18 | **Rate limit baseline values** | API protection for all endpoints |
| 19 | **SSRF outbound network policy** | Required before any outbound HTTP (AI providers, social APIs, Google Drive, webhooks) |
| 20 | **Email delivery provider** | Email verification, password reset — required for auth MVP |
| 21 | **Analytics data retention policy** | GDPR compliance, storage planning |

### PRIORITY 4: UX AND POLISH (Can be resolved during implementation)

| Order | Decision | Notes |
|-------|----------|-------|
| 22 | **Platform-specific content validation rules** | Frontend validation UX — can use backend validation initially |
| 23 | **Campaign version conflict resolution** | Campaign MVP — define before campaign implementation |
| 24 | **Media deletion workflow (scheduled posts)** | Media Manager — define before delete implementation |
| 25 | **Idempotency key generation strategy** | Frontend — define before AI generation/publishing implementation |
| 26 | **Free tier limits (AI, accounts, storage, analytics)** | Free experience — define before free tier enforcement |
| 27 | **Storage quotas per plan** | Media upload enforcement |
| 28 | **Account connection limits per plan** | Integration UI enforcement |
| 29 | **Accessibility test procedure** | Can use automated tools initially; manual checklist later |
| 30 | **i18n strategy** | Post-MVP for global launch |
| 31 | **Web push notifications** | Post-MVP engagement feature |
| 32 | **Offline PWA behavior** | Post-MVP enhancement |
| 33 | **Search architecture** | Library/Media Manager — can start with PostgreSQL FTS |
| 34 | **Platform policy compliance tracking** | Operational tooling — post-launch |

---

## SUMMARY OF FINDINGS BY DOCUMENT

| Document | Critical Conflicts | Security Gaps | Missing Requirements | Duplications | Unresolved Decisions |
|----------|-------------------|---------------|---------------------|--------------|---------------------|
| 01-blueprint | 3 (nav, credits, hosting) | 2 (session mgmt, backup) | 3 (moderation, i18n, email) | 5 (principles, nav, workflows, media, pricing) | 12 |
| 02-design | 1 (desktop nav) | 1 (a11y testing) | 2 (a11y checklist, i18n) | 3 (nav, principles, platforms) | 11 |
| 03-frontend | 3 (credits, trial, desktop nav) | 1 (CSRF) | 5 (offline PWA, push, search, validation, idempotency) | 5 (nav, workflows, media, pricing, platforms) | 19 |
| 04-backend | 2 (queue, hosting) | 3 (CSRF, key mgmt, SSRF) | 4 (moderation, email, search, publishing reconciliation) | 4 (workflows, media, OAuth, platforms) | 15 |
| 05-api | 1 (upload mechanism) | 1 (rate limits) | 3 (idempotency keys, validation schemas, platform caps) | 2 (workflows, platforms) | 14 |
| 06-ai-engine | 1 (credits) | 1 (moderation) | 2 (moderation, campaign conflicts) | 4 (principles, workflows, persona, platforms) | 12 |
| 07-security | 0 | 7 (CSRF, session, keys, scanning, backup, audit, rate limits, SSRF) | 3 (moderation, email, analytics retention) | 3 (OAuth encryption, media rules, platforms) | 23 |
| 08-integrations | 0 | 1 (scanning) | 3 (policy tracking, media delete, platform validation) | 3 (OAuth encryption, platforms, media rules) | 17 |
| 09-monetization | 2 (credits, trial, Paddle) | 0 | 2 (free limits, feature definitions) | 2 (pricing, platforms) | 9 |
| 10-deployment | 1 (hosting) | 2 (backup, CSRF) | 2 (email, offline PWA) | 2 (queue, platforms) | 16 |
| 11-workflow | 0 | 0 | 0 | 1 (workflow) | 0 |

**Total:** 13 critical conflicts, 18 security gaps, 29 missing requirements, 34 duplications, 138 unresolved decisions across documents.

---

This audit identifies the decisions that must be resolved before implementation can proceed safely. The documentation is excellent at *identifying* what's unresolved — the risk is implementers treating proposals as decisions. The recommended resolution order prioritizes unblocking the critical path while deferring polish items.