
# PostKore — Architecture Decision Register

## Purpose

This document records important product, technical, security, and infrastructure decisions for PostKore.

It is the central reference for tracking unresolved decisions and preventing undocumented assumptions from entering implementation.

No proposed decision becomes an approved requirement until the product owner explicitly approves it.

## Decision Status

- **Unresolved:** No decision has been made.
- **Under Review:** Alternatives are being evaluated.
- **Proposed:** A recommendation has been made but not approved.
- **Approved:** The product owner has accepted the decision.
- **Deferred:** The decision is intentionally postponed.
- **Superseded:** An earlier approved decision has been replaced.

## Decision Record Format

Each decision must contain:

- ID
- Decision title
- Priority
- Status
- Context and problem
- Available alternatives
- Recommendation
- Trade-offs
- Final decision
- Reason for approval
- Documents affected

---

## 1. Foundational Architecture Decisions

| ID | Decision | Priority | Status |
|---|---|---|---|
| ADR-001 | Backend hosting provider and region | Critical | Unresolved |
| ADR-002 | Database migration strategy | Critical | Unresolved |
| ADR-003 | Authentication transport and session strategy | Critical | Unresolved |
| ADR-004 | Encryption key management provider | Critical | Unresolved |
| ADR-005 | Background job and queue technology | Critical | Unresolved |
| ADR-006 | Payment provider and integration strategy | Critical | Unresolved |
| ADR-007 | AI provider and model selection | High | Unresolved |
| ADR-008 | Media upload mechanism | High | Unresolved |
| ADR-009 | File scanning technology | High | Unresolved |
| ADR-010 | Desktop navigation structure | High | Unresolved |

## 2. Product and Business Decisions

| ID | Decision | Priority | Status |
|---|---|---|---|
| ADR-011 | Monthly AI credit allowances | High | Unresolved |
| ADR-012 | Trial duration and trial credits | High | Unresolved |
| ADR-013 | Plan entitlements and limits | High | Unresolved |
| ADR-014 | Account connection limits per plan | Medium | Unresolved |
| ADR-015 | Storage quotas per plan | Medium | Unresolved |
| ADR-016 | Analytics data retention | Medium | Unresolved |

## 3. Security and Reliability Decisions

| ID | Decision | Priority | Status |
|---|---|---|---|
| ADR-017 | Backup retention, RPO and RTO | High | Unresolved |
| ADR-018 | Audit log storage and retention | High | Unresolved |
| ADR-019 | API rate-limit baseline | High | Unresolved |
| ADR-020 | SSRF and outbound network policy | High | Unresolved |
| ADR-021 | AI output safety and moderation | High | Unresolved |
| ADR-022 | OAuth scopes and provider capabilities | High | Unresolved |
| ADR-023 | Email provider and delivery system | Medium | Unresolved |
| ADR-024 | Publishing failure and outcome reconciliation | High | Unresolved |

## 4. Application and Experience Decisions

| ID | Decision | Priority | Status |
|---|---|---|---|
| ADR-025 | Internationalisation strategy | Medium | Unresolved |
| ADR-026 | Accessibility testing procedure | Medium | Unresolved |
| ADR-027 | Offline PWA behavior | Medium | Unresolved |
| ADR-028 | Web push notification strategy | Medium | Unresolved |
| ADR-029 | Search architecture | Medium | Unresolved |
| ADR-030 | Platform-specific content validation | High | Unresolved |
| ADR-031 | Campaign version conflict resolution | Medium | Unresolved |
| ADR-032 | Media deletion and scheduled-post references | High | Unresolved |
| ADR-033 | Idempotency key generation strategy | High | Unresolved |
| ADR-034 | Platform policy compliance tracking | Medium | Unresolved |

---

## Decision Approval Rules

1. The product owner approves all important product and architecture decisions.
2. OpenCode may research, compare and recommend alternatives but must not independently approve decisions.
3. Existing approved requirements must not be changed without explicit approval.
4. Every approved decision must include its reasoning and affected documents.
5. Relevant architecture documents must be updated after approval.
6. Deferred decisions must include a reason and a condition for revisiting them.
7. Decisions must be checked for conflicts with previously approved decisions.
8. Security-sensitive decisions must be reviewed carefully before implementation.

## Decision History

No decisions have been formally approved through this register yet.

## ADR-001 — Backend Hosting Provider and Region

**Status:** Approved  
**Decision:** Render  
**Scope:** Initial development and testing deployment.

### Decision

Render is selected to host PostKore's initial FastAPI backend during development and testing.

### Architecture

- FastAPI will run as a Render Web Service.
- Supabase remains responsible for PostgreSQL, authentication and storage.
- Background workers will initially run locally during development.
- Production background worker hosting will be evaluated separately.

### Reason

Render provides a straightforward deployment workflow and a free tier suitable for initial testing without committing to recurring hosting costs.

### Limitations

- Free web services sleep after inactivity.
- Cold starts can delay incoming requests.
- Free services are not suitable for production workloads.
- Background workers require paid Render services.
- The free tier's resource and usage limitations must be respected.

### Future Review

Before production launch, reassess Render's paid plans against Fly.io and other suitable providers.

Evaluate:
- Total monthly infrastructure cost.
- Supabase connectivity and latency.
- Background worker reliability.
- Regional availability.
- Scaling and operational requirements.

**Approval:** Approved by the PostKore product owner.

**Documents affected:**
- docs/04-backend-architecture.md
- docs/10-deployment.md


## ADR-002 — Database Migration Strategy

**Status:** Approved

**Decision:** Supabase CLI-managed SQL migrations.

### Scope

All PostKore-owned PostgreSQL schema changes must be maintained as version-controlled SQL migration files in `supabase/migrations/`.

### Migration Workflow

1. Create a migration using the Supabase CLI.
2. Write the required SQL.
3. Test the migration against a local or staging database.
4. Review the migration before deployment.
5. Apply approved migrations to the remote database through a controlled deployment process.

### Rules

- Migration files are the source of truth for database schema changes.
- Do not make direct schema changes in the production Supabase Dashboard.
- Do not introduce Alembic as a second migration system.
- Review potentially destructive changes before applying them.
- Keep migration history consistent across environments.

### Reason

This approach aligns with PostKore's Supabase-centred architecture, supports PostgreSQL-specific features and provides version-controlled migration history.

**Approval:** Approved under the product owner's delegation of technical architecture decisions.

**Documents affected:**
- docs/04-backend-architecture.md
- docs/10-deployment.md


## ADR-003 — Authentication Transport and Session Strategy

**Status:** Approved

**Decision:** Supabase Auth with cookie-managed Next.js sessions and Bearer JWT authentication for FastAPI.

### Implementation

- Supabase Auth remains the identity provider.
- Next.js uses `@supabase/ssr` with the PKCE authentication flow.
- Supabase manages session persistence and refresh-token rotation.
- The frontend sends the current access token through the Authorization Bearer header.
- FastAPI independently verifies JWT signatures and required claims.
- FastAPI performs resource ownership and permission checks.
- PostgreSQL RLS provides additional user-data isolation.

### Security Requirements

- Never send refresh tokens to FastAPI.
- Never log access tokens, refresh tokens or credentials.
- Do not accept cookie-only authentication on protected FastAPI routes.
- Restrict CORS to explicitly approved frontend origins.
- Apply CSRF protection to cookie-authenticated state-changing Next.js endpoints.
- Use HTTPS and strong XSS protections.
- Prefer asymmetric Supabase JWT signing keys and JWKS verification.
- Keep service-role credentials backend-only.

### Session Management

Supabase Auth manages session creation, token refresh and sign-out.

PostKore must separately implement its application-level session and device-management experience without assuming unsupported provider capabilities.

### Reason

This approach preserves the existing Next.js and FastAPI separation, follows Supabase's recommended Next.js SSR integration, and provides explicit authentication for backend API requests without introducing an unnecessary authentication proxy.

**Approval:** Approved under the product owner's delegation of technical architecture decisions.

**Documents affected:**
- docs/01-project-blueprint.md
- docs/04-backend-architecture.md
- docs/05-api-contracts.md
- docs/07-security-privacy.md



## ADR-004 — Encryption Key Management

**Status:** Approved

**Decision:** AWS Key Management Service (AWS KMS).

### Implementation

- AWS KMS manages production encryption keys.
- AWS Encryption SDK handles envelope encryption.
- OAuth tokens are encrypted using AES-256-GCM before database storage.
- KMS-generated data keys are used for application-side encryption.
- Encrypted data keys are stored alongside encrypted token data.
- Production KMS keys will be hosted in eu-west-1.
- Development, staging and production use separate encryption keys.

### Security Requirements

- Use short-lived AWS credentials through Render OIDC.
- Apply least-privilege IAM permissions.
- Never store plaintext encryption keys in PostgreSQL.
- Never log plaintext tokens or encryption keys.
- Support key rotation and encrypted-data migration.
- Use non-sensitive encryption context values.
- Restrict access to key administration separately from application use.

### Development

Render's development environment may use a separate development-only encryption secret.

Development keys must never be reused in production or used to protect real customer OAuth tokens.

Production deployment must have secure AWS workload identity configured before real third-party credentials are stored.

### Reason

AWS KMS provides managed key protection, envelope encryption, key rotation and auditability. Its eu-west-1 region also aligns with PostKore's Supabase database region.

**Approval:** Approved under delegated technical architecture decisions.

**Documents affected:**
- docs/04-backend-architecture.md
- docs/07-security-privacy.md
- docs/10-deployment.md



## ADR-005 — Background Job and Queue Technology

**Status:** Approved

**Decision:** Supabase Queues (PGMQ) with Python background workers.

### Implementation

- Supabase Queues, powered by PGMQ, is the message queue.
- Queues use durable, logged PostgreSQL storage.
- Python workers consume messages using PGMQ queue functions.
- Workers share the existing FastAPI backend codebase and business logic.
- Celery and Redis will not be used as the initial job queue system.
- PostgreSQL remains the source of truth for durable job and business state.

### Job Processing

- Use visibility timeouts when workers claim messages.
- Archive or acknowledge messages only after successful processing.
- Apply bounded retries and exponential backoff.
- Move exhausted jobs into a dead-letter queue.
- Make sensitive operations idempotent.
- Extend visibility timeouts for long-running jobs where necessary.
- Record job status, failures, attempts and completion times.
- Never put secrets or large media files inside queue messages.
- Queue messages should contain job identifiers and minimal routing metadata.

### Scheduling

Scheduled publishing timestamps remain stored in PostgreSQL.

A separate scheduling mechanism must identify due jobs and dispatch them into the queue. Selecting PGMQ does not automatically select the scheduler implementation.

### Security

- Queue operations are backend-only.
- Browser clients must never receive privileged queue access.
- Apply least-privilege database permissions.
- Queue payloads must not contain access tokens, refresh tokens or encryption keys.

### Development and Deployment

Workers run locally during initial development and testing.

Production workers will run as persistent background processes on the selected hosting platform.

Render free web services must not be treated as a substitute for persistent background workers.

### Future Scaling

Monitor database load, queue depth, processing latency and failure rates.

If queue traffic begins to affect primary database performance or exceeds the suitability of PGMQ, reassess a dedicated message broker behind an internal queue abstraction.

### Reason

This approach uses existing Supabase infrastructure, avoids an additional Redis service, provides durable message handling and keeps the initial backend architecture simple.

**Approval:** Approved under delegated technical architecture decisions.

**Documents affected:**
- docs/04-backend-architecture.md
- docs/10-deployment.md

ADR-006 — Payment Provider and Integration Strategy
Status: Approved
Decision: Use Paystack as PostKore’s payment provider for MVP/initial launch.

Context & Alternatives
Stripe’s APIs and managed-payment solutions are not available to Nigeria-registered businesses (Stripe supports only a few African countries such as South Africa). Lemon Squeezy (an EU-based SaaS MOR) has halted new signups. Paddle (UK) is a turnkey merchant-of-record (MOR) with built‑in global tax compliance, but it charges 5%+$0.50 per transaction and requires a non‑Nigeria entity to sign up. Flutterwave is another Nigerian payment gateway supporting many channels and recurring links, but its pricing/fees are opaque and its subscription API is less documented.

Paystack is a Nigerian payments platform (now part of Stripe) widely used in Nigeria/Africa. It supports one-time and recurring subscriptions via its API, handles global card payments (settled in NGN or USD) and local methods (bank transfers, USSD, mobile money). Its transaction fees are known and transparent: ₦1.5%+₦100 per local card charge (capped at ₦2000) and ₦3.9%+₦100 for international cards. Payouts to our Nigerian bank account occur automatically next business day (T+1); USD settlement (via Zenith domiciliary accounts) is also available.

As a payment processor (not MOR), Paystack does not handle VAT/GST or invoice customers – PostKore (the Nigeria-registered business) remains responsible for any applicable taxes on sales. This aligns with our plan to manage tax compliance ourselves. If, in the future, PostKore requires a true merchant-of-record for global compliance, we can later consider Paddle or Stripe Managed Payments (built on Lemon Squeezy’s MOR model) for expansion.

Implementation Plan
Hosted Checkout: Use Paystack’s secure payment interfaces. For one-off purchases or donations, use Paystack’s checkout form or payment link API. For subscriptions, use the Paystack Subscriptions API to create Plan objects (product + pricing + interval) and Subscription records linked to customer accounts. Paystack’s hosted checkout can handle card and direct debit (Nigerian bank) payments for subscriptions.
Webhook Handling: Configure a backend webhook endpoint to receive Paystack events (e.g. subscription.create, invoice.create, charge.success, invoice.payment_failed, subscription.disable, etc.). Verify each callback using Paystack’s signature header. Each event will be idempotent-processed on our side: update local database records (e.g. orders, invoices, subscription status) only once per Paystack id. Log raw webhook payloads for audit (minus any sensitive data).
Idempotency & Retries: Generate idempotency keys for outbound API calls and ignore duplicate incoming webhooks. On webhook retry (if Paystack re-sends), use stored event IDs to avoid double-processing.
Local Records & Entitlements: Maintain a local “Subscriptions” and “Invoices” table in PostgreSQL. Each Paystack invoice.create event corresponds to a pending charge – record its due date and status. On charge.success, mark invoice paid and grant access to the SaaS tier. On invoice.payment_failed, mark invoice failed. Keep subscription status in sync (active, completed, etc.) as per Paystack events. Our application logic (FastAPI) will check these local records (via Supabase) to authorize access to paid features.
Billing Portal & Customer Actions: Provide a minimal frontend for customers to manage subscriptions: e.g. to cancel or update their plan or payment method. Since Paystack has no ready-made customer portal, we’ll implement endpoints that call Paystack’s API (e.g. subscription.update or delete) and reflect changes locally. If possible, link customers to the Paystack-hosted subscription management page. Always require re-authentication. We’ll never expose secret keys to the client.
Retries and Grace Periods: If a subscription payment fails (invoice.payment_failed event), we should notify the customer (email/notification) and allow a 24–72h grace period before suspending service. During attention status (failed), Paystack will retry automatically on the next interval. We will track retry count and, after a configurable number of failures, mark the subscription cancelled and revoke access.
Refunds and Chargebacks: Use Paystack’s Disputes API to handle chargebacks; mark transactions in our logs. For refunds, call Paystack’s Refund API. Webhooks will notify us of refund events. Our local database should note when a transaction is refunded or disputed.
Webhook Verification: Implement HMAC-SHA512 verification of Paystack’s X-Paystack-Signature header on every webhook to ensure authenticity. Reject unauthenticated callbacks.
Secrets & Config: Store the Paystack Secret Key and webhook secret in Render’s environment (or better, encrypted via AWS KMS in Supabase secrets). Never log them. Configure separate keys for dev/staging/production. Use least-privilege rules: the key only allows charge creation and webhook fetching.
Email / Accounting Integration: On successful payments or subscription events, update our internal customer records (for receipts, invoices). Reconcile Paystack settlements (export or API fetch from Paystack Settlement endpoint) against our ledger to ensure funds receipt.
Why Paystack?
Local Eligibility: Nigerian businesses can easily sign up and get payouts in NGN (or USD) to local banks, without needing a foreign entity. It’s battle-tested in the local market.
Features: Supports recurring subscriptions, multiple payment methods (cards, bank, mobile money), webhooks, and programmatic control via APIs.
Cost: Transaction fees are moderate (1.5–3.9%) and clearly published. There are no monthly minimums. By contrast, Paddle’s MOR fee (5%+ $0.50) would greatly increase costs for our price-sensitive customers.
Developer Support: Good documentation and community resources are available, and many Nigerian fintech developers use Paystack.
Assumptions & Open Issues
Tax Handling: We assume PostKore will remit any required VAT/GST/etc. Paystack will not remit tax on our behalf (it’s just a gateway). If regulations change, we may later need an MOR solution for automatic tax.
Currency: Pricing can be set in NGN or USD. If we sell globally in multiple currencies, we must handle exchange rates ourselves; Paystack will settle as per chosen currency.
Scale: If subscription volume grows large, monitor database load. Paystack queues and events should scale through Supabase. If needed, we can later add a dedicated message broker behind the scenes, but for now use our FastAPI + background worker + Supabase queue architecture.
Decision Recording
Run:

bash
Copy
cd ~/Projects/PostKore
nano docs/12-architecture-decision-register.md
Change ADR-006 from Unresolved to Approved, then append:

markdown
Copy

## ADR-006 — Payment Provider and Integration Strategy

**Status:** Approved

**Decision:** Use Paystack (Nigerian payment gateway) for PostKore’s payments.

### Implementation

- **Paystack Checkout:** Integrate Paystack’s payment form/links for one-time or subscription purchases.
- **Subscriptions:** Create Paystack **Plan** and **Subscription** via API; support recurring billing (card/direct-debit Nigeria).
- **Webhooks:** Handle Paystack events (`subscription.create`, `invoice.create`, `charge.success`, `invoice.payment_failed`, etc.) to update our database. Verify signatures and use idempotency.
- **Local Records:** Keep a local “subscriptions” and “invoices” table. Grant or revoke feature access based on paid status.
- **Billing Portal:** Provide UI to update/cancel subscriptions via backend API calls to Paystack.
- **Failed Payments:** Use webhook `invoice.payment_failed` to notify the user and trigger retries or grace-period logic. On successive failures, cancel and revoke.
- **Refunds/Disputes:** Process via Paystack’s Refund/Dispute APIs; update our records accordingly.
- **Payout:** Funds settle to our Nigerian bank next day (NGN by default, USD optional).
- **Security:** Store Paystack API keys in environment (encrypt with KMS). Never log them. Verify webhook signatures HMAC-SHA512.
- **Fees:** ~1.5% per local transaction and 3.9% per international (card) transaction, plus fixed N100. No other hidden fees.

### Reason

Paystack is the only major gateway supporting a Nigeria-based SaaS without requiring a foreign entity. It handles recurring billing with webhooks and fits our deployment (eu-west-1 Supabase, but Paystack is regional to NG). The alternative merchant-of-record solutions (Paddle, Lemon Squeezy/Stripe) either have signup restrictions or much higher fees. Flutterwave is similar to Paystack, but Paystack’s documentation and community traction give it the edge. As merchant-of-record is not required initially, we manage our own tax compliance. 

**Approval:** Approved under delegated technical architecture decisions.

**Affected Documents:**
- docs/04-backend-architecture.md
- docs/07-security-privacy.md
- docs/10-deployment.md


## ADR-007 — AI Provider and Model Selection

**Status:** Approved for MVP

**Decision:** OpenAI API, using GPT-6.1 Terra (`gpt-6.1-terra`) as the default generation model.

### Rationale

- Strong fit for natural-language content generation.
- Competitive token pricing for a SaaS product with usage-based AI credits.
- Supports structured outputs, text generation, and moderation.
- OpenAI API access is supported in Nigeria.
- Provides a straightforward path to add alternative providers later.

### Implementation

1. Integrate OpenAI through the FastAPI AI Engine.
2. Use the OpenAI Python SDK and Responses API.
3. Keep the model ID configurable through `OPENAI_MODEL_ID`.
4. Store `OPENAI_API_KEY` in the backend secret manager. Never expose it to the frontend.
5. Validate structured model responses with Pydantic schemas.
6. Keep provider-specific code behind an internal AI provider interface.
7. Track token usage and estimated cost for every generation.
8. Enforce server-side AI credit limits, request limits, timeouts, and bounded retries.
9. AI-generated posts remain drafts until the user reviews and approves them. The model must not publish content directly.
10. Send only the minimum necessary user and brand context to the provider. Never send social OAuth tokens, passwords, or unrelated private account data.

