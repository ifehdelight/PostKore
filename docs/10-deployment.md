
# 10 — Deployment and Infrastructure

**Product:** PostKore  
**Document status:** Working deployment specification  
**Last updated:** 13 December 2026  
**Source of truth:** Project Blueprint, Backend Architecture, Frontend Specification, Security & Privacy, and Integrations specifications.

> **Document note:** This document is a reconstructed working specification based on the existing PostKore architecture decisions. Hosting providers and infrastructure choices that have not been approved are explicitly marked unresolved.

---

## 1. Purpose

This document defines how PostKore moves from local development to staging and production.

It covers:

- Frontend deployment.
- Backend deployment.
- Database and storage infrastructure.
- Background workers and scheduled tasks.
- Environment configuration.
- Secrets management.
- CI/CD.
- Database migrations.
- Monitoring and logging.
- Backups and disaster recovery.
- Scaling and reliability.
- Release and rollback procedures.

The goal is to establish a deployment process that is secure, repeatable, maintainable, and suitable for a growing SaaS product.

---

## 2. Deployment principles

1. Deployment must follow the approved application architecture.
2. The frontend and backend remain independently deployable.
3. Production, staging, and local development must be separated.
4. Production secrets must never be committed to Git.
5. Every production release must pass the required automated checks.
6. Database changes must use controlled migrations.
7. Background workers must be deployable independently of the API.
8. Deployment must not require manually editing production source code.
9. Logs and monitoring must support troubleshooting without exposing sensitive information.
10. Every critical component must have a recovery strategy.
11. Infrastructure choices should be based on actual requirements rather than unnecessary complexity.
12. Do not introduce microservices or additional infrastructure without a justified need.

---

## 3. Deployment architecture

### 3.1 Working architecture

PostKore initially follows a modular-monolith backend architecture.

The proposed deployment consists of:

| Component | Responsibility | Working technology |
|---|---|---|
| Frontend | User interface and PWA | Next.js |
| Frontend hosting | Build and serve frontend | Vercel (proposed) |
| Backend API | Business logic and API endpoints | Python + FastAPI |
| Database | Persistent relational data | PostgreSQL via Supabase |
| Authentication | User authentication | Supabase Auth |
| File storage | User media and generated assets | Supabase Storage |
| AI Engine | AI generation and processing | Internal FastAPI module |
| Background workers | Long-running asynchronous tasks | Separate worker process |
| Job queue | Background task coordination | Redis + Celery (not finalised) |
| Monitoring | Application errors and performance | Sentry (proposed) |
| Product analytics | Product usage analytics | PostHog (proposed) |
| Source control | Version history and collaboration | GitHub |

These are working choices, not a declaration that every hosting provider or service has been finally selected.

### 3.2 High-level deployment flow

```text
                    USERS
                      |
                    HTTPS
                      |
                      v
              NEXT.JS FRONTEND
                 Vercel
                      |
                HTTPS API calls
                      |
                      v
               FASTAPI BACKEND
                      |
        +-------------+-------------+
        |             |             |
        v             v             v
    SUPABASE       AI ENGINE     JOB QUEUE
        |             |             |
        v             v             v
   PostgreSQL    AI Providers   WORKERS
   Auth          and Models         |
   Storage                          v
                              External APIs
                              and Integrations
```

The frontend must communicate with privileged services through the backend where required.

The browser must never receive privileged database credentials, service-role keys, OAuth client secrets, encryption keys, or payment-provider secrets.

---

## 4. Frontend deployment

### 4.1 Technology

The frontend uses:

- Next.js.
- React.
- TypeScript.
- The approved PostKore design system.
- PWA capabilities.

### 4.2 Hosting

**Proposed provider:** Vercel.

Vercel is the current proposed frontend hosting option, not an irreversible infrastructure decision.

Before production launch, verify:

