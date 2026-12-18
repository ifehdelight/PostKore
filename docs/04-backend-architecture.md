
# 04 --- Backend Architecture

**Product:** PostKore\
**Document status:** Working architecture specification\
**Last updated:** 21 November 2026\
**Source of truth:** This Markdown document, together with the approved Project Blueprint, Design System, and Frontend Specification.

------------------------------------------------------------------------

## 1. Purpose

This document describes how PostKore's backend should be organised, what each backend component is responsible for, and how requests and data move through the system.

It is an architecture guide, not a final database schema or API reference. Exact tables, fields, endpoints, request bodies, and response bodies will be specified in later documents.

### Decision labels

- **Confirmed:** A direction already agreed.
- **Proposed:** A recommended implementation approach that still needs approval.
- **Unresolved:** A decision that must be made before the affected work is implemented.
- **External verification:** A requirement that depends on current third-party capabilities or documentation.

------------------------------------------------------------------------

## 2. Architecture overview

### Confirmed direction

PostKore will initially use a **modular monolith**:

- One main Python backend built with FastAPI.
- Clearly separated internal modules for product domains.
- PostgreSQL as the primary relational database, accessed through Supabase.
- Supabase Auth for authentication initially.
- Supabase Storage for user media.
- An AI Engine with a defined internal service boundary.
- Background processing for tasks that should not block a user's request.
- External platform integrations through isolated platform adapters.

The AI Engine begins as a logical module within the main backend. It may become a separate service later if measured scale, deployment needs, or reliability justify that change.

### High-level view

```text
                         POSTKORE FRONTEND
                    Next.js / React / TypeScript
                                  |
                               HTTPS
                                  |
                                  v
                         FASTAPI APPLICATION
                                  |
        +-------------------------+--------------------------+
        |                         |                          |
        v                         v                          v
  AUTH & ACCESS             PRODUCT MODULES              API LAYER
  - JWT verification        - Posts & drafts             - Validation
  - User identity           - Calendar & scheduling      - Rate limits
  - Resource ownership      - Campaigns                  - Error handling
                             - Media
                             - Persona
                             - Integrations
                             - Analytics
                             - Billing
                                  |
                                  v
                         INTERNAL SERVICE LAYER
                                  |
         +------------------------+-------------------------+
         |                        |                         |
         v                        v                         v
      AI ENGINE              JOB PROCESSING          INTEGRATION LAYER
  - Request understanding   - Scheduled tasks        - X adapter
  - Context retrieval       - Publishing jobs        - LinkedIn adapter
  - Planning                - Media scanning         - Meta adapters
  - Model routing           - Metrics retrieval      - Threads adapter
  - Output processing       - Learning jobs          - GitHub adapter
  - Quality evaluation      - Cleanup/retries        - GitLab adapter
         |                        |                         |
         +------------------------+-------------------------+
                                  |
                  +---------------+----------------+
                  |               |                |
                  v               v                v
              PostgreSQL     Supabase Storage   External Providers
              via Supabase   (media files)      AI / Social / Payment
```

This is a logical architecture diagram. It does not imply every box must be deployed as a separate server or process in the MVP.

------------------------------------------------------------------------

## 3. Main technology responsibilities

| Technology | Responsibility | Status |
|---|---|---|
| Python | Main backend language | Confirmed |
| FastAPI | HTTP API and backend application | Confirmed |
| PostgreSQL | Main relational data store | Confirmed |
| Supabase | Managed database, Auth, and Storage services | Confirmed direction |
| Supabase Auth | Initial authentication provider | Confirmed |
| Supabase Storage | User media storage | Confirmed |
| Redis | Shared queue support, caching, or distributed rate limits where needed | Proposed |
| Celery | Background task execution | Proposed |
| External AI providers | Initial model inference | Confirmed direction; provider unresolved |
| PostHog | Product analytics | Proposed |
| Sentry | Error monitoring | Proposed |

Do not add Redis and Celery automatically just because they appear in this document. The final queue and worker design should be chosen after the required jobs, hosting environment, operational complexity, and cost are evaluated.