### Model Management

- Initial model: `gpt-6.1-terra`.
- Model ID must remain configurable rather than being scattered throughout the codebase.
- Evaluate model replacements against a fixed set of platform-specific content tests before changing the default.
- GPT-6 Luna may be evaluated later for lower-cost, high-volume utility tasks.
- Do not implement multiple providers, automatic provider routing, or fine-tuning in the initial release.

### Privacy and Data Handling

- API content must not be deliberately shared for model training.
- Account for the provider's default abuse-monitoring retention in the privacy documentation.
- Do not promise zero data retention or EU-only AI processing unless the required provider controls have been approved and enabled.
- Keep AI credentials and provider configuration backend-only.

### Cost and Reliability

- Record input tokens, output tokens, model ID, request status, and estimated cost.
- Enforce per-user usage limits using PostKore's own AI credit system.
- Configure provider spending limits and alerts.
- Retry only transient failures with bounded backoff.
- Handle rate limits, timeouts, incomplete responses, refusals, and malformed outputs safely.

### Future Review

Reassess the provider and model when usage volume, output quality evaluations, costs, data-residency requirements, or provider reliability justify a change.


## ADR-008 — File Scanning Technology

**Status:** Approved

**Decision:** ClamAV for initial malware scanning.

### Rationale

- Open-source and self-hostable.
- Avoids routinely transferring private customer uploads to external scanning providers.
- Supports automated scanning through its daemon.
- Suitable for an independently operated scanning worker.
- Avoids dependence on VirusTotal's public API, whose terms prohibit commercial-product use.

### Implementation

1. Run ClamAV in an isolated scanning service.
2. Use `clamd` for persistent scanning and `freshclam` for signature updates.
3. Keep the scanner separate from the FastAPI request-handling process.
4. Upload new files into a private Supabase quarantine bucket.
5. Create a database record with an initial `pending_scan` status.
6. Enqueue a scan job after a successful upload.
7. The worker retrieves the quarantined file and scans it.
8. Mark files `clean` only after a successful scan with a valid scanner response.
9. Mark detected threats as `infected`.
10. Mark scanner errors, timeouts and unsupported files as `scan_failed` or `needs_review`.
11. Only clean files can be used by the application, downloaded through normal user-facing flows, or submitted for social publishing.
12. Keep quarantine objects inaccessible through public URLs.

### Upload Validation

- Enforce file-size limits at both application and storage levels.
- Validate allowed extensions and MIME types.
- Inspect file signatures rather than trusting browser-provided content types.
- Generate server-controlled storage names.
- Reject unsupported file types.
- Apply processing limits and timeouts.
- Treat malware scanning as defense-in-depth, not a guarantee of safety.

### Security and Operations

- Never expose the ClamAV TCP socket to the public internet.
- Restrict scanner access to the files and services it needs.
- Keep scanner signatures updated.
- Log scan outcomes without unnecessarily logging file contents.
- Do not release files when scanning is unavailable.
- Monitor scanner memory usage, failures and queue delays.
- Ensure scanner capacity is available before enabling production uploads.

### Deployment Consideration

ClamAV requires substantial memory. Its deployment must be evaluated separately from the initial free API hosting environment.

During development, scanning may run locally or in a dedicated test service. Production uploads must not bypass scanning merely because the scanner has not yet been deployed.

### Future Review

Reassess managed scanning services if upload volume, performance requirements or operational costs justify a change.


## ADR-009 — File Upload Mechanism

**Status:** Approved

**Decision:** Direct browser-to-Supabase Storage uploads. Use standard uploads for files up to 6 MB and TUS resumable uploads for files larger than 6 MB.

### Rationale

- Prevents FastAPI from proxying large file transfers.
- Reduces backend bandwidth, memory and timeout pressure.
- Supports progress reporting and recovery from interrupted uploads.
- Uses the existing Supabase Storage infrastructure.
- Works well for mobile users and unstable network conditions.

### Implementation

1. Keep the upload bucket private and use the quarantine workflow defined in ADR-008.
2. FastAPI creates an upload-intent record before a file transfer begins.
3. Each upload intent contains the owner ID, unique asset ID, generated storage path, expected file metadata and initial `pending_upload` status.
4. The browser uploads directly to Supabase Storage using the authenticated user's access token.
5. Use standard Supabase uploads for files up to 6 MB.
6. Use TUS resumable uploads for files larger than 6 MB.
7. Use the direct Supabase Storage hostname for TUS transfers.
8. Use a 6 MB TUS chunk size and configure bounded retry delays.
9. Never overwrite existing objects; use unique storage paths for new uploads.
10. After successful transfer, the frontend calls FastAPI to complete the upload intent.
11. FastAPI verifies the object exists and matches the expected upload record before marking it `pending_scan`.
12. FastAPI queues the ClamAV scan defined in ADR-008.
13. Files remain unavailable for normal application use until scanning succeeds.
14. Store upload progress and lifecycle state in PostgreSQL, not only in frontend state.

### Security

- Enforce Supabase Storage RLS policies for user-owned upload paths.
- Keep the Supabase service-role key and other privileged credentials backend-only.
- Never trust client-provided filenames, MIME types, file sizes or storage paths without server-side validation.
- Generate opaque, unique object names on the backend.
- Do not expose public URLs for quarantined files.
- Enforce bucket-level and application-level file-size limits.
- Restrict permitted file types and validate actual file signatures.
- Verify ownership whenever FastAPI handles an upload-intent or asset operation.
- Do not allow users to mark their own files as clean or bypass scanning.

### Upload Lifecycle

`pending_upload` → `pending_scan` → `clean`

Alternative terminal or review states:

- `upload_failed`
- `scan_failed`
- `infected`
- `needs_review`

The application must not release files from quarantine unless the scan result is clean.

### Reliability and Cleanup

- Display upload progress to users.
- Support retry and resume for interrupted TUS uploads.
- Handle expired upload sessions by starting a new upload session when necessary.
- Prevent duplicate completion requests from creating duplicate scan jobs.
- Clean up abandoned upload-intent records and associated objects through a controlled cleanup process.
- Monitor upload failures, storage usage and scanning delays.

### Limits and Future Review

- Set actual file-size limits according to Supabase plan limits, PostKore subscription entitlements and supported social-platform media requirements.
- Do not assume unlimited storage or bandwidth.
- Reassess the upload architecture if PostKore later requires a dedicated media-processing pipeline or substantially larger uploads.


## ADR-010 — Desktop Navigation Strategy

**Status:** Approved

**Decision:** Use responsive navigation with bottom navigation on mobile and a persistent, collapsible sidebar on desktop.

### Rationale

- Preserves the mobile-first product experience.
- Gives desktop users more room for complex workflows.
- Avoids maintaining separate navigation systems for different devices.
- Allows the application to adapt naturally to different screen sizes.

### Implementation

1. Mobile navigation uses a fixed bottom navigation bar.
2. Mobile navigation items: Home, Calendar, Create, Library and Profile.
3. Create remains the visually prominent central action.
4. Desktop navigation uses a persistent left sidebar.
5. Desktop sidebar items: Home, Calendar, Create, Library, Analytics and Profile.
6. The desktop sidebar can collapse to an icon-only state.
7. The active navigation item must be visually distinguishable.
8. Use responsive CSS breakpoints based on available viewport width rather than user-agent or device detection.
9. Ensure navigation does not overlap page content or obscure important actions.
10. Support keyboard navigation, visible focus states and accessible labels.
11. Preserve the user's current route when switching between responsive layouts.

### Design Constraints

- Maintain PostKore's violet primary colour (`#6C4DFF`).
- Follow the established Inter typography and spacing system.
- Keep navigation visually consistent with the existing design system.
- Ensure the Create action remains easy to find.
- Avoid adding unnecessary navigation items to the mobile bottom bar.

### Future Review

Reassess navigation if user testing reveals that additional desktop sections or mobile navigation changes are necessary.


## ADR-011 — Frontend State Management Strategy

**Status:** Approved

**Decision:** Use TanStack Query for server-state management and native React state tools for client-side UI state. Do not introduce Zustand or another global state library in the initial MVP.

### Rationale

- Separates remotely owned application data from temporary UI state.
- Provides caching, request deduplication, background refetching and mutation management.
- Reduces unnecessary global state and duplicated data.
- Integrates with the Next.js App Router.
- Keeps the initial frontend architecture simple and maintainable.

### Implementation

1. Use TanStack Query for data fetched from the FastAPI backend.
2. Create a centralized, typed API client for frontend-to-backend requests.
3. Organize queries using consistent query keys.
4. Include relevant user and workspace identifiers in private-data query keys.
5. Use `useQuery` for data fetching and `useMutation` for operations that modify backend data.
6. Invalidate or update affected queries after successful mutations.
7. Use bounded retries for appropriate read requests; do not blindly retry authentication, validation or other permanent failures.
8. Use targeted optimistic updates only for simple, reversible actions. Restore previous state when an optimistic mutation fails.
9. Do not optimistically mark external social publishing operations as successful before backend confirmation.
10. Use React `useState` and `useReducer` for local component state.
11. Use React Context only for genuinely shared, relatively low-frequency UI state.
12. Use URL search parameters for filters, pagination and other navigable interface state.
13. Keep authentication and session management under Supabase Auth, following ADR-003.
14. Use Next.js Server Components where server-side rendering or secure initial data loading provides a meaningful benefit.
15. Use request-scoped query clients when implementing server-side TanStack Query prefetching and hydration. Never share a module-level server query cache between users.
16. Keep business data and domain operations under FastAPI. Do not create a second source of truth by independently managing the same business data through frontend Supabase database queries.

### Cache and Security Rules

- Scope private cached data to the authenticated user and relevant workspace.
- Clear private query-cache entries when a user signs out or switches accounts.
- Never place access tokens, refresh tokens or secrets in query keys.
- Do not persist sensitive private API responses to browser local storage by default.
- Handle expired sessions and authorization failures consistently.
- Avoid exposing private cached data across accounts or sessions.

### State Ownership

- FastAPI and PostgreSQL: authoritative application and business data.
- TanStack Query: frontend cache of server-owned data.
- Supabase Auth: authentication and session state.
- React state: temporary UI and interaction state.
- URL: navigable and shareable interface state.

### Future Review

Reassess the need for Zustand or another client-state library only when measurable complexity makes native React state and Context insufficient.

Review real-time synchronization and offline state separately when those capabilities are implemented.



## ADR-012 — API Client and Frontend–Backend Communication Strategy

**Status:** Approved

**Decision:** Use versioned REST APIs over HTTPS with JSON request and response bodies. FastAPI owns the API contract through its automatically generated OpenAPI specification. Generate frontend TypeScript API types using `openapi-typescript` and use `openapi-fetch` as the typed HTTP client.

### Rationale

- Keeps communication between Next.js and FastAPI straightforward.
- Uses FastAPI's existing OpenAPI support.
- Prevents manually duplicated frontend and backend API definitions.
- Provides compile-time type checking for API paths, parameters and request/response structures.
- Integrates with TanStack Query from ADR-011.
- Avoids unnecessary API infrastructure for the MVP.

### Implementation

1. Use REST as the primary communication protocol between Next.js and FastAPI.
2. Use `/api/v1` as the initial API version prefix.
3. Use JSON for standard request and response bodies.
4. Use HTTPS for all deployed frontend-to-backend communication.
5. Use FastAPI's generated OpenAPI specification as the authoritative API contract.
6. Generate TypeScript definitions from the OpenAPI specification using `openapi-typescript`.
7. Use `openapi-fetch` as the typed frontend HTTP client.
8. Keep generated API types in a dedicated frontend API directory.
9. Never manually edit generated API type files.
10. Provide a repeatable script to regenerate types from a locally running backend or exported OpenAPI schema.
11. Run contract-generation checks in CI to detect differences between backend changes and committed frontend types.
12. Keep the frontend API client in a centralized module rather than scattering raw fetch calls throughout components.
13. Use TanStack Query to manage API queries, mutations, caching and invalidation.
14. Use Supabase access tokens as Bearer tokens for authenticated API requests, following ADR-003.
15. Support authenticated server-side API requests from Next.js using request-scoped Supabase session information.
16. Keep authentication tokens out of URLs, query parameters, logs and error messages.
17. Use the backend API base URL from environment configuration. The public API URL may be exposed to the browser, but it must never contain a secret.
18. Keep backend credentials, service-role keys and privileged integration secrets on the server.

### API Design Standards

- Use predictable resource-oriented endpoint names.
- Use appropriate HTTP methods: GET, POST, PATCH, PUT and DELETE.
- Use standard HTTP status codes.
- Validate all incoming data using backend Pydantic models.
- Return consistent response structures.
- Use UTC ISO 8601 timestamps.
- Apply consistent pagination conventions to list endpoints.
- Avoid returning unnecessary database fields or internal implementation details.
- Keep API version changes deliberate and documented.

### Error Handling

Use a consistent error response structure:

    {
      "error": {
        "code": "RESOURCE_NOT_FOUND",
        "message": "The requested resource was not found.",
        "details": null,
        "request_id": "request-id"
      }
    }

The exact error codes and response models must be defined centrally in the backend.

- Translate API errors into a consistent frontend API error type.
- Display useful, user-friendly messages.
- Never expose stack traces, internal database errors, secrets or provider credentials.
- Include request identifiers to help trace failures across frontend and backend logs.
- Distinguish authentication, authorization, validation, rate-limit and server errors.

### Reliability

- Support request cancellation using AbortSignal where appropriate.
- Apply reasonable request timeouts.
- Retry only suitable transient failures and safe, idempotent requests.
- Do not blindly retry operations that may publish content, charge accounts or create duplicate resources.
- Use server-enforced idempotency keys for operations where duplicate execution would cause problems.
- Keep authenticated server-side responses out of shared caches by default.
- Ensure CORS allows only approved frontend origins, following ADR-003.

### API Documentation

- Maintain API descriptions and examples in FastAPI route definitions and Pydantic schemas.
- Use the generated OpenAPI documentation as the shared reference for frontend and backend development.
- Keep endpoint changes documented.
- Require corresponding frontend type regeneration when API contracts change.

### Explicitly Deferred

- GraphQL.
- gRPC.
- A separate API gateway.
- A general-purpose Next.js backend-for-frontend proxy.
- Multiple independently maintained API schemas.

### Future Review

Reassess the communication architecture if PostKore introduces native mobile applications, external public API consumers, or integration requirements that cannot be handled cleanly by the existing REST architecture.


## ADR-013 — Logging, Monitoring and Error Tracking Strategy

**Status:** Approved

**Decision:** Use structured application logs, Render's built-in observability tools and Sentry's free Developer plan for error tracking across the Next.js frontend and FastAPI backend.

### Rationale

- Provides visibility into application failures without introducing expensive infrastructure.
- Supports separate frontend and backend error reporting.
- Uses existing Render deployment infrastructure.
- Keeps application logging independent of the error-tracking provider.
- Allows future expansion into distributed tracing and advanced performance monitoring.

### Implementation

#### 1. Application Logging

1. Use structured JSON logging for backend application events.
2. Use structured server-side logging for Next.js runtime events.
3. Write logs to standard output and standard error rather than local files.
4. Use standard log levels: DEBUG, INFO, WARNING, ERROR and CRITICAL.
5. Include timestamps in UTC.
6. Include service name, environment, event name and request ID where applicable.
7. Record important application operations, authentication failures, API failures, background-job outcomes and integration failures.
8. Avoid logging every successful request unless needed for debugging or operational analysis.
9. Keep log messages consistent and searchable.
10. Use Render's built-in log explorer during the initial deployment.

#### 2. Error Tracking

1. Use the Sentry Python SDK for FastAPI.
2. Use the Sentry Next.js SDK for frontend and server-side errors.
3. Create separate Sentry projects for the frontend and backend.
4. Distinguish development, staging and production using environment labels.
5. Capture unhandled exceptions and relevant application errors.
6. Configure alerts for recurring errors and important new production failures.
7. Upload source maps through controlled build or deployment processes to improve frontend stack traces.
8. Do not enable session replay in the initial MVP.
9. Do not require a paid Sentry plan for initial development or testing.
10. Monitor usage against the free plan's current quotas.

#### 3. Request Correlation

1. Generate a unique request ID for incoming backend requests.
2. Include the request ID in application logs.
3. Return the request ID in an `X-Request-ID` response header.
4. Propagate the request ID through relevant internal operations and background jobs.
5. Include the request ID in relevant frontend error reports when available.
6. Use the same identifier to connect related events across the frontend and backend.
7. Never treat a client-provided request ID as an authentication or authorization credential.

#### 4. Health Monitoring

Provide separate health-check endpoints:

- `/health/live`: Confirms that the application process is running.
- `/health/ready`: Confirms that the application can accept work and that critical dependencies are available.

Health checks must not expose credentials, database connection details or internal infrastructure information.

Monitor:

- Backend availability.
- Database connectivity.
- Background worker availability.
- Queue processing failures.
- Upload and scanning failures.
- Social integration failures.
- API response failures.

#### 5. Security and Privacy

Never send the following information to application logs or error-tracking events:

- Passwords, access tokens or refresh tokens.
- OAuth credentials and encryption keys.
- Authorization headers and session cookies.
- Private social media account credentials.
- Full private post content or uploaded media.
- Sensitive personal information.
- Database connection strings or secret environment variables.

Additional requirements:

- Disable automatic collection of unnecessary personal information.
- Scrub sensitive request and response data before sending monitoring events.
- Avoid exposing private user data in exception messages.
- Restrict access to monitoring dashboards and production events.
- Keep monitoring credentials in server-side environment variables.
- Never expose Sentry authentication tokens or build credentials in browser bundles.

#### 6. Performance and Cost Controls

- Use Render's built-in service metrics initially.
- Avoid excessive logging and duplicate event reporting.
- Apply appropriate sampling if performance tracing is introduced later.
- Monitor Sentry quotas and usage.
- Do not automatically upgrade to paid monitoring services.
- Retain only the monitoring data necessary for debugging and operations.

### Explicitly Deferred

- Distributed OpenTelemetry tracing.
- Dedicated centralized log-storage infrastructure.
- Full application performance monitoring.
- Session replay.
- Advanced custom metrics dashboards.
- Paid monitoring subscriptions.

### Future Review

Reassess this architecture when PostKore introduces more independent services, experiences increased traffic, requires longer log retention or needs end-to-end tracing across background workers and external integrations.


## ADR-014 — Automated Testing Strategy

**Status:** Approved

**Decision:** Adopt a layered automated testing strategy using pytest and HTTPX for FastAPI, Vitest and React Testing Library for Next.js components, Playwright for end-to-end browser testing, and the Supabase CLI for database and Supabase integration testing.

### Rationale

- Detects defects at different levels of the application.
- Protects critical business logic and user workflows.
- Keeps frontend and backend testing responsibilities distinct.
- Supports reliable database migrations and security checks.
- Reduces dependence on manual testing.
- Keeps routine testing independent of paid AI APIs and live social platforms.

### 1. Backend Testing

Use:

- `pytest` as the Python testing framework.
- FastAPI `TestClient` and HTTPX for API tests.
- Appropriate test fixtures and parametrized tests for reusable test cases.

Test:

1. Business logic and service functions.
2. Pydantic request and response validation.
3. API endpoint behaviour and HTTP status codes.
4. Authentication and authorization.
5. User and workspace ownership enforcement.
6. Database operations and transaction behaviour.
7. Background queue processing, retries and idempotency.
8. Upload validation and asset lifecycle transitions.
9. Encryption and decryption behaviour using development-only test keys.
10. Error handling and failure recovery.

### 2. Frontend Testing

Use:

- `Vitest` for unit testing.
- `React Testing Library` for component testing.
- `Playwright` for browser-based end-to-end testing.

Test:

1. Reusable utility functions and hooks.
2. Form validation and submission.
3. Component rendering and user interactions.
4. Loading, empty, success and error states.
5. Navigation and responsive layouts.
6. TanStack Query loading, mutation and error behaviour.
7. Authentication-related UI states.
8. Accessible labels, keyboard interaction and focus behaviour.

Use Playwright for important asynchronous Server Component and complete user-flow behaviour that is unsuitable for isolated Vitest tests.

### 3. Database and Supabase Testing

Use the Supabase CLI and an isolated test environment.

Test:

1. Whether all database migrations apply successfully from a clean database.
2. Whether database constraints and indexes behave as expected.
3. Row Level Security policies.
4. User and workspace data isolation.
5. Authentication-related database behaviour.
6. Storage access policies and ownership restrictions.
7. Queue operations and job lifecycle behaviour.
8. Seed data and test cleanup.

Never run destructive automated tests against the production database.

The full local Supabase stack may run in CI or a suitable development environment. Ordinary unit tests must remain runnable without Docker or a local Supabase stack.

### 4. End-to-End Testing

Use Playwright to test critical user journeys in a real browser.

Initial priority journeys:

1. Account registration, login and logout.
2. Dashboard access and protected routes.
3. Social account connection using mocked integration responses.
4. Post creation, editing and saving drafts.
5. Content calendar navigation and scheduling.
6. Media upload and scanning lifecycle.
7. Content publishing using simulated provider responses.
8. Analytics and content-library interactions.
9. Subscription and entitlement enforcement.
10. Responsive mobile and desktop navigation.

Never publish real social media posts or perform real financial transactions during routine automated tests.

### 5. AI Engine Testing

AI tests must remain deterministic and affordable.

1. Mock AI provider responses during ordinary unit and integration tests.
2. Test prompt construction and input validation.
3. Test response parsing and structured output validation.
4. Test malformed, incomplete and unexpected model responses.
5. Test provider timeouts, rate limits and failures.
6. Test retry and fallback behaviour.
7. Maintain representative evaluation datasets for content quality and safety.
8. Evaluate AI outputs against defined criteria rather than requiring exact text matches.
9. Keep routine CI independent of live model API calls.
10. Run optional live-provider evaluations separately, with strict usage limits and explicit test configuration.

### 6. Social Integration Testing

1. Mock external social platform APIs during routine automated testing.
2. Maintain representative success and failure response fixtures.
3. Test token refresh and expired-credential handling.
4. Test rate-limit and provider-unavailability behaviour.
5. Test publishing status transitions.
6. Test platform-specific validation and media requirements.
7. Use dedicated sandbox accounts only when a provider offers a suitable testing environment.
8. Never expose real customer OAuth credentials in test fixtures or logs.

### 7. Security Testing

Prioritize automated tests for:

- Authentication and authorization boundaries.
- Cross-user and cross-workspace data access.
- Supabase RLS policies.
- JWT validation and expiration.
- OAuth token encryption and access restrictions.
- File upload validation and quarantine enforcement.
- Secret exposure in API responses and logs.
- Rate limiting on sensitive endpoints.
- Privileged backend operations.

Security tests must verify that users cannot access another user's private resources by changing IDs or request parameters.

### 8. Test Data and Environment Isolation

1. Give each test environment its own configuration and credentials.
2. Use synthetic test users and generated test data.
3. Never copy production customer information into test environments.
4. Keep test databases separate from development and production databases.
5. Reset or clean test data between isolated test runs.
6. Use mock providers for external services.
7. Store CI secrets securely and provide only the minimum permissions required.
8. Ensure parallel test runs do not modify shared records unexpectedly.

### 9. Continuous Integration

Run automated checks through GitHub Actions.

For pull requests and relevant code changes, execute:

1. Formatting and lint checks.
2. Static type checks.
3. Backend unit and integration tests.
4. Frontend unit and component tests.
5. Database migration validation.
6. Frontend and backend production builds.
7. Critical Playwright end-to-end tests.

A failing required check must block merging.

Run additional extended tests separately when they are too expensive or slow for every pull request.

### 10. Quality Standards

- Test important business rules and critical user journeys.
- Prioritize authorization, publishing, scheduling, payments and file-handling logic.
- Test both expected and failure scenarios.
- Avoid tests that merely duplicate implementation details.
- Keep tests deterministic and independently repeatable.
- Fix flaky tests instead of permanently ignoring them.
- Require relevant regression tests when fixing significant bugs.
- Track coverage, but do not optimize for a high percentage at the expense of meaningful assertions.

### Explicitly Deferred

- Large-scale load and stress testing.
- Full browser compatibility matrix.
- Dedicated visual regression infrastructure.
- Mutation testing.
- Continuous production synthetic testing.
- Advanced chaos engineering.

### Future Review

Reassess the testing architecture when PostKore's traffic, number of integrations, deployment complexity or reliability requirements increase.



## ADR-015 — Deployment Environments and Release Management

**Status:** Approved

**Decision:** Maintain logically separate development, staging and production environments. Use GitHub Actions for automated validation, Vercel for Next.js deployments, Render for FastAPI deployments and Supabase for database, authentication and storage.

### Rationale

- Prevents development changes from affecting production users.
- Provides a controlled process for testing releases.
- Keeps credentials and application data isolated.
- Supports automated testing before deployment.
- Uses the hosting providers already selected for PostKore.
- Avoids introducing unnecessary deployment infrastructure.

### 1. Environment Strategy

Maintain three environments:

**Development**
- Used for everyday implementation and debugging.
- Uses local development services where practical.
- Uses synthetic test data.
- Must never depend on production credentials.
- Uses development-specific environment variables.

**Staging**
- Used for integration testing and release verification.
- Should resemble production configuration as closely as practical.
- Uses a separate Supabase project and separate credentials.
- Uses test social accounts or mocked provider responses.
- Must not contain real customer data.
- Used to validate database migrations and deployment behaviour.

**Production**
- Used by real PostKore users.
- Uses production-only credentials and infrastructure.
- Uses restricted deployment permissions.
- Must never be used for ordinary development or destructive testing.

### 2. Hosting Responsibilities

- Next.js frontend: Vercel.
- FastAPI backend: Render.
- Database, authentication and storage: Supabase.
- Background workers: follow ADR-005.
- File scanning: follow ADR-008.
- Encryption and key management: follow ADR-004.
- CI and release automation: GitHub Actions.

The initial Render free service is for development and testing only. Do not treat it as production infrastructure.

### 3. Git and Branch Strategy

Use the following branch conventions:

- `main`: production-ready code.
- `develop`: integration and staging changes.
- `feature/*`: new features.
- `fix/*`: bug fixes.
- `hotfix/*`: urgent production corrections.

Requirements:

1. Develop changes on dedicated branches.
2. Open pull requests for changes targeting `develop` or `main`.
3. Run required automated checks before merging.
4. Deploy `develop` to staging.
5. Deploy approved releases from `main` to production.
6. Use version tags for identifiable production releases.
7. Do not commit generated secrets, environment files or customer data.
8. Keep deployment history traceable to Git commits.

### 4. CI/CD Pipeline

Use GitHub Actions to automate:

1. Dependency installation.
2. Formatting and lint checks.
3. Backend tests.
4. Frontend tests.
5. Static type checking.
6. Database migration validation.
7. Frontend and backend production builds.
8. Relevant integration and end-to-end tests.

A failed required check must prevent the affected change from being merged or deployed.

Configure Render to deploy after successful CI checks where supported.

### 5. Environment Configuration

Maintain independent configuration for development, staging and production.

Requirements:

- Use provider-managed environment variables for deployed applications.
- Keep local environment files out of Git.
- Provide documented example environment files containing placeholders only.
- Never reuse production secrets in development or staging.
- Keep frontend-public variables separate from backend-only secrets.
- Restrict production secret access to authorised deployment processes.
- Rotate exposed or compromised credentials.
- Validate required environment variables during application startup.

### 6. Database Migration and Release Order

Follow this release sequence:

1. Review the database migration.
2. Back up production data before significant production migrations.
3. Apply migrations to the staging database.
4. Verify application compatibility with the updated schema.
5. Deploy and test the staging application.
6. Apply approved production migrations.
7. Deploy the matching production application version.
8. Verify critical health checks and user workflows.

Prefer backward-compatible migrations that allow the old and new application versions to operate safely during deployment.

Do not automatically roll back a database migration simply because an application deployment fails. Use a reviewed recovery or forward-fix procedure.

### 7. Release and Rollback

- Use identifiable version tags for production releases.
- Record the Git commit associated with each deployment.
- Verify application health after deployment.
- Monitor error rates and critical workflows.
- Keep a documented rollback procedure.
- Roll back application code when necessary and safe.
- Handle database rollback separately from application rollback.
- Investigate failed deployments before retrying repeatedly.
- Record significant production incidents and their resolutions.

### 8. Deployment Security

- Use GitHub Actions environment protection for production releases.
- Require authorised approval for production deployments when applicable.
- Restrict production deployment branches.
- Apply least-privilege permissions to CI workflows.
- Never print secrets in workflow logs.
- Keep production credentials out of pull-request workflows from untrusted branches.
- Keep Supabase service-role credentials backend-only.
- Verify that staging and preview deployments cannot access production data.

### 9. Cost and Resource Constraints

- Use the existing free development and testing resources where practical.
- Do not create expensive duplicate infrastructure merely to imitate enterprise deployment workflows.
- Keep staging resources minimal and scale them only when required.
- Account for Render free-service sleep and resource limitations.
- Do not assume Render preview environments are available on the free workspace.
- Introduce production-grade persistent workers and hosting only when the application is ready for production.

### 10. Deployment Documentation

Document:

- Required environment variables.
- Deployment configuration.
- Build and start commands.
- Database migration procedures.
- Release and rollback procedures.
- Health-check endpoints.
- Required secrets and their owners.
- Recovery procedures for failed deployments.

### Explicitly Deferred

- Kubernetes.
- Multi-region deployments.
- Blue-green deployment infrastructure.
- Canary releases.
- Automated production traffic shifting.
- Complex infrastructure-as-code orchestration.

### Future Review

Reassess deployment architecture when PostKore is preparing for public production use, gains significant traffic, or requires stronger availability, scaling and disaster-recovery guarantees.


## ADR-016 — Backup, Disaster Recovery and Data Retention

**Status:** Approved

**Decision:** Use Supabase-managed database backups where available, scheduled independent encrypted database exports, and separate backups of Supabase Storage objects. Maintain documented restoration procedures and protect encryption keys independently.

### Rationale

- Protects PostKore against accidental deletion and data corruption.
- Recognizes that database backups do not include uploaded Storage objects.
- Reduces dependence on a single hosting provider.
- Protects encrypted OAuth credentials from permanent loss.
- Establishes a recovery process before production launch.

### 1. Database Backups

1. Use Supabase-managed daily backups when the project plan supports them.
2. For Free development projects, schedule independent logical database exports using the Supabase CLI.
3. Store independent backups outside the primary Supabase project.
4. Encrypt backup files before transferring or storing them.
5. Keep database schema and migration history in version control.
6. Never store production database credentials in backup archives.
7. Record backup timestamps, database versions and environment identifiers.
8. Monitor backup job success and failure.
9. Treat backups as sensitive production data and restrict access accordingly.

### 2. Storage Backups

1. Back up uploaded media independently of database backups.
2. Maintain an inventory of storage objects and their associated database records.
3. Preserve object paths, ownership metadata and relevant file metadata.
4. Verify that backup copies can be retrieved.
5. Keep backup storage separate from the primary Supabase project.
6. Do not make quarantined or infected files publicly accessible during backup or restoration.
7. Preserve file-scanning status and re-scan restored files before releasing them for normal use.
8. Ensure storage restoration does not overwrite newer valid objects without an explicit recovery procedure.

### 3. Encryption Key Protection

1. Follow ADR-004 for encryption and AWS KMS key management.
2. Maintain appropriate access to the KMS keys required to decrypt stored OAuth credentials.
3. Keep key identifiers and recovery documentation in a protected operational record.
4. Restrict key administration and deletion permissions.
5. Never include plaintext encryption keys in database backups or ordinary backup archives.
6. Never delete a key that may protect existing production data.
7. Maintain a documented key recovery and rotation procedure.
8. Test that restored encrypted records remain decryptable using the intended KMS configuration.

### 4. Backup Schedule and Retention

Initial development and testing targets:

- Database export: daily.
- Storage backup: daily or after significant media changes.
- Backup verification: automated after each backup.
- Restoration test: periodically and before major production releases.

Retention targets for initial production planning:

- Daily backups: 7 days.
- Weekly backups: 4 weeks.
- Monthly backups: 3 months.

These are initial targets, not a guarantee of a particular Supabase plan's retention. Final retention must account for storage costs, legal obligations and the product's published data-retention policy.

### 5. Backup Security

- Encrypt backups at rest and in transit.
- Use separate backup credentials with least-privilege access.
- Keep backup destinations separate from primary application credentials.
- Do not expose backup files through public URLs.
- Restrict access to authorised operators.
- Record backup and restoration operations.
- Avoid placing secrets in backup filenames or logs.
- Apply appropriate retention and deletion controls.

### 6. Disaster Recovery

Document recovery procedures for:

1. Accidental database record deletion.
2. Database corruption.
3. Accidental Storage object deletion.
4. Supabase project failure or loss of access.
5. Compromised application credentials.
6. Encryption key unavailability.
7. Failed application deployments.
8. Inconsistent database and Storage restoration.

Where practical, restore into a separate recovery project first.

Verify database integrity, object availability, user ownership, RLS policies, authentication configuration and encryption-key access before returning the recovered system to service.

Do not overwrite the existing production environment until the recovery has been reviewed and approved.

### 7. Recovery Objectives

Establish initial operational targets:

- Development RPO: 24 hours.
- Initial production RPO target: 24 hours or better.
- Initial production RTO target: 24 hours or better.

RPO means the maximum acceptable data-loss window. RTO means the target time to restore service.

These are planning targets, not guaranteed recovery times. Reassess them using actual backup frequency, restoration tests, service dependencies and business requirements.

### 8. Data Retention and Deletion

1. Define retention rules for user content, uploaded media, logs, backups and account records.
2. Support user-requested account and data deletion in accordance with the published privacy policy and applicable obligations.
3. Define how deleted records and media are handled in backups that remain within their retention period.
4. Do not promise immediate physical removal from every backup when backup rotation is required.
5. Prevent expired backups from remaining accessible beyond their approved retention period.
6. Keep operational audit records only as long as necessary.
7. Document any legal or security-related exceptions to normal deletion procedures.

### 9. Recovery Testing

- Perform scheduled restoration tests.
- Verify that database exports can actually be imported.
- Verify that restored media objects can be accessed.
- Verify encryption and decryption of representative test records.
- Confirm that RLS and authorization policies remain effective.
- Record test results, failures and corrective actions.
- Never perform destructive recovery testing on the live production project.

### Explicitly Deferred

- Multi-region active-active infrastructure.
- Automated cross-region database replication.
- Near-zero recovery objectives.
- Dedicated disaster-recovery infrastructure.
- Fully automated production failover.

### Future Review

Review this decision before public production launch and whenever PostKore's data volume, customer commitments, compliance requirements or availability targets change.


## ADR-017 — Data Privacy, User Data Ownership and Account Deletion

**Status:** Approved

**Decision:** Adopt privacy-by-design principles. Give users meaningful control over their personal information and PostKore content through data access, correction, export, account disconnection and deletion workflows.

### Rationale

- Builds user trust through transparent data practices.
- Reduces unnecessary collection and retention of personal information.
- Establishes clear ownership and access boundaries.
- Supports applicable data protection obligations.
- Prevents incomplete account deletion across application services.

### 1. Data Ownership and Control

1. Users retain control over content and personal information they provide to PostKore, subject to applicable law and third-party platform terms.
2. PostKore receives only the limited permissions necessary to provide its services.
3. Users can access, edit and delete their own eligible content.
4. Users can disconnect social accounts without deleting their entire PostKore account.
5. Users can request an export of their eligible PostKore data.
6. Users can request correction or deletion of inaccurate or unnecessary personal information.
7. PostKore must not claim ownership of users' original social content.
8. Clearly distinguish user-provided content from AI-generated content and externally imported information.

### 2. Data Minimisation

1. Collect only information necessary for defined product purposes.
2. Avoid collecting sensitive personal information unless strictly necessary and lawfully justified.
3. Do not request broad social-platform permissions when narrower permissions are sufficient.
4. Avoid storing unnecessary copies of external platform data.
5. Define retention periods for each major category of information.
6. Document the purpose and lawful basis for processing personal data.
7. Review new data collection before introducing additional product features.

### 3. User Data Access and Export

Provide a user-facing process for requesting or exporting eligible data.

The export should include relevant information such as:

- Profile and account information.
- User-created posts and drafts.
- Content calendar and scheduling records.
- Uploaded media and associated metadata.
- Connected account records, excluding credentials and secrets.
- Relevant user preferences.
- Other eligible personal information held by PostKore.

Requirements:

1. Provide exports in commonly used machine-readable formats where practical.
2. Authenticate and authorize every export request.
3. Generate exports asynchronously when necessary.
4. Make export files private and available through short-lived access links.
5. Expire generated export files after a defined period.
6. Exclude passwords, access tokens, encryption keys and other secrets.
7. Respect third-party rights and avoid exposing another person's private information.
8. Record export requests and their completion status without logging exported content.

### 4. Account Deletion

Provide an account deletion workflow accessible from account settings.

Before deletion:

1. Require recent authentication or another appropriate identity verification step.
2. Clearly explain the consequences of account deletion.
3. Identify outstanding subscriptions, scheduled posts and connected integrations.
4. Stop new background jobs and prevent new uploads from being initiated.
5. Prevent new publishing operations.
6. Revoke or disconnect social integrations where supported.
7. Record the deletion request and its processing status.

Deletion must cover:

- Supabase Auth identity and sessions.
- User profile and preferences.
- Posts, drafts and scheduling records.
- Analytics and cached user-specific information.
- Connected social account records.
- Encrypted OAuth credentials.
- Uploaded media and storage objects.
- User-owned background jobs and queued work.
- User-specific application records and references.

### 5. Deletion Architecture

Implement deletion as a controlled, idempotent backend workflow.

1. Mark the account as `deletion_pending`.
2. Immediately block new authenticated application operations for that account.
3. Stop issuing new signed upload URLs and other temporary access credentials.
4. Cancel or invalidate pending application jobs where possible.
5. Allow previously issued upload credentials to expire before final Storage cleanup.
6. Revoke provider authorizations where supported.
7. Delete user-owned Storage objects through the Supabase Storage API, not by directly deleting Storage metadata through SQL.
8. Delete or anonymize eligible database records according to documented retention rules.
9. Remove encrypted OAuth credentials and related key references when no longer required.
10. Delete the Supabase Auth user through a trusted backend administrative operation.
11. Verify that required deletion operations have succeeded.
12. Mark the deletion workflow as completed only after required processing is finished.

The workflow must support retries and partial failure recovery.

A failed deletion operation must remain visible to authorized operators and must not silently be marked successful.

### 6. Database Relationships

- Use foreign keys and appropriate `ON DELETE` behaviour.
- Use cascading deletion only where child records should genuinely disappear with the parent.
- Use explicit cleanup for external resources such as Storage objects and provider authorizations.
- Avoid cascading deletion of shared workspace records that belong to other users.
- Define ownership and retention behaviour for shared resources before implementing deletion.
- Never rely on database cascading alone to remove files or revoke external access.

### 7. Third-Party Integrations

1. Provide a clear disconnect action for every connected social platform.
2. Revoke provider authorization where the provider supports it.
3. Delete stored credentials when the integration is disconnected, subject to necessary operational safeguards.
4. Stop scheduled publishing through the disconnected account.
5. Handle already-submitted external publishing operations separately.
6. Do not claim that deleting a PostKore record deletes content already published on an external platform.
7. Explain that users may need to remove externally published content through the relevant platform.
8. Remove imported or cached third-party data when it is no longer necessary or lawfully retainable.

### 8. Retention and Legal Exceptions

1. Maintain a documented retention schedule for each data category.
2. Delete personal information when it is no longer necessary for its stated purpose, unless another lawful basis requires retention.
3. Retain legally required transaction, security or audit records only as necessary.
4. Restrict retained records to their legitimate operational or legal purpose.
5. Do not use retained records for unrelated product features.
6. Apply backup expiration and deletion procedures from ADR-016.
7. Explain backup retention limitations transparently in the privacy policy.
8. Document lawful exceptions to deletion requests.

### 9. Security and Access

- Enforce ownership checks in FastAPI.
- Maintain Supabase RLS protections.
- Keep privileged deletion operations backend-only.
- Never expose Supabase service-role credentials.
- Require appropriate authorization for administrative data access.
- Encrypt sensitive integration credentials.
- Prevent deleted or disabled accounts from accessing protected resources.
- Record security-relevant deletion events without retaining unnecessary personal information.

### 10. Privacy Documentation

Before public launch, publish a clear privacy policy explaining:

- Categories of information collected.
- Purposes and lawful bases of processing.
- Third-party services and data recipients.
- International data transfers where applicable.
- Retention periods.
- User rights and request procedures.
- Account deletion and integration disconnection.
- Security measures and relevant limitations.
- Contact details for privacy-related requests.

Review applicable data protection obligations, including the Nigeria Data Protection Act 2023, before public launch. Obtain qualified legal review rather than treating this ADR as a legal compliance certification.

### Explicitly Deferred

- Advanced automated privacy dashboards.
- Direct data portability between third-party platforms.
- Automated deletion across every external social platform.
- Complex multi-organization data governance.
- Automated legal compliance certification.

### Future Review

Review this decision before public launch and whenever PostKore changes its data collection practices, integrations, user markets or legal obligations.


## ADR-018 — Rate Limiting and Abuse Prevention

**Status:** Approved

**Decision:** Implement application-level rate limiting in FastAPI, combining IP-based limits for public endpoints, authenticated user limits, operation-specific quotas and resource-consumption controls. Use a lightweight shared mechanism initially, with Redis deferred until scaling requires it.

### Rationale

- Protects PostKore from automated abuse and excessive requests.
- Prevents expensive AI and media operations from consuming unlimited resources.
- Protects external social platform integrations.
- Keeps infrastructure costs predictable.
- Provides fair usage across users and subscription plans.

### 1. General API Rate Limiting

1. Apply baseline rate limits to public API endpoints.
2. Use IP-based identification for unauthenticated requests.
3. Use authenticated user IDs for private application endpoints.
4. Apply stricter limits to sensitive operations.
5. Return HTTP `429 Too Many Requests` when a limit is exceeded.
6. Include a suitable `Retry-After` header.
7. Use consistent error responses following ADR-012.
8. Avoid exposing internal rate-limit implementation details.
9. Do not trust arbitrary client-provided IP headers.
10. Configure trusted proxy handling correctly for Render deployments.

### 2. Authentication Protection

1. Respect Supabase Auth's built-in rate limits.
2. Apply additional application-level protection where appropriate.
3. Protect signup, login, verification and password recovery workflows.
4. Avoid revealing whether an email address belongs to an existing account.
5. Apply suitable cooldowns to repeated sensitive actions.
6. Monitor repeated authentication failures.
7. Never permanently lock an account solely because of unauthenticated requests from an arbitrary IP.

### 3. AI Usage Protection

1. Apply per-user AI generation limits.
2. Enforce subscription entitlements on the backend.
3. Maintain an authoritative usage ledger in PostgreSQL.
4. Check available quota before starting expensive generation.
5. Record successful usage and relevant failed operations.
6. Prevent concurrent requests from overspending the same quota.
7. Apply maximum input and output limits.
8. Apply provider-specific rate limits.
9. Handle provider throttling and temporary failures gracefully.
10. Do not rely on frontend counters as authoritative usage controls.

AI provider selection and the initial free-model strategy remain subject to ADR-007's separate review.

### 4. Media Upload Protection

1. Enforce per-file size limits.
2. Enforce per-user storage quotas.
3. Limit simultaneous uploads where necessary.
4. Apply request and upload-intent limits.
5. Expire abandoned upload intents.
6. Prevent repeated completion requests from generating duplicate scanning jobs.
7. Apply scanning concurrency limits to protect available memory and CPU.
8. Enforce the quarantine and scanning workflow defined in ADR-008 and ADR-009.

### 5. Publishing and Social Integrations

1. Enforce per-user publishing limits.
2. Respect external platform rate limits.
3. Maintain platform-specific publishing quotas and restrictions.
4. Prevent repeated requests from creating duplicate publishing operations.
5. Use idempotency controls for publishing actions.
6. Apply bounded retries with backoff.
7. Avoid retrying permanent provider errors indefinitely.
8. Monitor provider throttling and failed publishing operations.
9. Distinguish PostKore subscription limits from external platform limits.

### 6. Background Job Protection

1. Apply concurrency limits to background workers.
2. Limit expensive job types independently where necessary.
3. Prevent duplicate jobs through idempotency controls.
4. Apply bounded retry policies.
5. Avoid allowing one user's workload to monopolize workers.
6. Record queue delays, failures and repeated attempts.
7. Follow ADR-005 for queue reliability and job lifecycle management.

### 7. Initial Implementation

- Keep rate-limit rules centralized in the backend.
- Use PostgreSQL-backed shared counters or another suitable lightweight shared mechanism for the initial deployment.
- Use atomic database operations to avoid concurrent requests bypassing limits.
- Avoid implementing rate limiting solely with in-memory Python dictionaries because counters would not be shared across processes or instances.
- Keep the rate-limit storage implementation behind an internal abstraction.
- Do not introduce Redis solely for rate limiting in the initial MVP.
- Reassess the storage mechanism when database load or deployment scale makes a dedicated shared counter service worthwhile.

### 8. Subscription and Quota Enforcement

1. Enforce quotas in FastAPI rather than trusting frontend checks.
2. Keep subscription entitlements and usage records in PostgreSQL.
3. Make quota checks safe under concurrent requests.
4. Return clear usage-limit errors.
5. Distinguish temporary rate limits from exhausted subscription allowances.
6. Ensure upgrades and downgrades update effective entitlements correctly.
7. Do not silently charge users or consume credits for operations that never started successfully.

### 9. Abuse Monitoring

Monitor:

- Repeated `429` responses.
- Unusual request bursts.
- Repeated authentication failures.
- Excessive AI generation attempts.
- Unusual upload activity.
- Repeated publishing failures.
- Suspicious background-job patterns.
- Unexpected usage increases.

Use the structured logging and monitoring strategy in ADR-013.

Avoid logging passwords, tokens, private content or unnecessary personal information.

### 10. Reliability and User Experience

- Use operation-specific limits rather than one restrictive global limit for every feature.
- Provide useful retry guidance.
- Ensure normal user activity is not unnecessarily interrupted.
- Use bounded backoff for temporary throttling.
- Make rate-limit rules configurable without requiring application code changes.
- Test limits under concurrent requests.
- Ensure rate-limit counters expire or reset according to their defined windows.

### Explicitly Deferred

- Dedicated Redis infrastructure.
- Advanced bot-detection services.
- Machine-learning-based abuse detection.
- Adaptive risk scoring.
- Sophisticated distributed throttling infrastructure.

### Future Review

Reassess when PostKore experiences increased traffic, multiple backend instances, substantial AI usage, or database contention caused by rate-limit counters.


## ADR-019 — AI Content Safety, Quality Control and Human Approval

**Status:** Approved

**Decision:** Require AI-generated content to pass validation and safety checks before becoming eligible for scheduling or publishing. Users must explicitly authorize external publishing through an approval or scheduling action.

### Rationale

- Prevents unreviewed AI output from being published to user accounts.
- Reduces misinformation, inappropriate content and platform-policy violations.
- Preserves user control over their social media presence.
- Establishes a consistent quality-control process.
- Makes publishing authorization traceable.

### 1. AI Content Generation

AI may assist with:

- Generating social media drafts.
- Rewriting and improving existing content.
- Adapting content for different platforms.
- Suggesting captions, titles and hashtags.
- Recommending content formats.
- Suggesting publishing times.
- Generating content ideas and content calendars.

AI output must initially be treated as an unapproved draft.

### 2. Content Validation

Validate generated content before presenting it as ready for review.

Checks must include:

1. Required fields and valid response structure.
2. Platform-specific character and formatting constraints.
3. Unsupported or fabricated factual claims.
4. Potentially misleading statistics and quotations.
5. Inappropriate or harmful content.
6. Privacy-sensitive information.
7. Potential copyright and intellectual-property concerns.
8. Platform-specific publishing restrictions.
9. Missing required media or metadata.
10. Unexpected or malformed AI responses.

Use deterministic validation for structural and technical constraints wherever possible.

AI-based moderation may provide additional signals but must not be treated as a perfect guarantee of safety or accuracy.

### 3. Human Review

1. Present generated content as a draft.
2. Allow users to edit, regenerate, rewrite and discard drafts.
3. Display the selected destination platform and relevant publishing details.
4. Make warnings visible before approval.
5. Allow users to review attached media and captions together.
6. Do not represent AI-generated factual claims as verified facts.
7. Encourage users to verify important claims before publication.
8. Preserve the original draft and relevant revision history where appropriate.

### 4. Publishing Authorization

1. AI generation alone must never authorize external publishing.
2. Require an explicit user action to approve and publish or schedule content.
3. Scheduling a specific reviewed post for a specific destination and time counts as publishing authorization.
4. Do not require another approval for an already authorized scheduled post unless its content, destination or material publishing details change.
5. Do not allow an AI agent to independently approve its own generated content.
6. Do not publish content belonging to disconnected or unauthorized social accounts.
7. Enforce authorization in FastAPI, not only through frontend buttons.
8. Record the approving user, approved content version, destination and authorization timestamp.
9. Revoke approval when the approved content or material publishing details change.
10. Require renewed approval after such changes.

### 5. Approval and Publishing States

Use explicit content lifecycle states, including:

- `draft`
- `generating`
- `validation_pending`
- `needs_review`
- `approved`
- `scheduled`
- `publishing`
- `published`
- `failed`
- `rejected`

Keep moderation findings and publishing status separate where necessary.

A moderation warning does not automatically mean a post is prohibited. Apply defined policies and communicate relevant warnings to users.

### 6. Versioning and Approval Integrity

1. Assign a version identifier to each approved content revision.
2. Associate approval with the exact approved version.
3. Store a content hash or equivalent version reference.
4. Invalidate approval when material content changes.
5. Ensure background publishing jobs reference the approved version.
6. Prevent stale jobs from publishing newer, unapproved content.
7. Use idempotency controls to prevent duplicate publishing.
8. Maintain an audit trail of approval, edits, scheduling and publishing events.

### 7. Platform-Specific Compliance

1. Validate content against the selected platform's current publishing requirements.
2. Respect platform-specific character limits, media formats and API restrictions.
3. Avoid promising that content will be accepted by an external platform.
4. Handle provider rejections and rate limits gracefully.
5. Do not bypass platform restrictions through automated workarounds.
6. Keep platform-specific validation rules independently maintainable.
7. Review platform policies when integrations are updated.

### 8. AI Safety and Reliability

- Validate AI responses against expected schemas.
- Treat model output as untrusted input.
- Do not execute instructions embedded in generated content.
- Prevent prompt injection from imported content from overriding system instructions.
- Apply input and output limits.
- Handle provider errors and malformed responses safely.
- Do not invent sources, statistics or quotations.
- Avoid generating content that impersonates people or misrepresents endorsements.
- Provide a way to report problematic AI output.
- Keep safety checks independent of the selected AI provider.

### 9. AI Provider Independence

Follow ADR-007 for AI provider selection.

The content validation, moderation and approval architecture must not depend on a single model provider.

Use provider abstractions so models can be changed without rewriting the publishing approval system.

### 10. Audit and Monitoring

Record:

- AI generation request identifiers.
- Model/provider identifiers where available.
- Validation outcomes.
- Relevant moderation findings.
- Content version identifiers.
- User approval events.
- Scheduling changes.
- Publishing attempts and outcomes.

Do not log private content unnecessarily or expose sensitive information through monitoring systems.

### 11. User Experience

- Clearly distinguish AI-generated drafts from approved posts.
- Make review and approval actions understandable.
- Display relevant validation warnings.
- Show publishing status and failures.
- Allow users to cancel eligible scheduled posts.
- Never display a post as published until the backend receives confirmation of success from the platform.

### Explicitly Deferred

- Fully autonomous publishing agents.
- AI approval without human authorization.
- Automatic replies to comments and direct messages.
- Automated engagement actions.
- Advanced brand reputation scoring.
- Fully automated factual verification.

### Future Review

Reassess this decision when PostKore introduces advanced automation, new AI capabilities or additional social platform integrations.


## ADR-020 — Social Platform Integration Architecture

**Status:** Approved

**Decision:** Use a modular adapter-based architecture for social platform integrations. Each platform receives an independent adapter implementing a shared internal interface. GitHub and GitLab remain separate read-only developer integrations.

### Rationale

- Prevents platform-specific API logic from spreading throughout the application.
- Allows individual integrations to evolve independently.
- Accommodates different OAuth flows, permissions, publishing capabilities and rate limits.
- Makes provider failures easier to isolate.
- Supports adding new platforms without redesigning the entire integration system.

### 1. Supported Integrations

Social publishing platforms:

- X
- LinkedIn
- Facebook
- Instagram
- Threads

Developer-focused read-only integrations:

- GitHub
- GitLab

GitHub and GitLab must not be treated as social publishing platforms.

Their initial purpose is to retrieve permitted developer activity such as commits, releases, pull requests, merge requests and contributions.

### 2. Adapter Architecture

Create an independent adapter for each platform.

Each social adapter should implement a common internal contract where supported:

- Authorization initiation.
- OAuth callback handling.
- Access-token refresh.
- Account identity retrieval.
- Connection status verification.
- Content publishing.
- Media publishing.
- Publishing status retrieval.
- Analytics retrieval where available.
- Account disconnection.
- Provider error normalization.

Not every platform supports every operation.

Adapters must explicitly report unsupported capabilities instead of pretending that all platforms provide identical functionality.

### 3. Capability Registry

Maintain a centralized platform capability registry.

For each platform, record:

- Supported account types.
- Supported publishing formats.
- Text and media restrictions.
- Publishing permissions.
- Analytics availability.
- Scheduling support through PostKore.
- API limitations.
- Required OAuth scopes.
- Relevant provider restrictions.

The frontend must use capability information to determine which actions are available.

Do not assume that an action supported by one platform is supported by another.

### 4. OAuth and Account Connections

1. Each platform must use its official authorization mechanism.
2. Validate OAuth state and use PKCE wherever supported and appropriate.
3. Request only the permissions necessary for enabled features.
4. Validate callback parameters and authorization responses.
5. Retrieve and verify the connected account identity.
6. Encrypt stored access and refresh tokens following ADR-004.
7. Track token expiration and refresh status.
8. Handle revoked, expired and invalid credentials.
9. Keep provider credentials backend-only.
10. Never expose OAuth tokens to browser storage or frontend application code.
11. Support disconnecting individual platform accounts.
12. Revoke provider authorization where supported.

Store connection metadata separately from encrypted credentials.

### 5. Unified Internal Data Model

Use normalized internal entities for:

- Connected social accounts.
- Platform capabilities.
- Publishing destinations.
- Publishing jobs.
- Published content records.
- Provider identifiers.
- Analytics records.
- Integration errors.

Preserve platform-specific metadata where necessary.

Do not force unique platform features into misleading generic database fields.

### 6. Publishing Workflow

1. The user creates or selects content.
2. PostKore validates the content against the selected platform's capabilities.
3. The user reviews and authorizes publishing according to ADR-019.
4. FastAPI creates a publishing job.
5. The appropriate platform adapter executes the request.
6. Provider responses are normalized into internal publishing states.
7. PostKore stores the external content identifier where available.
8. Publishing status is updated from provider confirmation.
9. Failures are recorded with normalized error codes and useful diagnostic context.

Each publishing destination must have its own job and result.

Publishing to multiple platforms must not be treated as one atomic operation. A failure on one platform must not incorrectly mark successful publications on other platforms as failed.

### 7. Background Processing

- Use the queue architecture defined in ADR-005.
- Keep external API calls out of ordinary request-response processing when appropriate.
- Apply provider-specific concurrency and rate limits.
- Use bounded retries with exponential backoff.
- Respect provider retry guidance and throttling responses.
- Use idempotency controls to prevent duplicate publishing.
- Record attempts, completion states and provider errors.
- Ensure disconnected accounts cannot continue receiving new publishing jobs.

### 8. Webhooks and Synchronization

Where providers support suitable webhooks:

1. Verify webhook signatures or authenticity using the provider's documented method.
2. Reject invalid webhook requests.
3. Process webhook events asynchronously.
4. Make webhook processing idempotent.
5. Store provider event identifiers where available.
6. Handle duplicate and out-of-order events.
7. Use periodic synchronization when webhooks are unavailable or insufficient.

Never trust webhook payloads as authorization to access arbitrary user resources.

### 9. Analytics and External Data

1. Retrieve analytics only through supported provider APIs.
2. Respect platform permissions and data-access restrictions.
3. Normalize common metrics where their definitions genuinely match.
4. Preserve platform-specific metrics separately.
5. Record retrieval timestamps and data freshness.
6. Handle unavailable metrics without inventing values.
7. Distinguish missing data from zero-valued metrics.
8. Respect provider retention and usage restrictions.

### 10. GitHub and GitLab Developer Integrations

These integrations are read-only in the initial product.

Supported data may include:

- Public repository information.
- Commits.
- Releases.
- Pull requests.
- Merge requests.
- Contributions where the provider makes them available.

Requirements:

- Request read-only permissions.
- Do not create commits, branches, releases or pull requests.
- Do not modify repositories.
- Respect private repository permissions and user authorization.
- Do not expose private repository information to other users.
- Allow users to disconnect their developer accounts.
- Treat imported developer activity as source data, not content owned by PostKore.

### 11. Provider Independence and Error Handling

- Keep platform-specific API clients inside their respective adapters.
- Normalize common errors while preserving provider diagnostic information.
- Handle authorization failures, rate limits, validation errors and outages separately.
- Do not retry permanent errors indefinitely.
- Keep provider API versions and configuration independently maintainable.
- Avoid coupling core publishing business logic to a particular provider SDK.
- Do not bypass platform restrictions or API access requirements.

### 12. Security and Monitoring

Follow ADR-004, ADR-013 and ADR-018.

- Encrypt credentials at rest.
- Restrict credential access to authorized backend services.
- Never log tokens or authorization headers.
- Validate all provider callbacks and webhook events.
- Record connection, disconnection and publishing audit events.
- Monitor integration failures and provider throttling.
- Keep integration secrets separate by environment.
- Restrict access to provider configuration and credentials.

### 13. Integration Testing

- Mock provider responses during ordinary automated tests.
- Maintain representative success and failure fixtures.
- Test token expiration and refresh behaviour.
- Test permission denial and revoked credentials.
- Test publishing failures and duplicate requests.
- Test provider-specific validation.
- Use provider sandbox or test accounts where officially supported.
- Never use real customer accounts for destructive automated tests.

### Explicitly Deferred

- Unified social inbox.
- Automated comment replies.
- Direct messaging.
- Social engagement automation.
- Paid advertising management.
- Advanced competitor monitoring.
- Autonomous account management.
- Write operations for GitHub and GitLab.

### Future Review

Reassess individual adapters when provider APIs, access requirements, pricing, permissions or publishing capabilities change.

Review the integration architecture before introducing additional platforms or autonomous social account operations.


## ADR-021 — Workspace, Social Account Ownership and Connection Limits

**Status:** Approved

**Decision:** Use a single-user workspace model for the initial MVP. Every registered user receives a personal workspace. Design the underlying data model to support future multi-member workspaces without requiring a fundamental ownership redesign.

### 1. Workspace Model

- Every registered user receives one personal workspace.
- A user can access resources belonging to their workspace.
- Posts, calendars, connected accounts, media and analytics belong to a workspace.
- Workspace ownership must be explicit.
- Do not assume that a user ID and workspace ID are interchangeable.
- Use workspace IDs as the primary ownership boundary for workspace resources.

### 2. Database Ownership

Create or maintain these conceptual entities:

- `workspaces`
- `workspace_members`
- `workspace_invitations` (future functionality)
- `social_connections`
- `posts`
- `publishing_jobs`
- `media_assets`
- `analytics_records`

Workspace-owned records must include `workspace_id` where appropriate.

Use foreign keys and database constraints to prevent records from referencing unrelated workspaces.

### 3. Membership and Permissions

For the initial MVP:

- One owner per personal workspace.
- No team invitations or collaborative editing.
- Workspace access is restricted to its owner.
- Backend authorization must verify workspace membership before accessing resources.

Prepare the permission model for future roles:

- Owner
- Admin
- Editor
- Viewer

Do not implement unused role-management complexity in the MVP.

### 4. Social Account Ownership

- Social connections belong to workspaces.
- A connection must not be owned by an arbitrary individual user outside its workspace context.
- Store the platform, external account identifier, account display information, connection status and encrypted credentials.
- Enforce uniqueness rules that prevent accidental duplicate connections within the same workspace.
- Do not assume that the same external account can never be connected to different workspaces.
- Disconnection must not delete unrelated workspace content.