- Current pricing and usage limits.
- Build limits.
- Bandwidth allowances.
- Environment-variable handling.
- Custom-domain support.
- Deployment rollback capabilities.
- Regional availability and performance.

### 4.3 Build requirements

The frontend deployment must:

1. Install dependencies using the committed lockfile.
2. Run linting.
3. Run TypeScript checks.
4. Run relevant automated tests.
5. Build the production application.
6. Fail deployment if required checks fail.
7. Use production-safe environment configuration.
8. Avoid exposing private environment variables to browser bundles.

### 4.4 PWA requirements

The production frontend must support the approved PWA experience.

Verify:

- Web app manifest.
- Application icons.
- Appropriate theme colours.
- Secure HTTPS delivery.
- Service worker registration.
- Appropriate caching rules.
- Installability on supported devices.
- Update behaviour when a new version is deployed.
- Offline behaviour that does not misrepresent unavailable server operations.

Do not cache private user information in ways that expose it to another user of the same device.

### 4.5 Domain and HTTPS

Production must use an approved custom domain.

Requirements:

- HTTPS enabled.
- Valid TLS certificate.
- Correct DNS configuration.
- Secure redirect from HTTP to HTTPS.
- Appropriate canonical URL.
- Correct frontend API base URL.
- Correct authentication redirect URLs.

The final production domain remains unresolved.

---

## 5. Backend deployment

### 5.1 Technology

The backend uses:

- Python.
- FastAPI.
- PostgreSQL through Supabase.
- Supabase Auth.
- Supabase Storage.

### 5.2 Hosting

Render is the selected backend hosting provider (owner decision, 2026-12-30). The service is defined by `backend/Dockerfile` with build context `backend/`; no Render service has been created or deployed yet (Phase 2 local preparation only).

Evaluate potential providers using:

- Python and ASGI support.
- FastAPI deployment compatibility.
- Background worker support.
- Persistent networking where required.
- Environment-variable and secret management.
- Region availability.
- Database connectivity.
- Scaling options.
- Logs and monitoring.
- Pricing and operational limits.
- Deployment and rollback capabilities.

Do not select a provider merely because it is popular.

### 5.3 Application server

The production API must run using a production-appropriate ASGI server configuration.

Requirements:

- Correct application startup command.
- Configurable worker/process count.
- Request timeouts.
- Graceful shutdown.
- Health checks.
- Structured logging.
- Controlled error responses.
- Startup configuration validation.

Development-only reload settings must not be enabled in production.

Implemented for the current FastAPI backend: the Docker image runs `uvicorn app.main:app` bound to `0.0.0.0:${PORT:-10000}`, and startup fails fast when `ENVIRONMENT` is `staging` or `production` and `DATABASE_URL` is missing, rather than silently falling back to the in-memory repository used in local development and tests.

### 5.4 API health checks

Implement appropriate health endpoints.

The system should distinguish:

- **Liveness:** Whether the application process is functioning.
- **Readiness:** Whether the application is ready to accept requests.
- **Dependency health:** Whether critical dependencies are reachable.

Health endpoints must not expose credentials, internal configuration, database connection strings, or sensitive infrastructure details.

Implemented endpoints: `GET /health` is the liveness check (HTTP 200 while the process runs). `GET /ready` is the readiness check: it pings the repository and returns HTTP 200 only when the ping succeeds, otherwise HTTP 503 with a `{ready, database}` payload (`not_configured` or `unavailable`) containing no sensitive details.

---

## 6. Database and storage deployment

### 6.1 PostgreSQL

PostgreSQL through Supabase is the working database direction.

Requirements:

- Use separate development, staging, and production resources where appropriate.
- Apply database migrations through a controlled process.
- Maintain correct foreign-key relationships.
- Enforce database constraints.
- Apply Row Level Security policies to user-owned data.
- Test cross-user isolation.
- Monitor database availability and performance.
- Maintain backup and recovery arrangements.

### 6.2 Supabase Auth