------------------------------------------------------------------------

## 4. Backend design principles

1. **Modular monolith first.** Keep related business logic in one deployable backend until there is a measurable reason to split it.
2. **Clear boundaries.** Each module owns its business rules and exposes defined service interfaces.
3. **Provider independence.** Avoid coupling product logic directly to one AI, social, authentication, or payment provider.
4. **Security at every layer.** Authentication alone does not grant access to every resource.
5. **Backend is authoritative.** The browser must never be trusted to enforce permissions, usage limits, pricing, or publishing rules.
6. **Asynchronous work where appropriate.** Long-running tasks should be handled through controlled background processing.
7. **Idempotency for sensitive operations.** Retries must not accidentally create duplicate posts, charges, or jobs.
8. **Observable operations.** Important actions, failures, retries, and costs must be traceable without logging secrets.
9. **Data ownership.** User-owned records must be isolated and checked at the database and application layers.
10. **Incremental implementation.** Build and validate one module or component at a time.

------------------------------------------------------------------------

## 5. Proposed backend module structure

A practical starting structure:

```text
backend/
├── app/
│   ├── main.py
│   ├── api/
│   │   ├── router.py
│   │   ├── dependencies/
│   │   └── v1/
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   ├── logging.py
│   │   ├── errors.py
│   │   └── limits.py
│   ├── modules/
│   │   ├── users/
│   │   ├── authentication/
│   │   ├── posts/
│   │   ├── calendar/
│   │   ├── campaigns/
│   │   ├── media/
│   │   ├── persona/
│   │   ├── ai_engine/
│   │   ├── integrations/
│   │   ├── publishing/
│   │   ├── analytics/
│   │   ├── learning/
│   │   ├── notifications/
│   │   ├── billing/
│   │   └── audit/
│   ├── services/
│   ├── repositories/
│   ├── providers/
│   │   ├── ai/
│   │   ├── social/
│   │   ├── payments/
│   │   └── storage/
│   ├── workers/
│   └── tests/
├── migrations/
├── scripts/
├── pyproject.toml
└── README.md
```

This is a proposed structure. The implementation agent may refine naming and grouping, but must preserve clear module boundaries and avoid one oversized file or an unnecessarily fragmented architecture.

### Typical module contents

A module may contain:

```text
posts/
├── router.py
├── schemas.py
├── service.py
├── repository.py
├── models.py
├── permissions.py
└── tests/
```

Not every module needs every file. Keep the structure proportional to its complexity.

### Layer responsibilities

- **Router:** Receives HTTP requests, invokes dependencies, calls services, and returns response schemas.
- **Schema:** Validates and describes incoming and outgoing data.
- **Service:** Implements business rules and coordinates operations.
- **Repository:** Reads and writes data through the approved database access layer.
- **Model:** Represents persisted data where an ORM is used.
- **Provider adapter:** Communicates with an external provider behind a stable internal interface.
- **Worker:** Executes background jobs.
- **Dependency:** Supplies authenticated identity, database access, configuration, or other request-scoped resources.

Routers should not contain large business workflows or direct provider-specific logic.

------------------------------------------------------------------------

## 6. Authentication and request access

### Confirmed direction

- Supabase Auth is the initial identity provider.
- PostKore owns the authentication experience.
- Authentication is isolated behind an internal abstraction so the application is not permanently tied to one provider.
- FastAPI independently verifies access tokens on protected requests.
- A verified token establishes identity; it does not prove permission to access a particular record.
- Backend services must check resource ownership and permissions.
- Supabase service-role credentials remain backend-only.

### Protected request flow

```text
Browser
  |
  | HTTPS request + access token
  v
FastAPI authentication dependency
  |
  | Verify token signature, issuer, audience,
  | expiry and required claims
  v
Authenticated user identity
  |
  v
Permission / ownership check
  |
  v
Feature service
  |
  v
Database operation under appropriate access controls
  |
  v
Validated response
```

### Important rules