### 5. Connection Limits and Subscription Entitlements

Connection limits must be determined by subscription entitlements.

Do not hardcode subscription limits inside social platform adapters.

Use a centralized entitlement service to evaluate:

- Maximum connected social accounts.
- Maximum accounts per platform where applicable.
- Available publishing features.
- AI usage allowance.
- Other subscription-controlled features.

The entitlement service must be the backend authority.

The frontend may display limits but must never be trusted to enforce them.

Actual numeric limits remain configurable and subject to the final pricing and packaging decision.

### 6. Subscription and Workspace Relationship

- A subscription belongs to a workspace.
- Subscription status and entitlement information must be checked before restricted operations.
- Do not assume that changing a user's profile automatically changes subscription ownership.
- Handle expired, cancelled, suspended and active subscriptions explicitly.
- Preserve existing content when a subscription changes.
- Define appropriate restrictions for accounts exceeding their current plan limits.

Payment gateway implementation remains deferred under ADR-006.

### 7. Authorization and Data Isolation

Follow ADR-003 and ADR-017.

- Verify workspace membership in FastAPI.
- Apply PostgreSQL Row Level Security where appropriate.
- Validate workspace ownership on every resource-sensitive operation.
- Never trust a workspace ID supplied by the browser without authorization checks.
- Prevent cross-workspace access to posts, media, analytics and social connections.
- Keep service-role credentials backend-only.
- Test authorization failures as part of automated testing.

### 8. Future Team Collaboration

The architecture should allow future support for:

- Multiple workspace members.
- Invitations.
- Role-based access control.
- Shared content calendars.
- Approval permissions.
- Team activity history.
- Workspace ownership transfer.

These features are explicitly outside the initial MVP scope.

### 9. Account Deletion and Workspace Lifecycle

Follow ADR-017.

- Account deletion must account for workspace ownership.
- Do not delete a shared workspace merely because one member leaves.
- Future shared workspaces must have an ownership-transfer or controlled deletion process.
- Personal workspace deletion must follow the account deletion workflow.
- Revoke and remove associated social credentials according to the deletion policy.

### 10. Explicitly Deferred

- Team invitations.
- Multiple workspace switching.
- Collaborative editing.
- Client agency workspaces.
- Advanced role management.
- Workspace ownership transfers.
- Team approval workflows.

### Future Review

Reassess this decision before launching team collaboration, agency features, shared workspaces or multiple workspace subscriptions.



## ADR-022 — Notification and In-App Communication Architecture

**Status:** Approved

**Decision:** Implement a centralized notification service using PostgreSQL as the source of truth, Supabase Realtime for live in-app updates and Supabase Queues for asynchronous notification processing.

### 1. Notification Channels

Initial channels:

- In-app notifications.
- Email notifications for important account and operational events.

Future channels:

- Push notifications through web push.
- Additional communication channels when justified.

Do not introduce SMS or third-party messaging infrastructure into the initial MVP.

### 2. Notification Categories

Support notifications for:

- Publishing succeeded.
- Publishing failed.
- Scheduled post approaching its publishing time where useful.
- Social account disconnected or authorization expired.
- AI content generation completed.
- Media processing completed or failed.
- Upload scanning failed or requires review.
- Subscription and account status changes.
- Important security and account activity.

Avoid generating unnecessary notifications for routine internal operations.

### 3. Database Design

Create a centralized `notifications` table.

Suggested fields:

- `id`
- `workspace_id`
- `recipient_user_id`
- `type`
- `title`
- `body`
- `resource_type`
- `resource_id`
- `metadata`
- `read_at`
- `created_at`

Requirements:

- Every notification must have an authorized recipient.
- Workspace ownership must be validated.
- Store minimal information in notification metadata.
- Do not store OAuth tokens, credentials or sensitive provider responses.
- Use indexes for recipient, workspace, read status and creation time.
- Support pagination and unread notification counts.

### 4. Notification Service

Implement notification creation through a centralized backend service.

Responsibilities:

1. Accept internal application events.
2. Determine whether a notification is necessary.
3. Resolve the intended recipient.
4. Create a persistent notification record.
5. Enqueue external delivery when required.
6. Track delivery attempts and outcomes.
7. Prevent accidental duplicate notifications.

Business logic must not independently create notifications in unrelated application modules.

### 5. Real-Time Delivery

Use Supabase Realtime for in-app notification updates.

- Subscribe only to notifications authorized for the current user.
- Use appropriate PostgreSQL RLS policies.
- Never expose service-role credentials to the browser.
- Treat Realtime as a delivery mechanism, not the source of truth.
- Fetch persistent notifications from the backend when the application loads.
- Recover missed updates through normal database queries.
- Unsubscribe when the user logs out or changes accounts.

### 6. Email Delivery

Email is reserved for important events such as:

- Account security alerts.
- Email verification and account recovery.
- Important subscription changes.
- Selected publishing or integration failures where email delivery is enabled.

Requirements:

- Use a centralized email delivery adapter.
- Keep email-provider credentials backend-only.
- Use verified sender identities.
- Support delivery failure handling and bounded retries.
- Prevent duplicate emails through idempotency controls.
- Respect notification preferences where legally and operationally appropriate.
- Separate transactional messages from marketing communications.

The email provider remains a separate implementation decision.

### 7. Background Processing

Follow ADR-005.

- Use Supabase Queues for asynchronous delivery.
- Keep queue payloads minimal.
- Process email delivery outside ordinary API requests.
- Apply bounded retries and exponential backoff.
- Record delivery status and attempt count.
- Handle permanent failures without endless retries.
- Ensure notification creation and event processing are idempotent.

### 8. User Preferences

Provide notification preferences for:

- Publishing updates.
- AI processing updates.
- Account and integration alerts.
- Email notifications.
- Future push notifications.

Security-critical account messages may be mandatory.

Marketing communications must have separate consent and preference controls.

Do not assume that disabling email should disable in-app notifications.

### 9. Frontend Experience

Provide:

- Notification indicator in the application navigation.
- Unread notification count.
- Notification list.
- Read/unread states.
- Mark-as-read functionality.
- Mark-all-as-read functionality.
- Navigation to the related resource where applicable.
- Empty and loading states.
- Pagination or incremental loading.

Notifications must work on mobile and desktop.

### 10. Reliability and Security

- Verify recipient authorization before returning notifications.
- Enforce workspace isolation.
- Avoid exposing sensitive content in notification previews.
- Validate notification resource links before navigation.
- Prevent unauthorized notification creation.
- Rate-limit notification-producing operations where necessary.
- Monitor queue failures and delivery latency.
- Retain only the information needed for notification functionality.

### 11. Explicitly Deferred

- SMS notifications.
- WhatsApp notifications.
- Advanced notification digests.
- Browser push notifications.
- Notification scheduling rules.
- Custom notification templates.
- Marketing campaign delivery.
- Team-wide notification routing.

### Future Review

Reassess this decision when PostKore introduces team workspaces, browser push notifications, higher notification volumes or additional delivery providers.


## ADR-023 — Search, Filtering and Pagination Strategy

**Status:** Approved

**Decision:** Use PostgreSQL-native search, filtering, indexing and cursor-based pagination for the initial MVP. Keep search logic centralized in FastAPI and avoid introducing a dedicated search engine until measurable requirements justify it.

### 1. Search Architecture

- PostgreSQL is the initial search engine.
- FastAPI exposes authorized search endpoints.
- Search queries must respect workspace ownership and RLS policies.
- Search implementation must be reusable across application modules.
- Avoid duplicating search logic in frontend components.
- Do not expose unrestricted database search capabilities to clients.

### 2. Searchable Resources

Initial searchable resources:

- Posts and drafts.
- Media assets and filenames.
- Connected social accounts.
- Notifications.
- Relevant publishing records.

Search fields must be explicitly defined for each resource.

Do not search encrypted credentials, secrets or sensitive internal metadata.

### 3. PostgreSQL Search Features

Use appropriate PostgreSQL capabilities:

- `ILIKE` for straightforward case-insensitive matching.
- Full-text search using `tsvector` and `tsquery` for larger text fields.
- GIN indexes for suitable full-text search columns.
- Trigram indexes where fuzzy matching provides meaningful value.
- B-tree indexes for common filters, sorting and lookup operations.

Choose indexes based on actual query patterns.

Avoid indexing every column without justification.

### 4. Filtering and Sorting

Support relevant filters such as:

- Workspace.
- Social platform.
- Connected account.
- Publishing status.
- Content type.
- Date range.
- Creation date.
- Scheduled publishing date.
- Read/unread notification status.

Requirements:

- Validate filter parameters in FastAPI.
- Use parameterized database queries.
- Define allowed sort fields explicitly.
- Use deterministic sorting.
- Apply authorization before returning results.
- Avoid unbounded database queries.

### 5. Pagination

Use cursor-based pagination for large or continuously changing datasets.

Requirements:

- Use stable ordering with a unique tie-breaker.
- Prefer indexed cursor fields.
- Avoid expensive deep-offset pagination.
- Return a consistent response containing items and pagination information.
- Support fetching the next page.
- Prevent duplicate or skipped records where practical.

Offset pagination may be used for small, bounded datasets or interfaces that genuinely require page numbers.

### 6. API Response Convention

Use a consistent response structure for paginated endpoints.

Suggested fields:

- `items`
- `next_cursor`
- `has_more`

The cursor must be validated and must not grant access to records outside the authorized workspace.

Do not expose database internals unnecessarily.

### 7. Frontend Integration

- Use TanStack Query for server-side search results.
- Debounce interactive search input.
- Keep URL query parameters synchronized for shareable or navigable filters where appropriate.
- Reset pagination when search criteria change.
- Display loading, empty and error states.
- Avoid issuing a request for every keystroke.
- Cancel obsolete requests where possible.
- Keep cached search results scoped to the authenticated user and workspace.

### 8. Performance and Security

- Inspect slow queries using PostgreSQL query analysis tools.
- Add indexes based on measured query patterns.
- Set sensible query limits.
- Prevent unrestricted wildcard searches on large datasets.
- Apply workspace authorization to every query.
- Avoid leaking whether another workspace contains a particular record.
- Monitor query latency and database load.

### 9. Explicitly Deferred

- Elasticsearch.
- OpenSearch.
- Meilisearch.
- Dedicated vector search infrastructure.
- Advanced semantic search.
- Cross-workspace search.
- Complex relevance-ranking systems.
- AI-powered natural-language search.

### Future Review

Reassess this decision when PostgreSQL search performance becomes insufficient, datasets grow substantially, or advanced search requirements cannot be met efficiently with PostgreSQL.


## ADR-024 — Caching Strategy and Cache Invalidation

**Status:** Approved

**Decision:** Use TanStack Query for frontend server-state caching and selective server-side caching where justified. PostgreSQL remains the authoritative source of application data. Redis is deferred until measurable performance requirements justify its introduction.

### 1. Caching Layers

Initial caching layers:

- TanStack Query for frontend server-state caching.
- Browser and HTTP caching for appropriate public, non-sensitive assets.
- Next.js caching for explicitly safe, non-user-specific content.
- Short-lived application-level caching only where justified.

Do not introduce a distributed cache into the MVP without a demonstrated requirement.

### 2. Frontend Cache

Use TanStack Query following ADR-011.

- Define consistent query keys.
- Include relevant user and workspace identifiers in private query keys.
- Set appropriate stale times based on data volatility.
- Refetch data when necessary.
- Invalidate affected queries after mutations.
- Remove private cached data when users log out or switch accounts.
- Avoid persisting sensitive server data in local storage.
- Do not share query clients across users on the server.

### 3. Cache Invalidation

Define invalidation rules for important operations.

Examples:

- Editing a post invalidates its detail and relevant list queries.
- Publishing a post invalidates its publishing status and calendar queries.
- Connecting an account invalidates connected-account queries.
- Disconnecting an account invalidates account and publishing-destination queries.
- Marking notifications as read invalidates notification and unread-count queries.
- Changing workspace settings invalidates relevant workspace queries.

Mutations must not leave stale UI state indefinitely.

### 4. Server-Side Caching

- Cache only data with a clear performance benefit.
- Prefer caching non-sensitive and relatively stable data.
- Use explicit expiration policies.
- Avoid caching authorization decisions as permanent facts.
- Revalidate access to private resources independently of cached content.
- Never assume that a cache hit means a user is authorized to access a resource.

Private user and workspace responses must not enter shared public caches.

### 5. HTTP and Browser Caching

- Use appropriate cache-control headers.
- Public static assets may use long-lived caching with content-based versioning.
- Authenticated private responses should use restrictive cache policies.
- Sensitive responses should not be stored in shared intermediary caches.
- Ensure logout and account switching do not reveal previously displayed private information.

### 6. Cache Consistency

PostgreSQL remains the source of truth.

- Cache data is disposable.
- Database writes must not depend on cache availability.
- Invalidate or update affected caches after successful mutations.
- Handle failed invalidation through bounded retries or subsequent refetching.
- Use short expiration periods for data that changes frequently.
- Do not treat cached publishing or subscription states as authoritative.

### 7. Realtime Updates

Follow ADR-022.

When relevant Realtime events arrive:

- Invalidate affected TanStack Query entries.
- Refetch authoritative data where necessary.
- Avoid blindly trusting event payloads as complete database records.
- Handle duplicate and out-of-order events.
- Preserve user and workspace isolation.

### 8. Cache Key Design

Cache keys must identify the relevant resource and scope.

Examples:

- `posts`
- `post-detail`
- `workspace-accounts`
- `notifications`
- `notification-count`
- `calendar`
- `analytics`

Include workspace, user and filter identifiers where necessary.

Never use a cache key that allows private resources from different workspaces to collide.

### 9. Redis Decision

Redis is not part of the initial caching architecture.

Reconsider Redis when there is a demonstrated requirement for:

- Distributed caching across multiple application instances.
- High-volume shared counters.
- Distributed rate limiting.
- Frequently accessed expensive computations.
- Workloads that PostgreSQL should no longer handle efficiently.

If introduced, Redis must remain an optimization rather than the authoritative store for business data.

### 10. Monitoring

Monitor:

- Frontend cache hit and miss behaviour where available.
- API response latency.
- Database query latency.
- Stale-data incidents.
- Cache invalidation failures.
- Memory consumption.
- Cache-related authorization or isolation defects.

Avoid adding caching complexity without measurable improvement.

### Explicitly Deferred

- Redis deployment.
- CDN configuration beyond appropriate static asset delivery.
- Distributed cache invalidation infrastructure.
- Persistent browser caching of private application data.
- Complex cache warming.
- Multi-region caching.

### Future Review

Reassess this decision when PostKore's traffic, deployment topology, database load or performance requirements justify additional caching infrastructure.


## ADR-025 — API Versioning, Backward Compatibility and Deprecation Policy

**Status:** Approved

**Decision:** Use URL-based major API versioning with `/api/v1` as the initial API namespace. Maintain backward compatibility for non-breaking changes and introduce a new major version only when an incompatible contract change is necessary.

### 1. Versioning Convention

- All public application API routes must use a version prefix.
- Initial API namespace: `/api/v1`.
- Future incompatible API contracts use `/api/v2`, `/api/v3`, etc.
- Internal service functions do not require URL versioning.
- Do not create a new API version for every feature addition.

### 2. Backward-Compatible Changes

The following are generally compatible when implemented carefully:

- Adding new optional response fields.
- Adding new endpoints.
- Adding optional request parameters.
- Adding new supported filter values where clients handle unknown values safely.
- Improving validation messages without changing established error structures.
- Adding new capabilities without changing existing behaviour.

Do not assume every field addition is harmless if generated clients or strict runtime validators reject unknown fields.

### 3. Breaking Changes

Treat the following as potentially breaking:

- Removing or renaming existing fields.
- Changing field types.
- Changing established response structures.
- Changing authentication requirements.
- Changing endpoint semantics.
- Making previously optional fields mandatory.
- Changing error formats incompatibly.
- Removing supported endpoints or operations.

Breaking changes require a deliberate migration plan.

### 4. OpenAPI Contract

Follow ADR-012.

- FastAPI OpenAPI remains the authoritative API contract.
- Generate TypeScript types from the OpenAPI specification.
- Keep generated API types synchronized with backend changes.
- Review OpenAPI changes during pull requests.
- Detect unintended contract changes through CI.
- Do not manually maintain conflicting API type definitions.

### 5. Deprecation Policy

Before removing an existing API feature:

1. Identify affected frontend and external consumers.
2. Document the replacement.
3. Mark the old operation or field as deprecated where appropriate.
4. Provide a reasonable migration period.
5. Monitor remaining usage where measurable.
6. Remove the old contract only through an approved breaking-change release.

The MVP does not need a complex external API deprecation program.

### 6. Error Response Stability

Maintain a consistent API error structure.

Suggested fields:

- `code`
- `message`
- `details`
- `request_id`

Requirements:

- Error codes must be stable and machine-readable.
- Messages must be safe to expose to clients.
- Internal stack traces and secrets must never be returned.
- Validation errors must be predictable.
- HTTP status codes must reflect the actual failure category.

### 7. Authentication and Authorization Compatibility

Follow ADR-003.

- Maintain consistent Bearer-token authentication.
- Apply authorization checks independently of API version.
- Do not weaken workspace isolation to preserve compatibility.
- Authentication failures must use consistent error semantics.
- Never accept deprecated authentication mechanisms without an explicit security review.

### 8. API Evolution and Release Management

Follow ADR-015.

- Implement contract changes through reviewed pull requests.
- Run backend tests and frontend type checks.
- Test generated client compatibility.
- Deploy compatible backend changes before dependent frontend releases where necessary.
- Use staged rollout for changes with significant migration risk.
- Keep database migrations compatible with the deployment transition.

### 9. Version Support

- Maintain `/api/v1` throughout the initial MVP.
- Introduce a new major version only when necessary.
- Avoid maintaining multiple major versions without real consumers.
- Document supported versions and migration instructions.
- Coordinate version retirement with product and deployment decisions.

### Explicitly Deferred

- Public third-party developer API.
- External API keys.
- API marketplace.
- Formal long-term support guarantees.
- GraphQL API.
- gRPC services.
- Complex API gateway version routing.

### Future Review

Reassess this decision when PostKore introduces third-party developers, public API consumers, mobile clients with independent release cycles or major incompatible API changes.


## ADR-026 — Internationalization, Localization and Time-Zone Handling

**Status:** Approved

**Decision:** Build the application with internationalization readiness from the beginning. Launch with English as the initial interface language. Store timestamps in UTC and use an explicitly configured workspace time zone for scheduling and displaying dates.

### 1. Language Strategy

- English is the initial application language.
- Keep user-facing text separate from application logic.
- Avoid hardcoding interface text throughout components.
- Use a centralized localization structure.
- Design layouts to accommodate longer translated text.
- Support future language additions without rewriting application components.

### 2. Internationalization Architecture

Use a Next.js-compatible internationalization library when implementing localization.

Requirements:

- Centralized translation dictionaries.
- Consistent translation keys.
- Support for locale-aware formatting.
- Translation fallback to English.
- No translation of user-generated content without explicit user action.
- Avoid constructing important messages by concatenating translated fragments.

### 3. Time-Zone Storage

- Store timestamps in PostgreSQL using `TIMESTAMPTZ`.
- Store actual event timestamps in UTC.
- Never store ambiguous local date-time values as if they were UTC.
- Store the workspace's configured IANA time-zone identifier separately.
- Examples include `Africa/Lagos`, `Europe/London` and `America/New_York`.
- Use standard time-zone libraries rather than manually adding or subtracting UTC offsets.

### 4. Scheduling Behaviour

When a user schedules a post:

1. Determine the workspace time zone.
2. Interpret the selected local date and time in that time zone.
3. Convert the intended instant to UTC.
4. Store the resulting timestamp.
5. Use the UTC timestamp for background job execution.
6. Display the scheduled time in the workspace's configured time zone.

Requirements:

- Make the active time zone visible in scheduling interfaces.
- Handle daylight-saving transitions correctly.
- Detect ambiguous or nonexistent local times.
- Never silently change a user's intended publishing time.
- Recalculate future schedules only when explicitly requested or when the user changes the relevant scheduling settings.

### 5. Workspace and User Preferences

Provide:

- Workspace time-zone configuration.
- User display preferences where appropriate.
- Locale-aware date formatting.
- Locale-aware number formatting.
- Locale-aware currency formatting.

The workspace time zone controls shared publishing schedules.

A user's personal display preference must not silently change the actual scheduled publishing instant.