Supabase Auth provides the initial authentication system.

Production configuration must include:

- Approved site URL.
- Correct redirect URLs.
- Email verification configuration.
- Secure authentication settings.
- Appropriate session behaviour.
- Production-specific credentials.

FastAPI must independently verify access tokens and enforce backend authorisation.

### 6.3 Supabase Storage

Supabase Storage is used for user media.

Requirements:

- Private storage by default where appropriate.
- Correct bucket permissions.
- File type and size validation.
- Upload security checks.
- Controlled signed URLs.
- User ownership validation.
- Appropriate retention and deletion behaviour.

Never make private media publicly accessible simply to simplify frontend implementation.

---

## 7. Background workers and scheduled tasks

PostKore will require asynchronous processing for operations that should not block normal API requests.

Examples include:

- Scheduled publishing.
- AI generation workflows.
- Media processing.
- Analytics retrieval.
- Integration synchronisation.
- Notifications.
- Billing webhook processing.
- Periodic cleanup tasks.

### 7.1 Worker architecture

The worker must share the backend's business rules and internal service boundaries.

It must not duplicate business logic independently from the API.

### 7.2 Queue technology

Redis + Celery is a proposed option.

The final queue and scheduler technology remains unresolved.

Evaluate:

- Reliability.
- Retry behaviour.
- Idempotency support.
- Delayed and scheduled jobs.
- Monitoring.
- Operational complexity.
- Hosting compatibility.
- Cost.

Do not introduce Redis and Celery until the architecture decision has been approved.

### 7.3 Worker requirements

Workers must:

- Process jobs safely.
- Handle temporary provider failures.
- Apply bounded retries.
- Record job outcomes.
- Prevent duplicate side effects.
- Support graceful shutdown.
- Recover safely after restart.
- Avoid exposing secrets in logs.

### 7.4 Scheduling

Scheduled publishing must use a reliable scheduling mechanism.

Requirements:

- Store scheduled times consistently.
- Handle user timezones correctly.
- Recheck publishing permissions before execution.
- Respect platform-specific restrictions.
- Prevent duplicate publishing.
- Record success and failure.
- Provide a clear state for uncertain publishing outcomes.

A scheduled job must not be assumed successful merely because it was placed in a queue.

---

## 8. Environment separation

Maintain three environments.

| Environment | Purpose |
|---|---|
| Local development | Building and testing features |
| Staging | Testing integrated changes before release |
| Production | Serving real users |

### 8.1 Local development

Local development is used for:

- Feature implementation.
- Unit tests.
- Local database development.
- Mock integrations.
- Development debugging.

Use test credentials and safe sample data.

### 8.2 Staging

Staging should closely resemble production.

Use it to verify:

- Frontend/backend integration.
- Authentication.
- Database migrations.
- Storage permissions.
- AI provider integration.
- Social platform integration.
- Background workers.
- Payment workflows.
- Production build behaviour.

Use sandbox or test provider environments wherever available.

Do not use real customer data for routine staging tests.

### 8.3 Production

Production contains real user accounts and data.

Production access must be restricted.

Rules:

- No experimental code.
- No unreviewed database changes.
- No development credentials.
- No destructive manual testing.
- No unapproved publishing tests.
- No direct production database modifications without an approved procedure.

### 8.4 Environment isolation

Each environment must have its own appropriate:

- Environment variables.
- Database configuration.
- Storage configuration.
- Authentication configuration.
- OAuth callback URLs.
- AI provider configuration.
- Queue configuration.
- Monitoring configuration.
- Payment provider configuration.

Never reuse production secrets in development or staging.

---

## 9. Environment variables and secrets

### 9.1 Configuration management

Application configuration must be loaded from environment-specific configuration.

Maintain a safe `.env.example` containing placeholder values only.

Example categories:

```env
APP_ENV=development
APP_URL=
API_BASE_URL=

SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

DATABASE_URL=

AI_PROVIDER_API_KEY=

OAUTH_CLIENT_ID=
OAUTH_CLIENT_SECRET=

PAYMENT_PROVIDER_API_KEY=
PAYMENT_WEBHOOK_SECRET=

REDIS_URL=

SENTRY_DSN=
```

These names are illustrative. The final variable names must match the actual implementation.

### 9.2 Secret handling rules

1. Never commit real `.env` files.
2. Never expose backend secrets to the browser.
3. Never include credentials in source code.
4. Use the hosting provider's secure environment-variable facility or an approved secret manager.
5. Restrict production secret access.
6. Rotate compromised credentials immediately.
7. Keep encryption keys separate from encrypted data.
8. Do not print secret values in logs.
9. Validate required configuration at startup.
10. Fail safely when critical secrets are missing.

### 9.3 Secret rotation

Document how to rotate:

- Database credentials.
- Supabase service credentials.
- AI provider keys.
- OAuth client secrets.
- Encryption keys.
- Payment-provider secrets.
- Monitoring credentials.

Rotation must account for active integrations and avoid unnecessary service disruption.

---

## 10. CI/CD pipeline

### 10.1 Purpose

Continuous Integration and Continuous Deployment should make releases repeatable and reduce avoidable deployment errors.

### 10.2 Proposed pipeline

```text
Developer creates changes
          |
          v
      Git commit
          |
          v
   Pull request / review
          |
          v
   Automated validation
          |
     +----+----+
     |         |
   Pass      Fail
     |         |
     v         v
  Build      Fix issues
     |
     v
 Deploy to staging
     |
     v
 Integration checks
     |
     v
 Approval for production
     |
     v
 Deploy production
     |
     v
 Health checks
     |
     v
 Monitor release
```

### 10.3 Required checks

Before deployment, run the relevant checks.

**Frontend:**

- Dependency installation.
- Linting.
- Type checking.
- Unit tests.
- Build validation.

**Backend:**

- Dependency installation.
- Formatting and lint checks.
- Static analysis where configured.
- Unit tests.
- Integration tests.
- Security-related tests.
- Application startup check.

**Database:**

- Migration validation.
- Schema consistency checks.
- Relevant RLS tests.

### 10.4 Deployment approval

Production deployment must follow an explicit approval process.

A successful automated build does not automatically mean a feature is ready for real users.

The product owner must be able to review significant changes before release.

### 10.5 Deployment independence

Frontend and backend deployments should be independently manageable.

However, incompatible API changes must not be released without coordinating both sides.

---

## 11. Database migration strategy

Database changes must be version-controlled.

### Requirements

- Use a migration tool selected for the backend.
- Store migration files in the repository.
- Give migrations unique, ordered identifiers.
- Test migrations against staging.
- Back up important data before risky changes.
- Avoid destructive changes without a recovery plan.
- Keep application code compatible with the database during rolling deployments where applicable.

### Migration procedure

1. Create the migration locally.
2. Review the generated SQL.
3. Test against development data.
4. Run migration tests.
5. Apply to staging.
6. Verify application behaviour.
7. Obtain production approval.
8. Back up production where appropriate.
9. Apply the production migration.
10. Verify database and application health.

### Rollback considerations

Not every migration can safely be reversed.

For destructive changes, prefer an expand-and-contract strategy:

1. Add the new structure.
2. Deploy compatible application code.
3. Migrate existing data.
4. Verify the new implementation.
5. Remove obsolete structures in a later release.

Never assume that rolling back application code automatically restores deleted database data.

---

## 12. Monitoring, logging and observability

### 12.1 Monitoring

Monitor:

- Frontend availability.
- Backend availability.
- API latency.
- Error rates.
- Database health.
- Storage availability.
- Worker health.
- Queue depth and job age.
- Publishing outcomes.
- Integration failures.
- AI provider failures.
- AI usage and cost.
- Payment webhook processing.
- Authentication failures.