- Never trust a user ID supplied by the browser as proof of ownership.
- Derive the authenticated identity from the verified token.
- Check ownership for every user-owned resource.
- Apply PostgreSQL Row Level Security (RLS) to user-owned tables.
- Keep service-role access restricted to trusted backend operations.
- Do not log access tokens, refresh tokens, passwords, or secrets.
- Verify exact Supabase token verification and session behaviour against current official documentation.

### Provider-independent identity

Product records should use PostKore's internal user identity rather than scattering provider-specific identity assumptions throughout the application.

The migration strategy for authentication providers must account for account linking, password migration, sessions, recovery, and verification. Do not promise seamless migration until those mechanics have been designed.

------------------------------------------------------------------------

## 7. Database and storage responsibilities

### PostgreSQL

PostgreSQL is the primary source of truth for structured application data, including:

- User and profile records.
- Posts and drafts.
- Campaigns and platform-specific content versions.
- Calendar and publishing records.
- Media metadata.
- Persona profiles, memories, and evidence.
- Integration connection metadata and encrypted external tokens.
- Analytics snapshots.
- AI usage and cost records.
- Subscription and entitlement records.
- Consent and audit records.

The final table design, relationships, indexes, constraints, and migration strategy will be documented separately.

### Database access rules

- Use parameterised queries or a safely configured ORM.
- Enforce important invariants with database constraints where practical.
- Apply RLS to user-owned tables.
- Add automated tests for cross-user isolation.
- Keep secrets out of database columns unless the value is intentionally encrypted and its use is justified.
- Do not assume a UUID or user-ID folder path alone provides security.

### Supabase Storage

Store actual media files in private storage buckets.

PostgreSQL stores metadata and relationships, not the binary contents of uploaded media.

The backend is responsible for:

- Authorising uploads and downloads.
- Validating file size and actual content.
- Generating random storage object names.
- Coordinating malware/security scanning.
- Managing processing states.
- Issuing temporary signed URLs where appropriate.
- Preventing access to another user's assets.
- Coordinating safe deletion.

------------------------------------------------------------------------

## 8. Core product modules

### 8.1 Users and profiles

Responsibilities:

- Maintain PostKore's internal user record.
- Manage profile information.
- Track onboarding completion.
- Provide user preferences to authorised modules.

Do not duplicate authentication-provider secrets or credentials in the profile record.

### 8.2 Posts and drafts

Responsibilities:

- Create and update content records.
- Store platform-specific content versions.
- Track draft and approval state.
- Preserve user edits.
- Associate posts with campaigns and media.
- Enforce ownership and allowed state transitions.

The backend must distinguish manually edited content from new AI generation for usage accounting.

### 8.3 Calendar and scheduling

Responsibilities:

- Store planned publication times.
- Manage schedule changes and cancellations.
- Coordinate publishing jobs.
- Apply consistent time-zone handling.
- Show the correct status based on publishing results.

The scheduler should not assume that every social platform supports identical scheduling behaviour. PostKore may schedule internally and publish through its own workers where the platform API permits.

### 8.4 Campaigns

Responsibilities:

- Group platform versions created from one central idea or existing content.
- Preserve campaign relationships.
- Track review and approval independently for each destination.
- Coordinate separate scheduling and publishing for each platform version.

A campaign must not imply that approval of one version approves every other version.

### 8.5 Media

Responsibilities:

- Manage media metadata and storage references.
- Coordinate uploads and imports.
- Trigger scanning and processing.
- Create thumbnails and media metadata.
- Track asset usage.
- Safely manage deletion.

Deleting a post must not automatically delete its media. Deleting media referenced by scheduled content requires a safe workflow.

### 8.6 AI Persona

Responsibilities:

- Retrieve relevant user-approved Persona context.
- Manage Persona memories and evidence.
- Track source, confidence, and timestamps.
- Support user review, correction, deletion, and reset.
- Respect Personal Learning consent.

Persona data is private to its owner and must never be included in another user's generation context.

### 8.7 AI Engine

The AI Engine is a logically separate module with a stable internal interface.

Responsibilities:

1. Understand the user's request.
2. Retrieve relevant context.
3. Plan content when needed.
4. Select a suitable model/provider role.
5. Generate or transform content.
6. Process and format output.
7. Evaluate quality and safety.
8. Record usage and cost.
9. Return results for user review.

It must not publish content by itself. Publishing is a separate authorised workflow.

The AI Engine's detailed internal architecture is covered in `06-ai-engine.md`.

### 8.8 Integrations

Responsibilities:

- Start and complete OAuth flows.
- Store encrypted external tokens.
- Refresh tokens where supported.
- Track granted scopes and connection state.
- Provide platform-specific API adapters.
- Handle rate limits, provider errors, and revocation.
- Support explicit disconnect and reconnect.

Social platforms, developer integrations, and Google Drive must remain distinct integration types with different permissions and capabilities.

### 8.9 Publishing

Responsibilities:

- Confirm the user approved the exact content version.
- Confirm the destination account and permissions.
- Validate platform-specific constraints.
- Create a publishing job.
- Send the request through the correct platform adapter.
- Record provider response identifiers and status.
- Handle retries safely.
- Report confirmed outcomes to the frontend.

No publishing action may bypass explicit user approval.

### 8.10 Analytics

Responsibilities:

- Retrieve available metrics periodically.
- Store historical snapshots.
- Normalise provider data without pretending all platforms measure the same things.
- Provide dashboard summaries and recommendation inputs.
- Track the last successful update.

No real-time social analytics are required. The backend must represent unavailable, delayed, or unsupported metrics honestly.

### 8.11 Learning

Responsibilities:

- Capture relevant user interaction events.
- Validate and classify events.
- Check purpose-specific consent.
- Route eligible events to Personal Learning or Collective Learning.
- Coordinate analysis and memory updates.
- Support deletion and audit requirements.

Personal and Collective Learning data paths remain separate.

### 8.12 Billing and entitlements

Responsibilities:

- Receive and verify payment-provider events.
- Maintain subscription state.
- Determine a user's current plan and entitlements.
- Track generation allowance and usage.
- Handle renewals, cancellations, failed payments, and plan changes according to the final policy.
- Prevent duplicate payment-event processing.

The payment provider and exact subscription rules remain unresolved. Do not hardcode plan prices or assume a provider has been selected.

### 8.13 Notifications

Responsibilities:

- Create notifications for meaningful events.
- Store persistent notifications where required.
- Deliver transient in-app feedback through the frontend.
- Avoid sending duplicate notifications for retried jobs.

A disappearing toast is a presentation behaviour, not a replacement for persistent records of important events.

### 8.14 Audit and security

Responsibilities:

- Record security-sensitive actions.
- Record integration permission changes and publishing actions.
- Record account and consent changes.
- Restrict access to audit records.
- Redact secrets and sensitive data.
- Support incident investigation.

------------------------------------------------------------------------

## 9. External provider adapter pattern

PostKore must avoid embedding provider-specific behaviour throughout product modules.

### Proposed pattern

```text
Product Service
      |
      v
Internal Provider Interface
      |
      +------------------+------------------+
      |                  |                  |
      v                  v                  v
   X Adapter        LinkedIn Adapter    Meta Adapter
      |                  |                  |
      v                  v                  v
  External API       External API       External API
```

Each adapter translates between PostKore's internal request/response model and the provider's actual API.

### Adapter responsibilities

- Provider authentication and token use.
- Provider-specific request construction.
- Response normalisation.
- Rate-limit handling.
- Error classification.
- Capability reporting.
- Provider-specific media handling.
- Token refresh where supported.

### Capability checks

The backend must not assume every platform supports every action.

Before offering an action, PostKore should know whether the connected account and current provider integration support it.

For example, the application should not show a publish action for a format that the connected account or API cannot publish.

**External verification:** All scopes, API endpoints, account eligibility, content formats, publishing permissions, analytics fields, and rate limits must be checked against current official provider documentation.

------------------------------------------------------------------------

## 10. Background jobs and workers

Some operations should not keep an HTTP request open while they run.