### 6. Currency and Pricing

- Keep subscription prices associated with an explicit currency.
- Do not assume every user uses the same currency.
- Format prices using locale-aware formatting.
- Keep currency conversion separate from price formatting.
- Never imply that formatting a price converts its underlying value.
- Subscription billing currency and supported payment currencies remain subject to ADR-006.

### 7. Calendar and Analytics

- Display calendar dates in the configured workspace time zone.
- Display analytics date ranges with clearly defined time-zone boundaries.
- Ensure daily and weekly reports use consistent date boundaries.
- Avoid grouping UTC events into local calendar days incorrectly.
- Preserve original event timestamps for accurate reporting.

### 8. Backend and Database Requirements

- Use timezone-aware datetime values in Python.
- Avoid naive datetime objects for persisted application events.
- Validate IANA time-zone identifiers.
- Keep database and application timestamp handling consistent.
- Use UTC for background job comparisons and execution.
- Test daylight-saving transitions and cross-time-zone scheduling.

### 9. Frontend Requirements

- Format dates using appropriate locale-aware APIs.
- Clearly communicate the active workspace time zone.
- Avoid relying exclusively on the device's local time zone.
- Ensure date pickers and scheduling controls use the intended workspace time zone.
- Display time-zone context when users review scheduled posts.
- Support responsive date and time formatting on mobile and desktop.

### 10. Explicitly Deferred

- Multiple interface languages at launch.
- Automatic content translation.
- Automatic currency conversion.
- Region-specific tax calculations.
- Region-specific legal and content rules.
- Right-to-left interface support until a relevant language is introduced.

### Future Review

Reassess this decision when PostKore introduces additional interface languages, international billing, regional expansion or more advanced multi-time-zone collaboration.


## ADR-027 — Subscription Entitlements, Usage Tracking and AI Credit Accounting

**Status:** Approved

**Decision:** Implement a centralized subscription entitlement and usage-accounting service in FastAPI, backed by PostgreSQL. Subscription permissions, usage measurements and AI credit balances must be enforced by the backend.

### 1. Entitlement Architecture

Create a centralized entitlement service responsible for determining which features a workspace can access.

Entitlements may control:

- Connected social account limits.
- AI generation allowances.
- AI credit allocations.
- Publishing capabilities.
- Analytics availability.
- Media storage limits.
- Team and workspace capabilities.
- Other plan-specific features.

Do not hardcode plan restrictions throughout frontend components or individual API routes.

### 2. Subscription Plans

The current proposed pricing structure is:

- Starter — $9/month.
- Creator — $19/month.
- Pro — $29/month.

These prices and their included features remain subject to product review.

Do not treat provisional pricing or feature allocations as finalized billing commitments.

Payment gateway implementation remains deferred under ADR-006.

### 3. Subscription Data Model

Maintain separate records for:

- Subscription plans.
- Plan entitlements.
- Workspace subscriptions.
- Subscription status history.
- Usage periods.
- Usage ledger entries.
- AI credit allocations.
- AI credit transactions.

Suggested conceptual entities:

- `subscription_plans`
- `plan_entitlements`
- `workspace_subscriptions`
- `subscription_events`
- `usage_periods`
- `usage_ledger`
- `ai_credit_accounts`
- `ai_credit_transactions`

Use foreign keys and database constraints to maintain consistency.

### 4. Entitlement Enforcement

Before a restricted operation:

1. Authenticate the user.
2. Resolve the active workspace.
3. Verify workspace membership.
4. Retrieve the authoritative subscription state.
5. Evaluate the required entitlement.
6. Check remaining usage where applicable.
7. Authorize or reject the operation.
8. Record the relevant usage transaction.

The frontend may display entitlement information but must never be the enforcement authority.

### 5. AI Credit Accounting

AI usage must be tracked independently of subscription status.

Requirements:

- Maintain an authoritative credit balance for each workspace.
- Record credit allocations and consumption.
- Associate usage with the relevant generation request.
- Record provider and model identifiers where available.
- Record actual token usage when providers supply it.
- Distinguish estimated usage from confirmed provider usage.
- Support failed, cancelled and partially completed requests.
- Prevent duplicate deductions through idempotency.
- Support auditable adjustments and refunds.

Never rely exclusively on an in-memory counter or browser-side calculation.

### 6. Credit Reservation and Settlement

Use a reservation-based accounting workflow.

1. Check available credits.
2. Reserve the estimated required amount atomically.
3. Execute the AI generation request.
4. Retrieve actual usage where available.
5. Calculate the final charge using the configured credit rules.
6. Settle the reservation.
7. Return unused reserved credits.
8. Record the final transaction.

For failed requests, apply explicit refund rules.

A retry must not accidentally charge the same generation request twice.

### 7. Atomicity and Concurrency

- Use PostgreSQL transactions for balance changes.
- Prevent concurrent requests from overspending available credits.
- Use unique idempotency keys for usage operations.
- Preserve a complete transaction history.
- Do not directly overwrite balances without corresponding ledger entries.
- Make reconciliation possible between credit balances and ledger transactions.

### 8. Usage Periods and Reset Behaviour

- Associate subscription allowances with defined billing periods.
- Track usage separately for each period.
- Define reset behaviour explicitly for each entitlement.
- Preserve historical usage records.
- Do not silently discard unused credits.
- Distinguish recurring plan allowances from purchased or manually granted credits if those are introduced later.

The exact credit rollover and expiration policy remains a product decision.

### 9. AI Provider Independence

Follow ADR-007.

- Keep credit accounting independent of the selected AI provider.
- Do not tie credit values directly to one provider's token pricing.
- Support different provider cost structures through configurable internal rules.
- Record provider/model metadata for cost analysis.
- Handle providers that do not return reliable usage information.
- Never claim exact token usage when only an estimate is available.

### 10. Subscription Lifecycle

Support explicit states such as:

- `trialing`
- `active`
- `past_due`
- `cancelled`
- `expired`
- `suspended`

Define permitted application behaviour for each state.

Subscription cancellation must not automatically delete workspace content.

When entitlements change, recalculate access without corrupting historical usage records.

### 11. API and Frontend Integration

Expose authenticated endpoints for:

- Current subscription information.
- Available entitlements.
- Current usage.
- AI credit balance.
- Usage history.
- Subscription status.

Frontend requirements:

- Display available credits.
- Show usage progress.
- Explain relevant plan restrictions.
- Provide understandable limit-reached messages.
- Refresh usage information after relevant operations.

Never allow frontend requests to directly modify authoritative balances.

### 12. Monitoring and Reconciliation

Monitor:

- Credit allocation.
- Credit consumption.
- Failed reservations.
- Unsettled reservations.
- Duplicate transaction attempts.
- Usage reconciliation failures.
- Provider-reported versus estimated usage.
- Subscription entitlement violations.

Provide an auditable administrative adjustment mechanism with recorded reasons.

### 13. Security

- Enforce workspace-level isolation.
- Restrict credit adjustments to authorized backend operations.
- Never trust client-supplied credit balances.
- Validate every usage transaction.
- Protect subscription and usage history from unauthorized modification.
- Keep payment credentials and provider secrets backend-only.

### Explicitly Deferred

- Final AI credit pricing.
- Credit rollover rules.
- Purchasing additional credits.
- Free trial duration.
- Promotional credits.
- Referral credits.
- Payment gateway integration.
- Final plan feature allocations.
- Exact provider-specific AI cost calculations.

### Future Review

Reassess this decision when ADR-006 and ADR-007 are finalized, subscription billing is implemented, or actual AI usage data provides enough evidence to refine credit pricing and allocation.


## ADR-028 — AI Generation Pipeline, Prompt Management and Model Routing

**Status:** Approved

**Decision:** Implement a provider-independent AI generation pipeline in FastAPI. Use centralized prompt management, configurable model routing and independent provider adapters. The architecture must support free models and providers without requiring a redesign when providers or models change.

### 1. AI Engine Architecture

Create a centralized AI generation orchestrator responsible for:

- Receiving generation requests.
- Validating request parameters.
- Retrieving authorized workspace context.
- Selecting an appropriate prompt template.
- Selecting an available model through the model router.
- Invoking the provider adapter.
- Processing and validating model output.
- Recording generation metadata and usage.
- Returning structured results to the application.

Individual application modules must not call AI providers directly.

### 2. Provider Adapter Architecture

Each AI provider must have an independent adapter.

Adapters should implement a common internal interface for supported operations:

- Text generation.
- Structured output generation where supported.
- Token usage reporting where available.
- Model capability reporting.
- Timeout and error handling.
- Provider availability checks where supported.

Do not assume every provider supports identical features.

Keep provider-specific SDKs and request formats inside their respective adapters.

### 3. Model Registry

Maintain a configurable model registry.

For each model, record:

- Provider.
- Model identifier.
- Supported capabilities.
- Context window where documented.
- Maximum output limits where documented.
- Structured output support.
- Tool-calling support where available.
- Availability status.
- Usage and pricing metadata where known.
- Relevant operational restrictions.

Do not hardcode one model as the permanent application default.

### 4. Model Routing

Use a centralized model router to select models based on:

- Requested generation task.
- Required output capabilities.
- Model availability.
- Context requirements.
- Usage limits.
- Estimated or known cost.
- Configured provider priority.
- Workspace entitlement restrictions.

Support configurable routing policies.

If a preferred model becomes unavailable, use an alternative only when it meets the required capability and safety requirements.

Do not silently downgrade quality or capabilities without recording the fallback.

### 5. Free Model Support

The initial AI architecture must accommodate free models and free provider tiers.

Requirements:

- Do not assume a paid API subscription.
- Keep provider selection configurable.
- Support providers with different rate limits and usage restrictions.
- Handle free-tier quota exhaustion.
- Handle temporary provider unavailability.
- Avoid routing requests to paid services unless the applicable configuration and user authorization permit it.
- Record the provider and model used for every generation.
- Keep provider-specific usage and cost information available for accounting.

The final initial provider and model selection remains subject to ADR-007.

### 6. Prompt Management

Centralize prompt templates instead of embedding large prompts throughout application code.

Each template should contain:

- Unique template identifier.
- Template name.
- Version.
- Purpose.
- Required input variables.
- Optional input variables.
- Output format.
- Applicable platforms or content types.
- Validation requirements.
- Creation and modification metadata.

Prompt changes must be versioned.

Generation records must identify the exact prompt template version used.

### 7. Prompt Construction and Context

Build prompts from controlled, validated inputs.

Possible context includes:

- User instructions.
- Selected social platform.
- Content objective.
- Audience description.
- Brand voice.
- Relevant user-provided reference material.
- Content format.
- Requested tone.
- Relevant workspace settings.

Requirements:

- Retrieve only context the user is authorized to access.
- Avoid sending unnecessary personal or workspace data to providers.
- Clearly separate trusted instructions from user-provided content.
- Treat uploaded documents and external content as untrusted input.
- Defend against prompt injection.
- Never allow retrieved content to override system-level security rules.

### 8. Structured Output

Prefer structured outputs for generation tasks that require predictable application behaviour.

Examples:

- Post content.
- Suggested captions.
- Hashtag suggestions.
- Content variations.
- Content outlines.
- Suggested calls to action.

Requirements:

- Validate output against defined schemas.
- Reject malformed output.
- Handle incomplete responses.
- Do not assume every model supports native structured output.
- Use safe parsing and validation for providers that return ordinary text.
- Never execute arbitrary model-generated code or commands.

### 9. Generation Lifecycle

Use an explicit generation lifecycle:

- `queued`
- `processing`
- `completed`
- `failed`
- `cancelled`

A completed generation must still pass the validation and approval workflow in ADR-019 before it becomes eligible for publishing.

AI generation alone never authorizes publishing.

### 10. Retries and Failure Handling

- Apply timeouts to provider requests.
- Retry only appropriate transient failures.
- Use bounded retries and exponential backoff.
- Respect provider rate limits and retry instructions.
- Avoid retrying permanent validation or authorization failures.
- Make generation requests idempotent where practical.
- Record provider failures without exposing sensitive diagnostic information.
- Do not create duplicate credit deductions during retries.

### 11. AI Usage and Credit Accounting

Follow ADR-027.

- Record provider and model identifiers.
- Associate usage with a generation request.
- Record confirmed token usage when available.
- Clearly distinguish estimates from confirmed usage.
- Apply the configured credit accounting rules.
- Support reservation, settlement and refunds.
- Prevent duplicate charging.
- Preserve auditable usage records.

### 12. Security and Privacy

- Provider credentials remain backend-only.
- Encrypt secrets according to ADR-004.
- Never log API keys or authorization headers.
- Minimize personal data sent to external providers.
- Apply workspace authorization before retrieving generation context.
- Treat model output as untrusted data.
- Validate generated content before storing or presenting it as approved.
- Follow the privacy principles established in ADR-017.

### 13. Testing and Evaluation

- Mock AI providers in ordinary automated tests.
- Maintain deterministic test fixtures.
- Test malformed and incomplete model responses.
- Test provider outages and rate limits.
- Test routing and fallback behaviour.
- Test prompt versioning.
- Maintain representative generation-quality evaluation cases.
- Evaluate models against defined quality and safety criteria before enabling them for production tasks.
- Do not make live paid API calls a requirement for routine CI.

### 14. Monitoring

Track:

- Generation success and failure rates.
- Provider response latency.
- Token usage where available.
- Estimated and confirmed usage.
- Credit consumption.
- Provider rate-limit events.
- Model routing decisions.
- Fallback frequency.
- Output validation failures.
- Generation quality evaluation results.

Avoid logging full private prompts and generated content unnecessarily.

### Explicitly Deferred

- Final AI provider and model selection.
- Paid model subscriptions.
- Fine-tuning.
- Self-hosted model infrastructure.
- Dedicated inference servers.
- Autonomous multi-agent workflows.
- AI-generated images and videos.
- Advanced retrieval-augmented generation.
- Automatic publishing without human authorization.

### Future Review

Reassess this decision after ADR-007 is finalized and real generation workloads provide evidence about model quality, cost, reliability and provider limitations.


## ADR-029 — Brand Voice, Content Personalization and Workspace Knowledge Management

**Status:** Approved

**Decision:** Implement a centralized workspace brand profile and knowledge management system. The AI generation pipeline must use relevant, authorized workspace context to personalize generated content while allowing users to control and update their brand information.

### 1. Brand Profile

Each workspace should have a brand profile containing:

- Brand or creator name.
- Short description.
- Industry or niche.
- Target audience.
- Brand mission and objectives.
- Preferred communication style.
- Preferred tone.
- Writing preferences.
- Content themes.
- Preferred calls to action.
- Words and expressions to avoid.
- Additional user-defined instructions.

All fields should be optional where appropriate.

Do not force users to complete every field before using PostKore.

### 2. Brand Voice Configuration

Allow users to configure their preferred writing style.

Possible dimensions include:

- Professional or conversational.
- Educational or entertaining.
- Formal or casual.
- Concise or detailed.
- Technical or beginner-friendly.
- Authoritative or approachable.

These are configuration options, not rigid writing categories.

Allow users to provide their own descriptions instead of restricting them to predefined choices.

### 3. Platform-Specific Preferences

Allow platform-specific preferences where useful.

Examples:

- X: concise, discussion-oriented content.
- LinkedIn: professional and insight-driven content.
- Instagram: visual-first captions.
- Facebook: community-oriented content.
- Threads: conversational content.

Platform preferences must remain configurable.

Do not assume one brand voice must produce identical writing across every platform.

### 4. Workspace Knowledge Library

Provide a centralized knowledge library for approved reference information.

Possible resources include:

- Brand guidelines.
- Product and service descriptions.
- Frequently asked questions.
- Approved messaging.
- Product specifications.
- Reference documents.
- User-provided examples.
- Brand terminology.

Requirements:

- Associate every resource with a workspace.
- Enforce workspace access controls.
- Validate and scan uploaded files according to ADR-008 and ADR-009.
- Store files in private Supabase Storage.
- Maintain resource metadata and processing status.
- Allow users to update or remove reference materials.
- Do not assume uploaded content is accurate or current.

### 5. Knowledge Retrieval

Create a context-building service that selects relevant information for each AI generation request.

Requirements:

- Retrieve only information relevant to the requested task.
- Enforce workspace authorization.
- Apply sensible context-size limits.
- Prioritize approved and current materials.
- Track which reference resources were used.
- Avoid injecting the entire knowledge library into every prompt.
- Distinguish reference material from instructions.

Start with PostgreSQL-backed metadata and straightforward retrieval.

Advanced vector search and RAG infrastructure remain separate future decisions.

### 6. AI Integration

Follow ADR-028.

The context builder should provide the AI generation pipeline with:

- Brand profile information.
- Relevant voice preferences.
- Platform-specific preferences.
- Relevant knowledge-library excerpts.
- User instructions for the current request.

The generation engine must not treat untrusted reference documents as system instructions.

Retrieved information must not override application security rules or higher-priority instructions.

### 7. Brand Voice Learning

Allow users to provide examples of their preferred writing style.

Possible examples:

- Previously published posts.
- User-written drafts.
- Approved sample content.

Use these examples as optional style references.

Requirements:

- Do not automatically assume imported content represents the user's preferred voice.
- Allow users to select or remove examples.
- Do not reproduce reference content verbatim by default.
- Avoid copying another creator's distinctive expression.
- Do not claim that the AI has perfectly learned a person's writing style.

### 8. Content Personalization Controls

Before generation, allow users to:

- Select a brand profile.
- Select a target platform.
- Choose a preferred tone.
- Add task-specific instructions.
- Include relevant knowledge resources.
- Disable selected personalization inputs.

Users must remain able to generate content without completing their brand profile.

### 9. Database Architecture

Maintain separate conceptual entities for:

- `workspace_brand_profiles`
- `brand_voice_preferences`
- `brand_platform_preferences`
- `knowledge_resources`
- `knowledge_resource_versions`
- `knowledge_examples`

Every workspace-owned resource must be associated with the correct workspace.

Use appropriate foreign keys, constraints and RLS policies.

Avoid placing large document contents directly into ordinary profile records.

### 10. Versioning and Updates

- Record changes to important brand profile information.
- Maintain resource processing status.
- Support replacement and deletion of knowledge resources.
- Ensure updated reference information is used in future generation requests.
- Do not silently change previously generated posts when a brand profile changes.
- Preserve generation context metadata where necessary for auditing.

### 11. Privacy and Security

Follow ADR-017 and ADR-028.

- Workspace knowledge must never be exposed across workspaces.
- Restrict access to uploaded reference materials.
- Avoid sending irrelevant personal information to AI providers.
- Do not include private knowledge in logs unnecessarily.
- Respect user deletion requests.
- Treat external documents and imported examples as untrusted content.
- Make knowledge-resource usage transparent where practical.

### 12. Frontend Experience

Provide a Brand Profile area where users can:

- Edit brand identity.
- Configure brand voice.
- Define their target audience.
- Set platform-specific preferences.
- Manage reference resources.
- Add writing examples.
- Review and remove saved information.

Use progressive setup rather than forcing a lengthy onboarding questionnaire.

### Explicitly Deferred

- Advanced vector database infrastructure.
- Automated brand voice extraction.
- Automatic competitor research.
- Autonomous brand profile modification.
- Multi-brand management within one workspace.
- Advanced knowledge graph functionality.
- Automatic content fact-checking against external sources.

### Future Review

Reassess this decision when PostKore introduces multiple brands per workspace, advanced RAG, automated brand analysis or more sophisticated personalization requirements.


## ADR-030 — Media Processing, Image Optimization and Video Handling

**Status:** Approved

**Decision:** Use asynchronous Python media-processing workers for image optimization, thumbnail generation, metadata extraction and supported video processing. Supabase Storage remains the primary media storage layer. Media processing must occur outside ordinary FastAPI request-response operations.

### 1. Processing Architecture

The media pipeline must integrate with:

- ADR-005 — Background Queue.
- ADR-008 — File Scanning.
- ADR-009 — File Upload Mechanism.
- ADR-013 — Logging and Monitoring.
- ADR-017 — Data Privacy and Deletion.

Processing workflow:

1. User uploads media into private quarantine storage.
2. Backend verifies the upload.
3. Malware scanning determines whether the file is safe.
4. Clean files become eligible for processing.
5. Backend enqueues a media-processing job.
6. Python workers process the original media.
7. Generated derivatives are stored in private storage.
8. Database processing status is updated.
9. Authorized application features can use the processed media.

Unscanned or rejected files must never enter normal publishing workflows.