### 12.2 Error monitoring

Sentry is a proposed option.

Before selecting it, verify its current capabilities, pricing, data-handling terms, and suitability.

### 12.3 Product analytics

PostHog is a proposed product analytics option.

Analytics must respect the privacy and consent requirements defined in the Security & Privacy specification.

Do not collect sensitive content merely because an analytics tool supports event properties.

### 12.4 Logging

Use structured logs.

Useful fields include:

- Timestamp.
- Request ID.
- Job ID.
- Operation.
- Module.
- Outcome.
- Error category.
- Duration.

Never log:

- Passwords.
- Access tokens.
- Refresh tokens.
- API keys.
- Encryption keys.
- Payment credentials.
- OAuth secrets.
- Sensitive user content without a justified and approved need.

### 12.5 Alerts

Configure alerts for:

- Repeated backend failures.
- High API error rates.
- Database availability problems.
- Stuck background jobs.
- Unusual AI spending.
- Repeated integration authentication failures.
- Publishing failures.
- Failed payment webhook processing.
- Security incidents.

Alert thresholds and destinations remain unresolved.

---

## 13. Backups and disaster recovery

### 13.1 Backup requirements

Establish a backup strategy for:

- PostgreSQL data.
- Important user-generated records.
- Storage objects.
- Critical configuration.
- Infrastructure and deployment configuration.

Do not assume that having a managed database automatically provides a complete recovery strategy for every resource.

### 13.2 Backup policy

Before production launch, define:

- Backup frequency.
- Retention period.
- Backup encryption.
- Backup access restrictions.
- Backup storage location.
- Recovery objectives.
- Restoration procedure.

### 13.3 Recovery testing

A backup is not proven useful until restoration has been tested.

Perform controlled recovery tests in a non-production environment.

Verify:

- Database restoration.
- Data consistency.
- Storage object recovery.
- Application connectivity.
- Authentication behaviour.
- Background job recovery.

### 13.4 Recovery objectives

Define:

- **RPO (Recovery Point Objective):** The maximum acceptable amount of data loss measured in time.
- **RTO (Recovery Time Objective):** The maximum acceptable time required to restore service.

Final RPO and RTO targets remain unresolved and must reflect the product's actual requirements and available infrastructure.

---

## 14. Security requirements for production

Production infrastructure must follow the Security & Privacy specification.

Minimum requirements:

- HTTPS everywhere.
- Secure secret storage.
- Restricted administrative access.
- Backend token verification.
- Backend authorisation.
- PostgreSQL Row Level Security.
- Private storage permissions.
- Encrypted OAuth tokens.
- Safe webhook verification.
- Rate limiting.
- Dependency vulnerability checks.
- Secure upload validation.
- Audit logging for important security events.
- Separate production and non-production credentials.

Before public launch, complete the required security review and resolve critical findings.

---

## 15. Scaling strategy

PostKore should scale according to measured usage.

Do not introduce complex infrastructure before it is needed.

### 15.1 Frontend

Monitor:

- Build performance.
- Page load performance.
- Static asset delivery.
- API request latency.
- Traffic patterns.

Use appropriate caching and optimisation without exposing private user data.

### 15.2 Backend

Monitor:

- Request volume.
- CPU and memory usage.
- Response latency.
- Database connection usage.
- Error rates.

Scale API instances when actual traffic and resource usage justify it.

### 15.3 Background workers

Worker capacity should be based on:

- Queue depth.
- Job processing time.
- Provider rate limits.
- Retry volume.
- Resource consumption.

Keep API responsiveness separate from long-running task execution.

### 15.4 Database

Monitor:

- Query performance.
- Connection usage.
- Storage growth.
- Index effectiveness.
- Slow queries.

Optimise queries and indexes before adopting more complicated database infrastructure.

### 15.5 AI infrastructure