### Likely background tasks

- Scheduled publishing.
- Media security scanning.
- Media processing and thumbnail generation.
- Google Drive imports.
- Periodic analytics retrieval.
- Token refresh where appropriate.
- Personal Learning analysis.
- Collective Learning processing.
- Cleanup of expired temporary files and stale records.
- Retry of eligible transient failures.
- Subscription reconciliation where supported.

### Proposed job lifecycle

```text
Request or scheduled trigger
          |
          v
Validate and authorise
          |
          v
Create durable job record
          |
          v
Queue job
          |
          v
Worker claims job
          |
          v
Execute with bounded timeout
          |
          +------> Success: store result and status
          |
          +------> Retryable failure: schedule safe retry
          |
          +------> Permanent failure: record failure and notify
```

### Reliability requirements

- Jobs must have durable state.
- Workers must tolerate restarts.
- Retries must be bounded.
- Retry delays should avoid repeatedly hitting a failing provider.
- Jobs must be idempotent where possible.
- Duplicate job delivery must not cause duplicate publishing or billing.
- Failed jobs must be observable and recoverable.
- User-facing status must reflect actual job state.

### Queue technology

Redis and Celery are proposed, not final.

Before selecting them, evaluate:

- Hosting support.
- Operational complexity.
- Durability requirements.
- Retry and scheduling needs.
- Monitoring.
- Expected workload.
- Cost.

The final choice belongs in the deployment and infrastructure design.

------------------------------------------------------------------------

## 11. Important end-to-end data flows

### 11.1 AI content generation

```text
Frontend
  |
  | User request + selected platform
  v
FastAPI
  |
  v
Authenticate user and check ownership
  |
  v
Check consent, plan entitlement, allowance and rate limits
  |
  v
AI Engine
  |
  +--> Retrieve relevant Persona/context
  |
  +--> Build task and platform instructions
  |
  +--> Select model/provider
  |
  +--> Generate and evaluate output
  |
  v
Record generation usage and actual provider cost
  |
  v
Return result for user review
  |
  v
User edits / approves / saves
```

The exact order of allowance reservation, provider invocation, and final usage settlement must be designed to handle failures and duplicate requests fairly.

### 11.2 Publishing

```text
User approves a specific content version
  |
  v
FastAPI verifies identity and ownership
  |
  v
Verify approval, destination, connection and permissions
  |
  v
Validate platform-specific content and media
  |
  v
Create idempotent publishing job
  |
  v
Worker calls platform adapter
  |
  v
Store provider response and publishing status
  |
  v
Frontend displays confirmed result
```

A network timeout does not prove that the platform failed to publish. The system must reconcile uncertain outcomes before blindly retrying.

### 11.3 Media upload

```text
User selects file
  |
  v
Backend authorises upload
  |
  v
File uploaded to private storage
  |
  v
Create metadata record
  |
  v
Security scan / quarantine
  |
  +--> Failed or suspicious: block use and record state
  |
  +--> Passed: process metadata and thumbnails
                   |
                   v
              Mark asset ready
                   |
                   v
              Allow authorised reuse
```

### 11.4 Social analytics retrieval

```text
Scheduled retrieval trigger
  |
  v
Find eligible connected accounts
  |
  v
Check token and permissions
  |
  v
Call platform adapter
  |
  v
Validate and normalise returned metrics
  |
  v
Store timestamped metric snapshots
  |
  v
Update last-successful-fetch information
  |
  v
Expose summaries to authorised frontend requests
```

A provider failure must not erase previously retrieved valid metrics.

### 11.5 Personal Learning

```text
Relevant interaction
  |
  v
Capture event
  |
  v
Validate and check Personal Learning consent
  |
  v
Classify evidence
  |
  v
Store eligible event/evidence
  |
  v
Periodic or threshold-triggered analysis
  |
  v
Update reliable memories or suggest uncertain changes
```

Collective Learning follows a separate consent and processing path. Personal Persona information must never flow into collective learning automatically.

------------------------------------------------------------------------