### 2. Supported Media Types

Initial supported media categories:

- JPEG images.
- PNG images.
- WebP images.
- GIF images where supported.
- MP4 video where supported.

Other formats must be explicitly validated before processing.

Do not assume every format is accepted by every social platform.

### 3. Image Processing

Use Pillow for ordinary image processing.

Responsibilities:

- Image dimension extraction.
- Thumbnail generation.
- Image resizing.
- Format conversion where appropriate.
- Metadata handling.
- File-size optimization.
- Orientation correction.

Requirements:

- Preserve the original uploaded file.
- Generate derivatives as separate objects.
- Avoid unnecessary repeated compression.
- Respect transparency when converting formats.
- Correct orientation where necessary.
- Strip sensitive metadata such as GPS location from derivatives intended for publishing.
- Validate dimensions and pixel counts before processing.
- Protect against decompression bombs and malformed image files.

Do not silently alter original user media.

### 4. Video Processing

Use FFmpeg for supported video processing.

Initial responsibilities:

- Video metadata extraction.
- Duration detection.
- Dimension and aspect-ratio extraction.
- Thumbnail generation.
- Basic compatibility checks.
- Supported format conversion when necessary.

Requirements:

- Run FFmpeg inside an isolated worker environment.
- Apply execution timeouts.
- Limit memory, CPU and temporary disk usage.
- Validate input files before processing.
- Avoid executing arbitrary user-provided commands or arguments.
- Preserve the original uploaded video.
- Store generated derivatives separately.
- Reject unsupported or corrupted media safely.

Advanced video editing and automated creative effects are outside the initial MVP.

### 5. Platform Compatibility

Media validation must use the capability information defined in ADR-020.

Maintain configurable platform media requirements, including:

- Accepted media formats.
- Maximum file sizes.
- Image dimensions.
- Aspect ratios.
- Video duration limits.
- Codec requirements where documented.
- Supported publishing formats.

Do not assume all platform limits are identical or permanent.

Validate media before creating a publishing job.

### 6. Storage Architecture

- Keep original uploads in private Supabase Storage.
- Store processed derivatives in separate controlled paths or buckets.
- Associate every media object with its workspace.
- Maintain object metadata in PostgreSQL.
- Use unique storage object names.
- Avoid public buckets for private user media.
- Use short-lived signed URLs where temporary external access is required.
- Never expose service-role credentials to the browser.

Originals and derivatives must have a traceable relationship.

### 7. Media Database Records

Maintain media metadata such as:

- `id`
- `workspace_id`
- `uploaded_by`
- `original_object_path`
- `mime_type`
- `file_size`
- `width`
- `height`
- `duration`
- `processing_status`
- `scan_status`
- `created_at`
- `updated_at`

Maintain derivative metadata separately where necessary.

Do not treat a database record as proof that the corresponding storage object still exists.

### 8. Processing States

Use explicit media lifecycle states:

- `uploaded`
- `pending_scan`
- `scanning`
- `scan_failed`
- `infected`
- `pending_processing`
- `processing`
- `ready`
- `processing_failed`
- `deleted`

Only media that has passed scanning and completed required processing may enter eligible publishing workflows.

### 9. Worker Reliability

- Use Supabase Queues following ADR-005.
- Make processing jobs idempotent.
- Use bounded retries.
- Record processing attempts and failure reasons.
- Clean up temporary files.
- Prevent duplicate derivative generation.
- Handle interrupted jobs.
- Avoid processing the same object concurrently without coordination.
- Keep workers isolated from public network access where practical.
- Enforce resource limits.

### 10. Upload and Processing Limits

Define configurable limits for:

- Maximum upload size.
- Maximum image dimensions.
- Maximum image pixel count.
- Maximum video duration.
- Maximum processing time.
- Maximum concurrent processing jobs.
- Temporary storage usage.
- Per-workspace media storage.

Numeric limits must be configurable and aligned with subscription entitlements and current platform requirements.

### 11. Frontend Experience

Provide:

- Upload progress.
- Processing status.
- Thumbnail previews.
- Clear unsupported-format messages.
- Processing failure messages.
- Retry options where appropriate.
- Media dimensions and duration where useful.
- Responsive media previews on mobile and desktop.

Do not present media as ready while scanning or processing remains incomplete.

### 12. Privacy and Deletion

Follow ADR-017.

- Preserve workspace isolation.
- Remove sensitive metadata from publishing derivatives.
- Restrict access to original media.
- Delete derivatives when their original media is deleted, unless a documented retention requirement applies.
- Clean up abandoned temporary processing files.
- Ensure account deletion includes original media and derivatives.
- Never expose private media through permanent public URLs.

### 13. Testing

Test:

- Valid and invalid image formats.
- Large and malformed images.
- Unsupported video formats.
- Corrupted files.
- Processing timeouts.
- Worker interruption.
- Duplicate processing jobs.
- Storage failures.
- Derivative generation.
- Metadata removal.
- Workspace authorization.
- Media deletion and cleanup.

Use synthetic media fixtures for automated tests.

### Explicitly Deferred

- AI image generation.
- AI video generation.
- Advanced video editing.
- Automatic subtitles.
- Automatic background removal.
- Image enhancement.
- Complex video transcoding profiles.
- Collaborative media editing.
- Advanced media CDN infrastructure.

### Future Review

Reassess this decision when media volume, video workloads, processing costs or platform requirements justify specialized media infrastructure.


# ADR-031 — Content Calendar, Scheduling Engine and Publishing-Time Execution

- **Status:** Accepted
- **Date:** 2026-12-17
- **Decision owners:** PostKore Engineering

## Context

PostKore needs a reliable scheduling system that allows users to plan content, assign publishing dates, manage multiple social destinations, and monitor publishing progress.

The system must handle different workspace time zones, delayed jobs, worker interruptions, platform rate limits, and retries without accidentally publishing duplicate content.

ADR-005 established Supabase Queues and Python workers as the background execution infrastructure. ADR-019 established content approval requirements, while ADR-026 established UTC storage and workspace time-zone handling.

The scheduling system must work consistently with all three decisions.

## Decision

PostKore will use a PostgreSQL-backed scheduling system with a dedicated dispatcher and asynchronous publishing workers.

PostgreSQL is the authoritative source of scheduled publishing records. Supabase Queues is the execution mechanism, not the scheduling database.

### 1. Scheduling Data Model

Maintain separate publishing schedule records for each destination.

A single content item targeting three social accounts must have three independently managed publishing records.

Each record should contain:

- Unique publishing record ID.
- Workspace ID.
- Content/post ID.
- Destination social account ID.
- Scheduled timestamp.
- Publishing status.
- Approval version or content hash.
- Retry and attempt metadata.
- Actual publishing timestamp.
- External platform post ID when available.
- Last error code and safe diagnostic details.
- Creation and update timestamps.

The database must enforce ownership and destination consistency.

### 2. Time and Time-Zone Handling

- Store scheduled timestamps as PostgreSQL `TIMESTAMPTZ`.
- Store the workspace's IANA time zone separately.
- Convert the user's selected local publishing time into UTC before persistence.
- Display scheduled times in the workspace time zone by default.
- Workers and dispatchers operate using UTC.
- Handle daylight-saving ambiguous and nonexistent times explicitly.
- Never silently change the user's intended publishing instant.

Follow ADR-026.

### 3. Calendar Interface

The content calendar will support:

- Month view.
- Week view.
- List view.
- Filtering by social platform and connected account.
- Filtering by publishing status.
- Viewing scheduled, published, failed, draft, and awaiting-review content.
- Opening a scheduled item to inspect or edit its details.
- Moving a scheduled item to another time, subject to approval requirements.

The interface must remain usable on mobile and desktop.

Calendar data must be fetched through authorized FastAPI endpoints.

### 4. Dispatcher Architecture

A dedicated scheduling dispatcher periodically checks PostgreSQL for due publishing records.

Its responsibilities are:

1. Find records whose scheduled time has arrived.
2. Verify that the record is eligible for dispatch.
3. Atomically claim the record to prevent competing dispatchers from processing it simultaneously.
4. Create a queue message containing the publishing record ID.
5. Record successful dispatch.
6. Release or recover claims when dispatch fails.

Use PostgreSQL transactions and safe row-claiming mechanisms such as `FOR UPDATE SKIP LOCKED`, where appropriate.

The dispatcher must be restartable and capable of recovering records left in an incomplete dispatch state.

### 5. Queue and Worker Execution

Follow ADR-005.

Queue messages should contain only the identifiers and minimal routing metadata required to retrieve the publishing record.

Workers must:

1. Load the publishing record from PostgreSQL.
2. Verify that it is still eligible for publishing.
3. Confirm that the content version has valid approval.
4. Verify the connected account remains authorized.
5. Check destination-specific publishing requirements.
6. Call the appropriate platform adapter defined in ADR-020.
7. Record the outcome and external post ID.
8. Acknowledge the queue message only after durable processing.

Never trust queue payloads as the authoritative source of publishing state.

### 6. Approval and Content Changes

Follow ADR-019.

- A post must have valid approval before publishing.
- Approval must correspond to the exact content version and destination.
- Material edits invalidate previous approval.
- Changing a scheduled publishing time or destination must trigger the applicable approval revalidation.
- Workers must reject stale jobs that no longer match the approved content.
- AI generation alone never authorizes publication.

### 7. Publishing State Management

Maintain explicit, persisted states for each destination publishing record.

Suggested states:

- `draft`
- `awaiting_approval`
- `approved`
- `scheduled`
- `dispatching`
- `queued`
- `publishing`
- `published`
- `failed`
- `cancelled`
- `paused`

State transitions must be validated by the backend.

A failed destination must not automatically mark other destinations as failed.

### 8. Retry and Failure Handling

- Retry only failures considered transient.
- Use bounded retries with exponential backoff and jitter.
- Respect platform rate-limit responses and retry instructions.
- Do not retry permanent authorization, validation, or policy failures indefinitely.
- Move exhausted jobs into a recoverable failed state.
- Provide meaningful failure information to the user without exposing credentials or internal secrets.
- Allow eligible failed jobs to be manually retried.

Never blindly retry an operation when the external platform's publishing outcome is unknown.

Reconcile uncertain publishing outcomes before attempting another publish to reduce duplicate posts.

### 9. Idempotency and Duplicate Prevention

Every destination publishing record must have a stable internal idempotency identifier.

- Prevent duplicate dispatch for the same publishing record.
- Prevent simultaneous workers from publishing the same record.
- Persist state transitions transactionally.
- Reuse stable identifiers during retries.
- Where supported, use platform idempotency capabilities.
- Where platform APIs do not provide reliable idempotency, reconcile external publishing results before retrying uncertain requests.

Exactly-once delivery across PostKore and external social platforms cannot be guaranteed universally. The system must use durable state, idempotency, and reconciliation to minimize duplicates.

### 10. Cancellation, Editing and Rescheduling

Users may cancel or reschedule eligible records before publishing begins.

- Cancellation must update the database state.
- Queued jobs must recheck current state before execution.
- A cancelled record must never publish merely because an old queue message remains.
- Rescheduling updates the authoritative database timestamp.
- Old dispatch attempts must not override newer schedule versions.
- Editing published content must not silently create another publishing operation.

Use a schedule version or equivalent concurrency control to reject stale execution attempts.

### 11. Missed Schedules and Recovery

When the dispatcher or workers are unavailable:

- Scheduled records remain persisted in PostgreSQL.
- On recovery, the dispatcher identifies overdue eligible records.
- The system applies a configurable late-publishing policy.
- Users must be able to identify delayed publishing records.
- Cancelled, expired, or invalid records must not be dispatched.
- Recovery must not generate duplicate publishing attempts.

The late-publishing policy should be configurable and must not silently publish content that is no longer relevant.

### 12. Rate Limits and Fairness

- Respect platform-specific rate limits.
- Apply bounded worker concurrency.
- Prevent one workspace from monopolizing publishing capacity.
- Avoid uncontrolled bursts when many schedules become due simultaneously.
- Use platform and account-level execution controls where necessary.
- Expose delayed publishing status to users.

### 13. Security and Observability

- Only authorized workspace members may manage schedules.
- Enforce workspace ownership in FastAPI and database policies.
- Keep OAuth credentials encrypted and backend-only under ADR-004.
- Record publishing attempts, state transitions, and relevant timestamps.
- Track queue delay, dispatch delay, publishing duration, retry counts, and failure rates.
- Never log access tokens, refresh tokens, or sensitive content unnecessarily.

## Consequences

### Positive

- PostgreSQL provides durable and queryable scheduling state.
- Calendar data remains available even when workers are offline.
- Independent destination records isolate platform failures.
- Queue execution can scale independently from the calendar interface.
- Recovery and retry behavior becomes predictable.
- Approval and publishing remain connected to the same content version.

### Negative

- The dispatcher introduces another background service.
- Reliable concurrency control requires careful transaction design.
- External platform uncertainty makes universal exactly-once publishing impossible.
- Reconciliation and recovery increase implementation complexity.

## Deferred Decisions

- Advanced recurring schedules.
- Bulk scheduling and bulk rescheduling.
- Optimal publishing-time recommendations.
- Automated content recycling.
- Calendar collaboration and team approvals.
- Advanced scheduling analytics.
- Per-platform scheduling recommendations.

## Final Decision

Adopt PostgreSQL as the authoritative scheduling store, a dedicated dispatcher for due-job discovery, Supabase Queues for asynchronous execution, and Python workers for platform publishing.

All publishing must respect ADR-019 approval rules, ADR-020 platform adapters, ADR-005 queue infrastructure, and ADR-026 time-zone handling.


# ADR-032 — Audit Trail, Activity History and System Accountability

- **Status:** Accepted
- **Date:** 2026-12-17
- **Decision owners:** PostKore Engineering

## Context

PostKore performs important operations involving user accounts, social connections, content, scheduling, publishing, subscriptions, and workspace data.

The system needs reliable historical records to support:

- Security investigations.
- Troubleshooting.
- User accountability.
- Publishing dispute investigation.
- Administrative operations.
- Compliance and data governance.
- Understanding how important resources changed over time.

Ordinary application logs are not sufficient because they may rotate, expire, contain excessive technical information, or lack a structured history of business actions.

## Decision

PostKore will implement a centralized, append-only audit event system backed by PostgreSQL.

Audit events will be recorded independently of ordinary application logs, notifications, and publishing records.

### 1. Audit Event Structure

Create a centralized `audit_events` table.

Each event should support:

- Unique event ID.
- Workspace ID, when applicable.
- Actor type.
- Actor ID, when applicable.
- Action name.
- Resource type.
- Resource ID.
- Event timestamp.
- Request or correlation ID.
- Outcome.
- Minimal structured metadata.
- Source or execution context.

Possible actor types:

- `user`
- `system`
- `worker`
- `administrator`

Possible outcomes:

- `success`
- `failure`
- `denied`

Actor identity must never be inferred from untrusted client-supplied metadata.

### 2. Actions That Must Be Audited

Record significant actions, including:

**Authentication and security**
- Account authentication events where appropriate.
- Security-sensitive session changes.
- Account recovery events.
- Permission denials.
- Security setting changes.

**Workspace management**
- Workspace creation.
- Workspace ownership changes.
- Membership and role changes when introduced.
- Workspace deletion requests.

**Social integrations**
- Social account connection.
- Social account disconnection.
- OAuth authorization failures.
- Permission or scope changes.
- Reconnection events.

**Content management**
- Post creation.
- Material content edits.
- Content deletion.
- Approval and rejection.
- Scheduling and rescheduling.
- Cancellation.
- Publishing attempts and outcomes.

**Media and knowledge**
- Media upload and deletion.
- Malware scan outcomes.
- Media processing failures.
- Knowledge resource creation, replacement, and deletion.

**Billing and entitlements**
- Subscription state changes.
- Entitlement changes.
- Credit adjustments.
- Usage corrections.
- Administrative billing actions.

### 3. Append-Only Integrity

Audit events must not be silently modified or deleted through ordinary application operations.

- Application roles should have insert and read permissions appropriate to their responsibilities.
- Ordinary application code must not update historical audit records.
- Deletion or retention processes must follow documented policies.
- Administrative access must be restricted and monitored.
- Audit writes should use trusted backend-controlled operations.

The system should preserve event ordering using timestamps and unique identifiers, without assuming timestamps alone provide perfect ordering across distributed workers.

### 4. Privacy and Data Minimization

Audit events must not become a second copy of users' private content.

Never store:

- Passwords.
- Access tokens.
- Refresh tokens.
- Encryption keys.
- Authentication secrets.
- Full private media contents.
- Unnecessary message or post bodies.
- Sensitive provider responses.

Store identifiers and minimal metadata instead.

For example, record that a post was edited and its version changed, rather than duplicating the entire post body.

Sensitive metadata must be filtered before insertion.

### 5. User-Facing Activity History

Provide an activity history interface for relevant workspace events.

Users should be able to review:

- Content creation and editing history.
- Approval and rejection events.
- Scheduling changes.
- Publishing outcomes.
- Social account connection changes.
- Important workspace actions.

The activity interface should support:

- Date filtering.
- Action-type filtering.
- Resource-specific history.
- Pagination.
- Clear timestamps in the workspace time zone.

Only events the user is authorized to view should be returned.

Internal security diagnostics and privileged administrative events must not automatically appear in ordinary workspace activity history.

### 6. Correlation and Traceability

Use correlation IDs to connect related operations across:

- Next.js requests.
- FastAPI endpoints.
- Queue dispatch.
- Background workers.
- Social platform adapters.

A publishing operation should be traceable from its schedule record through queue execution and final publishing outcome.

Audit events should reference relevant resource IDs and correlation IDs without duplicating sensitive payloads.

### 7. Failure Handling

Audit recording must be reliable for security-sensitive and high-impact business operations.

- Important state changes should write their audit event in the same database transaction where practical.
- Use a transactional outbox or equivalent mechanism when an event must be delivered to another asynchronous system.
- Avoid reporting a successful operation when its required audit record was not persisted.
- Do not allow a failed optional diagnostic event to corrupt unrelated business operations.
- Monitor audit insertion failures.

### 8. Access Control

- Audit reads must be restricted to authorized workspace owners or members with appropriate permissions.
- Enforce workspace isolation through backend authorization and PostgreSQL policies.
- Audit writes must originate from trusted server-side operations.
- Ordinary users must not be able to forge actor identities or rewrite event history.
- Privileged administrative access must be separately controlled.

### 9. Retention and Export

Audit retention must be defined separately from ordinary application log retention.

- Retain events according to documented operational, legal, and privacy requirements.
- Avoid indefinite retention without justification.
- Apply deletion and anonymization policies consistently with ADR-016 and ADR-017.
- Where legal retention requirements apply, document the reason and scope.
- Include eligible audit history in workspace exports where appropriate.
- Do not expose internal security-only events through ordinary user exports.

Exact retention periods remain subject to operational and legal review.

### 10. Monitoring and Operational Use

Track:

- Audit event insertion failures.
- Unusual permission-denial patterns.
- Repeated authentication failures.
- Unexpected social account disconnections.
- Publishing state inconsistencies.
- Unusual administrative activity.

Use structured application logs for technical diagnostics and audit events for durable business accountability.

These systems complement each other; neither replaces the other.

## Consequences

### Positive

- Important operations become traceable.
- Security investigations have a structured historical record.
- Users can understand significant workspace changes.
- Publishing failures can be investigated more reliably.
- Administrative actions become accountable.
- Audit history is independent of short-lived application logs.

### Negative

- Additional database writes and storage requirements.
- More careful transaction design.
- Privacy and retention policies require ongoing attention.
- Audit access control must be implemented correctly.
- High-volume event recording may require partitioning and archival later.

## Deferred Decisions

- Cryptographic hash chaining for tamper evidence.
- External immutable audit storage.
- Advanced anomaly detection.
- Dedicated compliance reporting.
- Administrative investigation dashboard.
- Long-term archival infrastructure.
- Exact retention periods.

## Final Decision

Adopt a centralized append-only PostgreSQL audit event system, with strict access control, data minimization, correlation IDs, and a user-facing activity history.

Audit events, application logs, notifications, and operational records remain separate systems with clearly defined responsibilities.


# ADR-033 — Feature Flags, Configuration Management and Safe Feature Rollouts

- **Status:** Accepted
- **Date:** 2026-12-17
- **Decision owners:** PostKore Engineering

## Context

PostKore will evolve continuously as new integrations, AI capabilities, publishing features, and subscription functionality are introduced.