AI model providers remain configurable through the AI Engine.

Track actual usage and provider costs.

Avoid tying the entire application to one provider's proprietary interface.

---

## 16. Release and rollback procedure

### Before release

- Confirm the feature is complete.
- Review the code changes.
- Run required tests.
- Verify environment configuration.
- Review database migrations.
- Confirm provider configuration.
- Check security implications.
- Deploy to staging.
- Verify staging behaviour.
- Obtain production approval.

### During release

- Deploy the approved frontend/backend versions.
- Apply required migrations safely.
- Verify health checks.
- Check critical user workflows.
- Monitor errors and performance.

### After release

- Confirm the application is available.
- Verify authentication.
- Verify critical API operations.
- Check background worker health.
- Review error monitoring.
- Confirm no unexpected cost or usage spikes.
- Record the release.

### Rollback

If a release causes a serious problem:

1. Identify the affected component.
2. Stop further rollout.
3. Determine whether the issue is in application code, configuration, database migration, or an external provider.
4. Roll back the affected application deployment when safe.
5. Restore or repair database state only through an approved recovery procedure.
6. Verify critical functionality.
7. Record the incident and corrective action.

Do not perform destructive database rollbacks without understanding their data impact.

---

## 17. Deployment decisions still unresolved

| Decision | Current status |
|---|---|
| Frontend hosting | Vercel proposed |
| Backend hosting provider | Unresolved |
| Backend hosting region | Unresolved |
| Database provider | Supabase direction agreed |
| Database migration tool | Unresolved |
| Worker hosting | Unresolved |
| Queue technology | Redis + Celery proposed, not selected |
| Scheduler implementation | Unresolved |
| Monitoring provider | Sentry proposed |
| Product analytics | PostHog proposed |
| Backup retention | Unresolved |
| RPO and RTO | Unresolved |
| Production domain | Unresolved |
| CI/CD implementation | To be finalised |
| Scaling configuration | To be based on measured usage |

An unresolved choice must not silently become a permanent architecture decision through an agent's implementation.

---

## 18. Deployment acceptance criteria

Deployment infrastructure is not considered production-ready until:

- [ ] Frontend builds and deploys successfully.
- [ ] Backend builds and starts successfully.
- [ ] HTTPS is configured.
- [ ] Production environment variables are correctly configured.
- [ ] Secrets are not exposed in frontend bundles.
- [ ] Production and staging are separated.
- [ ] Authentication works correctly.
- [ ] Backend authorisation is enforced.
- [ ] Database migrations are repeatable.
- [ ] RLS policies are tested.
- [ ] Storage permissions are tested.
- [ ] Background workers recover safely.
- [ ] Critical external integrations are verified.
- [ ] Health checks work.
- [ ] Logs do not expose secrets.
- [ ] Error monitoring is operational.
- [ ] Backups are configured.
- [ ] Restoration has been tested.
- [ ] Rollback procedures are documented.
- [ ] Critical security findings are resolved.
- [ ] Production release has been reviewed and approved.

---

## 19. Implementation order

A proposed deployment implementation sequence:

1. Establish local development configuration.
2. Finalise the frontend hosting choice.
3. Select backend hosting.
4. Configure staging environments.
5. Configure production environment boundaries.
6. Implement secure environment-variable handling.
7. Configure frontend deployment.
8. Configure backend deployment.
9. Establish database migration automation.
10. Configure background workers and scheduling after selecting their infrastructure.
11. Configure monitoring and logging.
12. Establish backup and recovery procedures.
13. Implement CI/CD checks.
14. Test release and rollback procedures.
15. Complete production security review.
16. Conduct production-readiness verification.

The order may change as implementation dependencies become clearer.

---

## 20. Next document

**Next:** `11-development-workflow.md`

That document defines how PostKore will be developed, reviewed, tested, documented, and maintained, including the responsibilities of the product owner and AI coding agents.