## 12. Security architecture

Security requirements are foundational and are specified in detail in `07-security-privacy.md`.

The backend must implement, at minimum:

### Request security

- HTTPS/TLS.
- JWT verification for protected requests.
- Per-resource authorisation.
- Strict CORS configuration.
- CSRF protections appropriate to the authentication transport.
- Input validation and safe output handling.
- Rate limiting at multiple levels.
- Safe error responses.
- Request size and timeout limits.

### Data security

- RLS on user-owned database tables.
- Independent backend ownership checks.
- Private storage buckets.
- Temporary signed URLs where needed.
- Encryption of external OAuth tokens before database storage.
- Encryption keys stored outside the database in a suitable secret-management system.
- Separate development, staging, and production secrets.
- No secrets in source control or frontend bundles.

### External request security

- Webhook signature validation.
- Replay protection and event deduplication.
- SSRF protections for server-side URL fetching.
- Outbound request restrictions.
- Provider response validation.
- Safe retry and idempotency handling.

### Operational security

- Redacted structured logs.
- Restricted audit records.
- Dependency and secret scanning.
- Automated authorisation and isolation tests.
- Monitoring and incident response procedures.
- Independent security testing before public launch.

Security controls must be tested. A checklist or automated scan alone does not prove the system is secure.

------------------------------------------------------------------------

## 13. Configuration and secrets

### Configuration

Use validated environment-specific configuration for:

- Database connection details.
- Supabase project configuration.
- Authentication verification settings.
- External provider credentials.
- AI provider configuration.
- Queue configuration.
- Storage configuration.
- Rate limits and timeouts.
- Monitoring and error-reporting configuration.

### Rules

- Never commit `.env` files containing real secrets.
- Provide a safe `.env.example` with placeholder values only.
- Keep production credentials separate from development and staging.
- Do not expose service-role keys, encryption keys, OAuth client secrets, or payment webhook secrets to the browser.
- Validate required configuration at startup.
- Fail safely when critical configuration is missing.
- Rotate credentials and encryption keys through a documented process.

------------------------------------------------------------------------

## 14. Observability and operational behaviour

The backend should provide enough information to understand what happened without exposing private data.

### Logs

Use structured logs with suitable identifiers, such as:

- Request ID.
- Job ID.
- Internal user ID where justified and access-controlled.
- Module or operation.
- Provider name.
- Outcome and error category.
- Duration.

Do not log:

- Passwords.
- Access or refresh tokens.
- API keys.
- Encryption keys.
- Full payment credentials.
- Sensitive user content unless there is a documented, justified, privacy-protective need.

### Metrics

Track:

- Request volume and latency.
- Error rates.
- Background job queue depth and age.
- Worker failures and retries.
- Publishing success/failure rates.
- Integration API failures and rate limits.
- AI token usage and actual provider cost.
- Generation allowance consumption.
- Media scan and processing outcomes.
- Analytics retrieval freshness.
- Payment webhook processing outcomes.

### Alerts

Set alerts for:

- Repeated backend failures.
- Stuck or growing job queues.
- Publishing failures above a defined threshold.
- AI spend anomalies.
- Repeated provider authentication failures.
- Security events.
- Failed payment webhook processing.
- Database or storage availability problems.

Thresholds and alert destinations remain unresolved and belong in deployment planning.

------------------------------------------------------------------------

## 15. Testing strategy

### Unit tests

Test individual business rules and services:

- Ownership decisions.
- Content state transitions.
- Generation allowance calculations.
- Consent checks.
- Provider error classification.
- Retry decisions.
- Campaign approval rules.

### Integration tests

Test boundaries between:

- FastAPI and PostgreSQL.
- Authentication verification and protected routes.
- Backend and storage.
- AI Engine and provider adapters.
- Publishing workers and platform adapters.
- Billing webhooks and entitlement updates.

Use provider mocks or test environments where appropriate. A mock test must not be described as proof that a live provider integration works.

### Security tests