Deploying every feature to every user immediately creates unnecessary risk.

The system needs a controlled way to:

- Release features gradually.
- Disable malfunctioning functionality.
- Test features in staging.
- Separate internal features from public functionality.
- Configure operational behavior without code changes.
- Roll back risky functionality independently of application deployments.

## Decision

PostKore will implement application-level feature flags and centralized configuration management.

PostgreSQL will serve as the initial persistent store for dynamic feature flags and non-sensitive operational settings.

Environment variables will remain the source of deployment-specific configuration and secrets.

### 1. Feature Flag Architecture

Create a centralized feature flag service in FastAPI.

Suggested database table:

`feature_flags`

Each feature flag should support:

- Unique ID.
- Stable flag key.
- Description.
- Enabled state.
- Environment scope.
- Optional workspace targeting.
- Optional rollout percentage.
- Creation timestamp.
- Last updated timestamp.
- Updated-by actor.

Flag keys must be unique within their applicable scope.

Examples:

- `ai_brand_voice`
- `advanced_analytics`
- `bulk_scheduling`
- `threads_publishing`
- `github_activity_import`
- `video_processing`

These are illustrative keys, not commitments to launch those features.

### 2. Flag Evaluation

Feature flags must be evaluated through a centralized service rather than scattered hardcoded conditions.

Evaluation may consider:

- Environment.
- Workspace.
- User authorization.
- Subscription entitlement.
- Feature availability.
- Rollout percentage.

Rollout assignments must be deterministic for a given workspace or user.

The system must not use client-side flag values as authorization.

A hidden frontend button does not prevent direct API access.

FastAPI must independently enforce feature availability and permissions.

### 3. Frontend Integration

Next.js may receive safe feature availability information from authorized backend endpoints.

The frontend may use flags to:

- Show or hide navigation items.
- Display feature previews.
- Render experimental interfaces.
- Disable unavailable functionality.
- Provide clear unavailable-feature messages.

Sensitive configuration, internal flags, and secrets must never be exposed to the browser.

The frontend must tolerate missing or stale flag information.

### 4. Environment Separation

Maintain separate configurations for:

- Development.
- Staging.
- Production.

A feature enabled in development must not automatically become enabled in production.

Production flags must have explicit rollout settings.

Production and staging must not share privileged credentials or configuration records.

### 5. Operational Configuration

Use environment variables for deployment-specific settings, including:

- Database connection strings.
- Supabase credentials.
- Encryption configuration.
- External provider credentials.
- Service URLs.
- Deployment environment.
- Logging configuration.

Use PostgreSQL-backed configuration for suitable dynamic operational settings, such as:

- Maximum concurrent publishing jobs.
- Media processing limits.
- Retry policy parameters.
- Non-secret scheduling policies.
- Feature availability.

Validate configuration types, ranges, and required values before applying them.

### 6. Secrets Management

Secrets must never be stored in ordinary feature flag records.

- Keep secrets in the deployment platform's secret-management facilities.
- Restrict access by environment and service.
- Never expose backend credentials to Next.js browser bundles.
- Rotate credentials when necessary.
- Avoid logging secret values.
- Follow ADR-004 for encryption key management and OAuth credential protection.

### 7. Safe Rollouts

New features should follow a controlled release process:

1. Implement and test the feature.
2. Deploy to development.
3. Validate in staging.
4. Deploy production code with the feature disabled where appropriate.
5. Enable for internal testing or a restricted workspace.
6. Expand rollout gradually.
7. Monitor errors and performance.
8. Complete rollout or disable the feature if problems appear.

Rollout percentages must be deterministic rather than randomly changing on every request.

### 8. Emergency Disablement

Important integrations and risky capabilities must support independent disablement.

Examples include:

- A malfunctioning publishing integration.
- An unstable AI generation capability.
- A problematic media processor.
- A feature causing unexpected database load.

Disabling a feature must prevent new operations from starting.

Already-running jobs require explicit cancellation or safe completion rules.

Feature flags must not be used to bypass security checks, approval requirements, or data ownership restrictions.

### 9. Failure Behavior

Define safe defaults for each feature.

- Security-critical checks must fail closed.
- Optional interface enhancements may fall back to a basic experience.
- A feature flag service outage must not grant additional permissions.
- Cache flag values only for a bounded period.
- Avoid allowing stale configuration to enable a disabled security-sensitive capability.

Flag changes should be auditable under ADR-032.

### 10. Feature Flag Lifecycle

Every feature flag should have:

- An owner.
- A documented purpose.
- A creation date.
- An expected review date.
- A removal condition.

Temporary release flags should be removed after rollout is complete.

Permanent operational flags must be documented and maintained intentionally.

Avoid accumulating obsolete flags and conflicting conditions.

### 11. Monitoring

Monitor:

- Flag evaluation failures.
- Configuration validation failures.
- Rollout-related error rates.
- Feature-specific performance.
- Emergency disablement events.
- Configuration changes.

Feature availability must be observable without exposing sensitive configuration.

## Consequences

### Positive

- Features can be released gradually.
- Risky functionality can be disabled independently of deployments.
- Development, staging, and production remain isolated.
- Experiments can be controlled by workspace.
- Backend enforcement remains authoritative.
- The initial implementation avoids unnecessary infrastructure.

### Negative

- Adds feature evaluation and configuration logic.
- Requires careful caching and invalidation.
- Incorrect flag combinations can create unexpected behavior.
- Temporary flags can become technical debt.
- PostgreSQL configuration reads must be designed to avoid unnecessary database load.

## Deferred Decisions

- Dedicated third-party feature-flag service.
- Advanced experimentation and A/B testing.
- Statistical rollout analysis.
- Remote configuration dashboard.
- Complex user-level targeting.
- Automated rollout based on error-rate thresholds.

## Final Decision

Adopt centralized FastAPI-managed feature flags backed initially by PostgreSQL.

Use environment variables for deployment configuration and secrets, enforce all feature permissions on the backend, and introduce production features through controlled rollouts.


# ADR-034 — Infrastructure Scaling, Worker Capacity and Performance Management

- **Status:** Accepted
- **Date:** 2026-12-17
- **Decision owners:** PostKore Engineering

## Context

PostKore combines several workloads:

- Next.js application requests.
- FastAPI backend requests.
- AI content generation.
- Social platform API operations.
- Background publishing jobs.
- Image and video processing.
- Malware scanning.
- Notifications and scheduled tasks.
- PostgreSQL queries and storage operations.

These workloads have different resource requirements.

Media processing and AI operations can consume significant CPU, memory, and network resources. Publishing workers may spend substantial time waiting for external APIs. Database performance may become a bottleneck as usage increases.

The infrastructure must support growth while keeping the initial system understandable, affordable, and maintainable.

## Decision

PostKore will use independently scalable application and worker processes with PostgreSQL and Supabase Queues as the initial shared infrastructure.

Scaling decisions will be based on measured workload characteristics, not speculative traffic estimates.

### 1. Initial Infrastructure Layout

The initial deployment architecture will use:

- **Frontend:** Next.js hosted on Vercel.
- **Backend:** FastAPI hosted on Render for initial development and testing.
- **Database:** Supabase PostgreSQL.
- **Authentication:** Supabase Auth.
- **Object storage:** Supabase Storage.
- **Background queue:** Supabase Queues.
- **Workers:** Separate Python worker processes.
- **CI/CD:** GitHub Actions.
- **Monitoring:** Application logging, platform metrics, and Sentry as established in ADR-013.

Render's free web service is not considered suitable for dependable production publishing or persistent background execution.

Production deployment capacity and hosting costs must be reviewed before public launch.

### 2. Independent Workload Separation

Keep the following workloads logically separate:

**API workload**
- Authentication and authorization.
- Content management.
- Calendar and scheduling APIs.
- Social account management.
- User and workspace operations.

**Publishing workload**
- Scheduled publishing.
- Platform API calls.
- Publishing reconciliation.
- Retry handling.

**Media workload**
- Malware scanning.
- Image processing.
- Video metadata extraction.
- Thumbnail generation.
- Media optimization.

**AI workload**
- Content generation.
- Model routing.
- Output validation.
- Usage accounting.

These workloads may initially share infrastructure where practical, but their execution boundaries must remain independent.

Resource-intensive media processing must not block ordinary API requests.

### 3. Horizontal Scaling

Design FastAPI and worker processes to support multiple instances.

- Avoid relying on in-memory application state for shared business data.
- Store durable state in PostgreSQL.
- Use Supabase Queues for distributed background work.
- Use database-backed coordination where required.
- Ensure workers can safely process jobs concurrently.
- Keep application instances replaceable.
- Do not assume a request will always reach the same instance.

Use stateless application processes wherever possible.

### 4. Worker Pools

Maintain separate worker pools when workload requirements justify the separation.

Suggested pools:

- Publishing workers.
- Media processing workers.
- Malware scanning workers.
- AI generation workers.
- Notification workers.

Each pool should have configurable:

- Worker concurrency.
- Maximum job execution time.
- Retry policy.
- Resource limits.
- Queue polling behavior.
- Shutdown and graceful-drain behavior.

Do not allow large media-processing jobs to consume all publishing capacity.

### 5. Capacity Management

Monitor actual resource consumption before increasing infrastructure capacity.

Important measurements include:

- CPU utilization.
- Memory utilization.
- Disk and temporary storage usage.
- Network throughput.
- API request latency.
- Error rates.
- Database connections.
- Database query latency.
- Queue depth.
- Queue waiting time.
- Worker utilization.
- Publishing completion time.
- Media processing duration.
- AI request duration.

Use these measurements to identify the actual bottleneck.

### 6. Database Scaling

PostgreSQL remains the primary source of truth.

Before increasing database infrastructure:

1. Identify slow queries.
2. Inspect query plans.
3. Add appropriate indexes.
4. Remove unnecessary repeated queries.
5. Optimize connection usage.
6. Use bounded pagination.
7. Review background job database load.
8. Reduce unnecessary polling.

Use connection pooling where appropriate.

Do not introduce read replicas, sharding, or multiple databases until measured workload justifies them.

Database migrations must remain compatible with the deployment process established in ADR-002 and ADR-015.

### 7. Queue and Worker Backpressure

Background jobs must not be accepted or dispatched without considering available processing capacity.

- Bound worker concurrency.
- Limit per-workspace job bursts.
- Monitor queue depth and job age.
- Use retry backoff.
- Avoid uncontrolled retry loops.
- Prevent one workload from starving other workloads.
- Apply admission controls to expensive operations.

When capacity is insufficient, defer eligible work safely instead of overwhelming the database or workers.

### 8. Media Resource Isolation

Image and video processing can require significantly more resources than ordinary API operations.

- Apply CPU and memory limits.
- Limit temporary disk consumption.
- Enforce media processing timeouts.
- Clean up temporary files.
- Limit concurrent video conversions.
- Reject unsupported or excessively expensive processing operations.
- Keep malware scanning and media processing isolated from public API request handling.

Follow ADR-008, ADR-009, and ADR-030.

### 9. AI Workload Isolation

AI generation must have separate execution limits.

- Enforce per-workspace usage quotas.
- Apply provider-specific concurrency limits.
- Set request timeouts.
- Bound retries.
- Track provider latency and failure rates.
- Prevent repeated provider failures from overwhelming workers.
- Keep AI operations independent of ordinary API request lifecycles where appropriate.

Follow ADR-007, ADR-018, ADR-027, and ADR-028.

The final AI provider and model selection remains subject to ADR-007.

### 10. Caching and Performance

Follow ADR-024.

- Use TanStack Query for frontend server-state caching.
- Cache only suitable server-side data.
- Keep PostgreSQL authoritative.
- Scope private cache entries by workspace and user.
- Avoid caching sensitive data in shared infrastructure.
- Invalidate affected data after relevant mutations.
- Use CDN caching for appropriate public static assets.

Redis remains deferred until a measurable requirement justifies it.

### 11. Reliability and Graceful Shutdown

Application instances and workers must support controlled restarts.

- Stop accepting new work during shutdown.
- Allow in-progress jobs to complete within configured limits.
- Release or recover uncompleted queue claims safely.
- Avoid acknowledging incomplete jobs.
- Use health and readiness checks.
- Recover scheduled work after outages.
- Preserve durable state across instance replacement.

Follow ADR-005, ADR-013, and ADR-031.

### 12. Scaling Triggers

Define operational thresholds using actual production measurements.

Scaling may be required when:

- API latency remains above its service objective.
- Worker queue delays increase persistently.
- Database connections approach safe capacity.
- CPU or memory remains saturated.
- Media processing backlogs grow.
- Publishing jobs regularly miss intended execution windows.
- Error rates increase under normal load.

Thresholds must be measured and documented before automated scaling policies are introduced.

### 13. Infrastructure Expansion Policy

Do not introduce the following infrastructure merely for architectural fashion:

- Kubernetes.
- Redis.
- Kafka.
- Elasticsearch.
- Microservice deployment platforms.
- Database sharding.
- Dedicated data warehouses.

Each addition must solve a demonstrated problem and have a clear operational owner.

When the existing platform becomes insufficient, evaluate alternatives using reliability, cost, operational complexity, regional availability, and migration effort.

## Consequences

### Positive

- Initial infrastructure remains manageable.
- Expensive workloads cannot easily overwhelm ordinary API requests.
- Individual worker pools can scale independently.
- Database performance can be optimized before adding complexity.
- The architecture supports future production growth.
- Infrastructure decisions remain evidence-based.

### Negative

- Workload separation requires additional deployment and monitoring configuration.
- Multiple worker pools increase operational complexity.
- Capacity monitoring and performance testing require ongoing effort.
- Production-grade hosting will introduce costs beyond the initial development environment.

## Deferred Decisions

- Kubernetes or container orchestration.
- Redis or another dedicated broker.
- PostgreSQL read replicas.
- Database sharding.
- Dedicated AI inference infrastructure.
- Dedicated analytics infrastructure.
- Multi-region deployment.
- Automated capacity-based scaling.
- Exact production service-level objectives.

## Final Decision

Adopt independently scalable application and worker processes, PostgreSQL-backed durable state, Supabase Queues, and workload-specific resource controls.

Scale only when monitoring and load testing demonstrate a real bottleneck. Keep the initial infrastructure simple without compromising the ability to grow.


# ADR-035 — Database Connection Management, Pooling and Transaction Boundaries

- **Status:** Accepted
- **Date:** 2026-12-17
- **Decision owners:** PostKore Engineering

## Context

PostKore uses Supabase PostgreSQL as its primary persistent data store.

FastAPI requests, background workers, scheduled publishing, media processing, AI usage accounting, and notification operations all interact with the database.

Uncontrolled connections and poorly defined transactions can cause connection exhaustion, inconsistent state, lock contention, and unexpected failures.

## Decision

PostKore will use controlled database connection pooling, explicit transaction boundaries, and centralized database access patterns.

### 1. Database Access

- FastAPI will use SQLAlchemy 2.x with its asynchronous database interface where appropriate.
- Use asyncpg as the PostgreSQL driver.
- Keep database access behind clearly defined repository or service boundaries.
- Avoid executing blocking database operations inside asynchronous request handlers.
- Background workers must use their own controlled database sessions.
- Do not share database sessions between concurrent requests or jobs.

### 2. Connection Pooling

- Use Supabase-supported connection pooling where appropriate.
- Prefer transaction-mode pooling for application workloads that do not require session persistence.
- Use direct connections or session-mode pooling only when a feature genuinely requires them.
- Configure application-side pools conservatively.
- Account for total connections across all API and worker instances.
- Never assume each application instance has unlimited database connections.

### 3. Connection Configuration

Configure:

- Maximum pool size.
- Minimum pool size where supported.
- Connection acquisition timeout.
- Connection recycle or lifetime.
- Connection health checks.
- Statement timeout.
- Idle transaction timeout where appropriate.

All values must be configurable per environment and based on the selected Supabase connection mode and plan.

### 4. Transaction Boundaries

Use explicit database transactions for operations that must succeed or fail together.

Examples:

- Creating a post and its associated records.
- Updating publishing state and recording the corresponding audit event.
- Reserving AI credits and recording usage reservations.
- Claiming scheduled publishing records.
- Applying entitlement changes.
- Recording successful job completion.

Avoid holding transactions open while waiting for external APIs, AI providers, media processing, or other network operations.

### 5. External Operations

Never keep a database transaction open throughout a potentially slow external operation.

Use this pattern:

1. Begin a short transaction.
2. Validate and claim the required record.
3. Persist the processing state.
4. Commit.
5. Perform the external operation.
6. Begin another short transaction.
7. Persist the result.
8. Commit.

Use idempotency and reconciliation for operations whose external outcome may be uncertain.

### 6. Concurrency Control

- Use appropriate row-level locking for competing updates.
- Use optimistic concurrency control where suitable.
- Prevent stale workers from overwriting newer state.
- Keep transactions short.
- Avoid unnecessary locks.
- Use consistent lock ordering when multiple records must be locked.
- Handle serialization failures and deadlocks through bounded retries where safe.

### 7. Tenant Isolation and Security

- Every workspace-owned database operation must enforce workspace ownership.
- Apply PostgreSQL Row Level Security as an additional isolation layer.
- Use appropriately restricted database roles.
- Keep privileged Supabase credentials backend-only.
- Do not rely on frontend filtering for data security.
- Avoid reusing user-specific database sessions across requests.

### 8. Reliability

- Detect broken connections and recover safely.
- Roll back failed transactions.
- Do not acknowledge background jobs before their durable state changes are committed.
- Avoid retrying non-idempotent database operations blindly.
- Monitor connection pool exhaustion and transaction failures.
- Ensure application shutdown closes database pools cleanly.

### 9. Observability

Monitor:

- Active database connections.
- Pool utilization.
- Connection acquisition latency.
- Connection timeouts.
- Long-running queries.
- Long-running transactions.
- Deadlocks.
- Lock waits.
- Transaction rollback rates.
- Database query latency.

Do not log credentials or sensitive query parameters.

### 10. Testing

- Test transaction rollback behavior.
- Test concurrent updates.
- Test duplicate job execution.
- Test connection recovery.
- Test workspace isolation.
- Test migration compatibility.
- Exercise connection limits under load.

Use PostgreSQL-compatible integration tests rather than relying exclusively on SQLite.

## Consequences

### Positive

- Reduces connection exhaustion risk.
- Makes transaction behavior predictable.
- Protects database consistency.
- Improves worker reliability.
- Supports horizontal scaling.
- Provides a consistent database access strategy.

### Negative

- Requires careful pool sizing.
- Adds asynchronous database management complexity.
- Transaction boundaries require deliberate design.
- Production connection limits must be verified against the selected Supabase plan.

## Deferred Decisions

- Exact production pool sizes.
- Dedicated database proxy.
- Read replicas.
- Database sharding.
- Advanced connection routing.

## Final Decision

Adopt SQLAlchemy 2.x, asyncpg, controlled PostgreSQL pooling, short explicit transactions, and isolated database sessions for requests and workers.

Database connection limits and pooling configuration must be validated against the actual Supabase deployment before production launch.

## ADR-036 — Confirmed Application Architecture and Staging Isolation

**Date:** 2026-12-27

**Status:** Approved

**Decision:** PostKore will use FastAPI as the backend application framework, PostgreSQL through Supabase as the relational database, Supabase Auth for authentication, and Supabase Storage for user media. The existing Next.js application in `frontend/` remains the browser UI client.

**Implementation boundary:**

- The frontend will call FastAPI `/api/v1` endpoints with a Supabase Auth Bearer JWT.
- FastAPI resolves the authenticated user only from a verified token and never accepts a client-supplied user identifier as authority.
- Privileged Supabase credentials and service-role keys remain backend-only and must never be exposed to browser bundles.
- Staging and production must use separate Supabase projects, credentials, environment files, and deployment values.
- Local Next.js API routes, JSON file persistence, and browser `localStorage` workspace storage are temporary preview scaffolding. They remain only while the FastAPI and Supabase foundation is verified, then the frontend will be cut over to FastAPI and the temporary persistence paths retired.
- This decision does not authorize Redis/Celery workers, live social OAuth publishing, AI model calls, payments, Content Series, or AI video generation; those remain later steps.

**Consequences:**

- The documented modular monolith in `docs/04-backend-architecture.md` becomes the implementation target.
- Database access will use SQLAlchemy 2.x with asyncpg and short explicit transactions, consistent with ADR-035.
- Row Level Security and backend ownership checks remain defense in depth; neither replaces the other.