- Cross-user data isolation.
- RLS policies.
- Resource ownership checks.
- Invalid and expired token handling.
- Permission escalation attempts.
- Upload validation and access controls.
- Webhook signature and replay protection.
- Rate-limit behaviour.
- Secret leakage checks.

### Reliability tests

- Worker restart during a job.
- Duplicate job delivery.
- Provider timeout.
- Retry exhaustion.
- Uncertain publishing outcome.
- Duplicate webhook delivery.
- Storage or database temporary failure.

Critical failures must block release.

------------------------------------------------------------------------

## 16. Deployment shape

### Proposed initial deployment

A simple first deployment may contain:

- One FastAPI application service.
- One background worker process or service.
- A scheduler/trigger mechanism for periodic work.
- Managed PostgreSQL, Auth, and Storage through Supabase.
- Redis or another queue only if selected after evaluation.
- Separate frontend hosting.

This is a deployment proposal, not a final hosting decision.

### Environments

Maintain separate:

- Local development.
- Staging.
- Production.

Each environment must have separate credentials, provider configurations, database/storage resources as appropriate, and callback URLs.

Do not test destructive migrations or real publishing against production data.

### Deployment requirements

- Repeatable builds.
- Automated tests before deployment.
- Database migration process.
- Health checks.
- Safe configuration management.
- Rollback strategy.
- Backup and recovery plan.
- Monitoring after release.

Backend hosting provider, region, scaling model, backup retention, and recovery objectives remain unresolved.

------------------------------------------------------------------------

## 17. Architecture decisions still open

| Decision | Status |
|---|---|
| Exact ORM or database access approach | Unresolved |
| Migration tooling | Unresolved |
| Redis + Celery versus another job system | Proposed, not selected |
| Backend hosting provider and region | Unresolved |
| Worker deployment model | Unresolved |
| Scheduler implementation | Unresolved |
| Cache strategy | Unresolved |
| API versioning and final endpoint conventions | Deferred to API Contracts |
| Database schema and indexes | Deferred to data model/API planning |
| AI provider and model routing configuration | Unresolved |
| Payment provider and webhook design | Unresolved |
| Monitoring thresholds and alert destinations | Unresolved |
| Backup retention and recovery objectives | Unresolved |

------------------------------------------------------------------------

## 18. Implementation order

Build the backend in controlled milestones. Do not attempt to implement every module at once.

A proposed order:

1. Application foundation and configuration.
2. Authentication verification and request dependencies.
3. Database connection, migrations, RLS strategy, and ownership tests.
4. User profile and onboarding services.
5. Posts and drafts.
6. Media upload, scanning, and storage access.
7. AI Engine integration boundary and usage accounting.
8. Persona and Personal Learning.
9. Integrations and consent management.
10. Calendar and scheduling.
11. Publishing workers and platform adapters.
12. Campaign workflows.
13. Analytics retrieval and dashboard services.
14. Notifications.
15. Billing and entitlements after provider/policy decisions.
16. Operational monitoring, recovery, and security hardening.

This is a proposed sequence. Dependencies may change the order, but security and ownership foundations must be implemented before user data features are considered complete.

Each milestone must have tests, a reviewable result, and an explicit product-owner approval checkpoint where the work affects user-visible behaviour or a major product decision.

------------------------------------------------------------------------

## 19. Backend completion criteria

The backend is not complete simply because endpoints return successful responses.

For each module, verify:

- Responsibilities and boundaries are documented.
- Inputs are validated.
- Authentication and authorisation are enforced.
- User-owned data is isolated.
- Database constraints and migrations are correct.
- External provider failures are handled.
- Sensitive data is protected.
- Retries and duplicate requests are safe where relevant.
- Logs and metrics are useful but do not leak secrets.
- Automated tests cover normal and failure paths.
- Frontend integration uses documented API contracts.
- The agent reports what is implemented versus mocked or pending external verification.

------------------------------------------------------------------------

## 20. Next document

**Next:** `05-api-contracts.md`

That document will define how the frontend and backend communicate: endpoint groups, request and response structures, authentication requirements, error formats, and the key data passed between PostKore's modules.
