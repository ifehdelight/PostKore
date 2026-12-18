
# 07 — Security & Privacy

**Product:** PostKore  
**Document status:** Reconstructed working architecture specification  
**Last updated:** 13 December 2026  
**Source of truth:** This document, together with the Project Blueprint, Backend Architecture, API Contracts, AI Engine Architecture, and approved product decisions.

> **Document history:** This specification reconstructs the security and privacy requirements established during PostKore planning. It is not claimed to be a word-for-word copy of the missing original document. Existing confirmed decisions are preserved, while unresolved implementation details are explicitly identified.

---

## 1. Purpose

This document defines the security, privacy, data protection, and operational security requirements for PostKore.

It covers:

- Authentication and account security.
- Authorisation and resource ownership.
- Database security and user isolation.
- OAuth and external integration security.
- Encryption and secret management.
- Media and file storage security.
- API and request protection.
- Webhook security.
- Privacy, consent, and learning controls.
- Data access, export, and deletion.
- Audit logging and monitoring.
- Incident response.
- Security testing and launch requirements.

Security and privacy are foundational product requirements. They must not be postponed until after the main application has been built.

### Decision labels

- **Confirmed:** A direction already agreed during product planning.
- **Proposed:** A recommended implementation approach that requires validation or approval.
- **Unresolved:** A decision that must be made before the affected implementation.
- **External verification:** A requirement that depends on current provider documentation, capabilities, or contractual terms.

---

## 2. Core Security Principles

PostKore must follow these principles:

1. Security is part of the architecture, not an optional enhancement.
2. Every user-owned resource must have enforceable ownership boundaries.
3. Authentication and authorisation are separate responsibilities.
4. The backend is responsible for enforcing permissions.
5. Frontend restrictions are not security controls.
6. External OAuth tokens must never be exposed to the frontend.
7. Secrets must never be hardcoded or committed to source control.
8. Sensitive credentials must be encrypted and access-controlled.
9. User data must remain isolated between accounts.
10. Learning data must follow its specific consent and privacy rules.
11. Collect only information necessary for a defined product purpose.
12. Users must have meaningful controls over their information.
13. Security-sensitive actions must be recorded appropriately.
14. Security failures must fail safely.
15. Security controls must be tested rather than assumed to work.

---

## 3. Authentication Architecture

### 3.1 Initial authentication provider

**Confirmed direction: Supabase Auth.**

PostKore will initially use Supabase Auth for authentication.

However, the application must retain its own identity and authorisation architecture rather than becoming tightly coupled to one authentication provider.

The backend should use an internal authentication abstraction so that another provider or an unconventional future login flow can be introduced without rewriting the entire application.

### 3.2 Authentication flow

The general authentication flow is:

```text
User
 |
 v
PostKore Frontend
 |
 v
Supabase Auth
 |
 v
Authentication result / JWT
 |
 v
FastAPI Backend
 |
 v
JWT verification
 |
 v
Resolve internal user identity
 |
 v
Resource-level authorisation
 |
 v
Protected application operation
```

### 3.3 Authentication requirements

The initial system must support:

- Account registration.
- Email verification.
- Login.
- Logout.
- Secure password reset.
- Account recovery.
- Session management.
- Appropriate authentication error handling.

Email verification is required before access to the main workspace.

The system must not treat an unverified registration as a fully activated account.

### 3.4 JWT verification

FastAPI must independently verify authentication tokens on protected requests.

Verification must include the applicable:

- Token signature.
- Issuer.
- Audience.
- Expiration.
- Validity and required claims.

The backend must use trusted verification configuration and must not accept an arbitrary token merely because it contains a user ID.

A valid identity token proves an authenticated identity. It does not automatically grant access to every resource.

### 3.5 Session and device management

**Confirmed direction:** PostKore should provide application-level session and device management, subject to verification of Supabase Auth capabilities.

Potential controls:

- View active sessions or devices.
- Sign out of the current session.
- Revoke other sessions where supported.
- Review recent account-security activity.
- Require reauthentication for sensitive operations where appropriate.

Do not display controls that the backend or authentication provider cannot actually enforce.

---

## 4. Authorisation and Access Control

Authentication answers:

**Who is making this request?**

Authorisation answers:

**Is this user allowed to perform this action on this resource?**

PostKore must implement both.

### 4.1 Backend-owned authorisation

FastAPI is responsible for application-level permission enforcement.

Every protected operation must verify:

- The authenticated user.
- The requested resource.
- The resource owner.
- The requested action.
- Any relevant role, permission, or subscription restriction.

A frontend-hidden button does not prevent an unauthorised API request.

### 4.2 Resource ownership

User-owned resources include:

- Posts and drafts.
- Media assets.
- AI Persona records.
- Persona memories.
- Connected social accounts.
- OAuth credentials.
- Campaigns.
- Analytics records.
- User settings.
- Learning events.
- Subscription-related records where applicable.

The backend must derive the user's identity from the verified authentication context.

It must not trust a user ID supplied by the frontend as proof of ownership.

### 4.3 Least privilege

Grant only the permissions necessary for a specific operation.

Examples:

- A media operation should not receive unrestricted access to account credentials.
- An AI generation operation should not be able to publish content.
- A read-only developer integration must not receive publishing permissions.
- A background worker should receive only the permissions needed for its assigned job.

### 4.4 Deny by default

If ownership or permission cannot be established, deny the operation.

Avoid permissive fallbacks when authentication, authorisation, or ownership checks fail.

---

## 5. Database Security and User Isolation

### 5.1 Database direction

**Confirmed working direction: PostgreSQL through Supabase.**

PostgreSQL is the primary relational database.

The database must enforce user isolation independently of frontend behaviour.

### 5.2 Row-Level Security

**Confirmed requirement: PostgreSQL Row-Level Security (RLS).**

Every user-owned table must have appropriate RLS policies.

RLS must prevent one user from reading, modifying, or deleting another user's records.

The policy must cover the relevant operations:

- SELECT.
- INSERT.
- UPDATE.
- DELETE.

Policies must account for ownership and any legitimate shared-resource model introduced later.

### 5.3 Independent backend checks

RLS is not a replacement for backend authorisation.

FastAPI must also verify resource ownership and permissions.

The two layers provide independent protection:

```text
Incoming request
      |
      v
FastAPI authentication
      |
      v
Backend authorisation
      |
      v
PostgreSQL query
      |
      v
RLS policy enforcement
      |
      v
Authorised result
```

### 5.4 Service-role access

Supabase service-role credentials bypass normal RLS protections.

Therefore:

- Service-role keys must remain backend-only.
- They must never appear in frontend bundles.
- They must not be sent to ordinary users.
- Their use must be restricted to justified backend operations.
- Operations using privileged access must perform explicit ownership checks.
- Access must be limited to trusted backend components.

### 5.5 Database credentials

- Use separate credentials for development, staging, and production.
- Never commit real credentials to Git.
- Restrict database access to the required application components.
- Avoid exposing database connection strings to the browser.
- Rotate credentials through a documented process.
- Restrict administrative access.

### 5.6 Testing isolation

Automated tests must verify that:

- User A cannot retrieve User B's records.
- User A cannot modify User B's records.
- User A cannot delete User B's records.
- Changing a resource ID does not bypass ownership checks.
- RLS policies work under the actual application access patterns.
- Privileged backend operations enforce their own ownership rules.

---

## 6. OAuth and External Integration Security

PostKore connects to external social platforms and developer services.

These connections introduce sensitive credentials and permissions that must be protected.

### 6.1 OAuth principles

- Use the official OAuth flow supported by each provider.
- Request the minimum permissions necessary.
- Explain the permissions being requested.
- Use secure state validation to protect the OAuth flow.
- Validate callback parameters.
- Handle OAuth errors safely.
- Do not trust a callback merely because it contains an expected user ID.
- Follow provider-specific requirements.

### 6.2 Token protection

**Confirmed decision: External OAuth tokens are encrypted at the application level before storage in PostgreSQL.**

This applies to access tokens and refresh tokens where provided.

The intended architecture is:

```text
External Provider
       |
       v
OAuth callback
       |
       v
FastAPI integration module
       |
       v
Application-level encryption
       |
       v
Encrypted token stored in PostgreSQL


Encryption key
       |
       v
External secret manager
       |
       v
Authorised backend encryption service
```

Encryption keys must be stored separately from the database.

Database access alone must not expose usable external OAuth credentials.

### 6.3 Token handling requirements

- Never return access or refresh tokens to the frontend.
- Never place tokens in URLs.
- Never write tokens into application logs.
- Restrict token decryption to authorised backend operations.
- Avoid unnecessary decryption.
- Protect tokens in background jobs and worker processes.
- Handle token refresh securely.
- Handle revoked or expired credentials.
- Revoke provider access when a user disconnects an integration where supported.

### 6.4 Token lifecycle

A connected account should have a clear lifecycle:

1. User starts the connection process.
2. User authorises the requested permissions.
3. Backend validates the OAuth response.
4. Backend exchanges the authorisation code securely.
5. Tokens are encrypted.
6. Encrypted tokens are stored with the relevant account ownership.
7. Backend uses tokens when authorised operations require them.
8. Refresh or reconnection is handled when necessary.
9. User can disconnect the integration.
10. Tokens are deleted or revoked according to the provider's supported process.

### 6.5 Least-privilege scopes

Request only the permissions required by the selected integration.

For example:

- A read-only GitHub integration must not request write access.
- A read-only analytics connection must not receive unnecessary publishing permissions.
- Social publishing permissions should be requested only when required for the selected functionality.

### 6.6 Developer integrations

GitHub and GitLab integrations must respect the product's developer-only and confirmation requirements.

Their access must remain separate from ordinary social publishing permissions.

A read-only connection must remain read-only.

---

## 7. Encryption and Secret Management

### 7.1 Encryption in transit

**Confirmed requirement: HTTPS/TLS.**

All production communication involving PostKore must use HTTPS.

This includes:

- Browser-to-frontend communication.
- Frontend-to-backend API communication.
- Backend-to-database communication where supported.
- Backend-to-external-provider communication.
- Internal service communication where applicable.

Do not send sensitive credentials over unencrypted production connections.

### 7.2 Encryption at rest

**Confirmed requirement: Encryption at rest.**

Sensitive stored information must be protected using suitable encryption controls.

This includes provider-managed encryption at the infrastructure layer and additional application-level encryption for external OAuth credentials.

Application-level token encryption is required even when the database provider already offers encryption at rest.

### 7.3 Secret management

Secrets include:

- Database passwords.
- Supabase service-role keys.
- OAuth client secrets.
- Encryption keys.
- AI provider API keys.
- Payment provider credentials.
- Webhook signing secrets.
- Other privileged service credentials.

**Confirmed requirements:**

- Never hardcode real secrets.
- Never commit secrets to source control.
- Never expose backend secrets to frontend code.
- Keep production secrets separate from development and staging.
- Store encryption keys separately from encrypted database values.
- Restrict secret access to authorised backend components.
- Rotate credentials and keys through a documented process.

### 7.4 Environment configuration

Development, staging, and production must use separate credentials and configuration.

A safe `.env.example` may contain placeholder values.

A real `.env` containing secrets must not be committed.

Validate required configuration at startup and fail safely when critical security configuration is missing.

### 7.5 Key rotation

The architecture must support:

- Identifying the active encryption key.
- Introducing a replacement key.
- Re-encrypting existing data where required.
- Retiring old keys safely.
- Recovering from suspected key compromise.

The exact encryption algorithm, key-management service, rotation schedule, and recovery procedure remain implementation decisions requiring security review.

---

## 8. Media and File Storage Security

PostKore stores user media and may import media from external sources such as Google Drive.

Files must be treated as untrusted input.

### 8.1 Storage architecture

**Confirmed direction: Supabase Storage.**

Media must be stored in private storage locations.

Public access must not be enabled merely for frontend convenience.

### 8.2 Upload authorisation

Before accepting an upload, the backend must establish:

- The authenticated user.
- The user's permission to upload.
- The intended storage location.
- The applicable file restrictions.
- Any relevant usage or storage limits.

Storage paths and object metadata must preserve ownership boundaries.

### 8.3 File validation

Validate uploaded files using more than their filename or browser-provided content type.

Checks should include:

- Allowed file type.
- Actual file format.
- File size.
- File signature where appropriate.
- File metadata.
- Whether the file can be processed safely.
- Whether the file contains suspicious or disallowed content.

### 8.4 Scanning and quarantine

The agreed media-processing direction includes security scanning and quarantine.

Expected lifecycle:

```text
Upload request
      |
      v
Authorisation
      |
      v
Private storage
      |
      v
File validation
      |
      v
Security scanning
      |
      +------ Failed / suspicious
      |              |
      |              v
      |           Quarantine
      |
      +------ Passed
                     |
                     v
              Processing
                     |
                     v
               Asset ready
```

An asset must not become available for normal use before required security checks have passed.

### 8.5 Signed URLs

Use temporary signed URLs when authorised access to private media is required.

Requirements:

- URLs must have limited lifetimes.
- They must be generated only after authorisation.
- They must not be logged unnecessarily.
- They must not become permanent public links.
- Access must be scoped to the intended asset.

### 8.6 Media deletion

Deleting a post must not automatically delete its reusable media.

Deleting media used by scheduled content requires a clear warning and safe handling.

Google Drive imports are copied into PostKore storage so the imported asset remains available even if the original changes or is removed.

### 8.7 Unresolved media controls

- Exact supported file types.
- File size limits.
- Scanning provider or technology.
- Quarantine retention.
- Storage quotas.
- Backup and recovery implementation.

These must be finalised before the relevant media functionality is considered production-ready.

---

## 9. API and Request Security

Every API endpoint must be designed with security in mind.

### 9.1 Input validation

Validate all incoming data.

Do not assume frontend validation is sufficient.

Validation should cover:

- Required fields.
- Data types.
- Length limits.
- Allowed values.
- Identifier formats.
- File metadata.
- Pagination values.
- Query parameters.
- Request body size.

Reject malformed requests safely.

### 9.2 Output handling

- Return only information the requester is authorised to access.
- Avoid exposing internal implementation details.
- Do not return secrets or sensitive credentials.
- Render user-generated content safely.
- Prevent unsafe HTML or script execution.
- Treat model-generated and externally retrieved content as untrusted.

### 9.3 Rate limiting

Use rate limits at appropriate levels.

Potential dimensions:

- Per IP address.
- Per authenticated user.
- Per endpoint.
- Per integration.
- Per provider.
- Per expensive operation.

AI generation, authentication attempts, uploads, and external API operations may require different limits.

The limits must be configurable rather than scattered as unexplained hardcoded values.

### 9.4 CORS

Use strict Cross-Origin Resource Sharing configuration.

Allow only the intended application origins.

Do not use unrestricted production CORS settings.

### 9.5 CSRF

Implement CSRF protections appropriate to the authentication transport.

If browser cookies are used for authenticated requests, account for cookie security attributes and CSRF protections.

The final implementation must be based on the actual authentication architecture rather than applying unrelated controls blindly.

### 9.6 Request limits and timeouts

Apply reasonable limits to:

- Request body sizes.
- Upload sizes.
- Connection durations.
- External provider requests.
- Long-running operations.

Protect the application from resource exhaustion.

### 9.7 SSRF protection

PostKore may retrieve information from external URLs.

Server-side URL fetching must be protected against Server-Side Request Forgery (SSRF).

Controls should include:

- Restricting allowed URL schemes.
- Blocking private and internal network destinations where appropriate.
- Validating DNS resolution and redirects.
- Preventing access to cloud metadata endpoints.
- Applying outbound network restrictions.
- Limiting response sizes and timeouts.
- Revalidating redirect destinations.

Never assume that a URL supplied by a user is safe to fetch.

### 9.8 Error handling

Return safe, consistent error responses.

Do not expose:

- Stack traces.
- Internal file paths.
- Database credentials.
- Secret values.
- Provider access tokens.
- Sensitive infrastructure information.

Detailed errors should remain in appropriately protected operational logs.

---

## 10. Webhook Security

PostKore may receive webhooks from payment providers, social platforms, and other external services.

Webhook requests must be treated as untrusted until verified.

### Requirements

- Verify signatures using the correct provider secret.
- Validate the request according to provider requirements.
- Check timestamps where supported.
- Protect against replay attacks.
- Deduplicate repeated events.
- Use idempotent processing.
- Reject invalid signatures.
- Record processing outcomes.
- Avoid trusting webhook payloads as proof of unrelated permissions.

### Duplicate event handling

A provider may deliver the same event more than once.

PostKore must avoid applying the same state-changing operation repeatedly.

Use provider event identifiers and suitable idempotency records where available.

### Webhook processing

```text
Incoming webhook
       |
       v
Signature verification
       |
       v
Timestamp / replay validation
       |
       v
Event identification
       |
       v
Duplicate check
       |
       v
Payload validation
       |
       v
Authorised event processing
       |
       v
Record outcome
```

Webhook secrets must remain backend-only.

---

## 11. Publishing and External Action Protection

Publishing is a sensitive action because it changes information on an external platform.

### Requirements

- A user must explicitly approve the specific content version.
- The backend must verify ownership.
- The destination account must be authorised.
- The integration must have the necessary permissions.
- Content and media must pass relevant validation.
- Publishing operations must be idempotent where supported.
- Publishing outcomes must be recorded.
- The user must receive an accurate status.

### Approval boundary

AI generation does not equal publishing approval.

Saving a draft does not equal publishing approval.

Approving one campaign version does not approve every other version.

The backend must enforce these distinctions.

### Uncertain outcomes

A network timeout does not prove that an external platform failed to publish.

PostKore must reconcile uncertain publishing outcomes before blindly retrying.

Duplicate publication must be prevented as far as the provider's API capabilities allow.

---

## 12. Privacy Principles and Data Minimisation

PostKore must collect and process user information for clearly defined product purposes.

### Requirements

- Collect only information needed for the relevant functionality.
- Explain why important information is collected.
- Restrict access to authorised components.
- Avoid unnecessary retention.
- Protect personal information during processing.
- Do not use information for unrelated purposes without an appropriate basis and permission.
- Provide meaningful user controls.
- Document retention periods and deletion exceptions.

### Data categories

PostKore may process:

1. Account and authentication information.
2. Profile and Persona information.
3. Drafts and published content.
4. Media and uploaded files.
5. Connected account information.
6. Encrypted external OAuth credentials.
7. Analytics and performance information.
8. AI generation and usage records.
9. Personal Learning events.
10. Collective Learning eligible data.
11. Subscription and billing records.
12. Security and audit records.

Each category must have an appropriate access, retention, and deletion policy.

---

## 13. Personal Learning and Collective Learning Privacy

The AI Engine defines the learning architecture. This document defines the privacy and consent requirements.

### 13.1 Separate consent

**Confirmed decision: Personal Learning and Collective Learning have separate consent controls.**

Permission for one purpose must not automatically grant permission for the other.

### 13.2 Personal Learning

Personal Learning uses eligible information to improve the individual user's AI Persona.

Requirements:

- Process only information eligible for Personal Learning.
- Keep the data associated with its owner.
- Prevent cross-user retrieval.
- Respect the user's Personal Learning setting.
- Allow users to manage Persona memories.
- Do not turn one isolated edit into a permanent preference automatically.

When Personal Learning is turned off:

- Stop capturing new events for Personal Learning.
- Stop automatic Persona updates.
- Retain existing Persona memories unless the user separately deletes them.
- Existing Persona information may still be used for generation if the user chooses.

### 13.3 Collective Learning

Collective Learning seeks general patterns that may improve PostKore for users as a whole.

It requires its own permission and processing path.

Requirements:

- Only separately authorised data may enter the pipeline.
- Personal Persona information must never flow into Collective Learning automatically.
- Minimise and protect eligible data.
- Remove direct identifiers where appropriate.
- Exclude sensitive or ineligible information.
- Apply appropriate aggregation and privacy safeguards.
- Validate patterns before using them to change product behaviour.
- Do not expose identifiable user content to other users.

Collective observations are not universal truths and must not be treated as guaranteed outcomes.

### 13.4 Turning Collective Learning off

When a user withdraws Collective Learning permission:

- Stop new collective processing for that user immediately.
- Block or cancel eligible queued processing.
- Remove eligible data from active datasets where feasible.
- Apply the documented policy for data already incorporated into trained models.

PostKore must not promise removal from an already-trained model unless a technically and contractually supported process exists.

### 13.5 Consent records

Maintain sufficient records to establish:

- Which learning purpose was enabled.
- When permission was granted.
- When permission was withdrawn.
- Which policy or consent version applied.
- Relevant processing state.

Consent must not be inferred from ordinary use of the application.

---

## 14. User Data Access, Export, and Deletion

Users must have meaningful control over their information.

### 14.1 Data access

Users should be able to access their relevant account information and stored product data through the application.

Access must be authenticated and restricted to the correct account.

### 14.2 Data export

**Proposed requirement:** Provide a way for users to request an export of their available account data.

The export process must:

- Verify the requester.
- Include only their authorised information.
- Protect the export while it is being prepared.
- Provide temporary access to the resulting file.
- Avoid exposing other users' information.
- Apply an appropriate expiration policy.

The exact export format and scope remain unresolved.

### 14.3 Account deletion

**Confirmed direction: Account deletion must support permanent deletion, with documented retention periods and justified legal exceptions.**

The deletion workflow must coordinate relevant data across PostKore.

Potentially affected information includes:

- Account and profile data.
- Persona memories and evidence.
- Posts and drafts.
- Media and processed copies.
- Connected social accounts.
- OAuth credentials.
- Learning event records.
- Analytics records.
- Cached or derived records.
- Other user-owned product data.

### 14.4 Third-party cleanup

Account deletion must consider data held by external providers.

Where applicable:

- Disconnect integrations.
- Revoke external access.
- Delete stored tokens.
- Request deletion of eligible third-party data.
- Record cleanup outcomes.
- Handle provider limitations transparently.

PostKore cannot guarantee deletion of data held independently by a third-party provider unless that provider supports and confirms the operation.

### 14.5 Deletion workflow

```text
User requests deletion
        |
        v
Reauthentication / confirmation
        |
        v
Record deletion request
        |
        v
Disable account access
        |
        v
Identify owned data and dependencies
        |
        v
Delete or schedule eligible deletion
        |
        v
Disconnect integrations / revoke tokens
        |
        v
Process third-party cleanup
        |
        v
Apply backup retention policy
        |
        v
Record completion and exceptions
```

### 14.6 Backup retention

Backups may have a documented retention period.

Deleted data may remain in protected backups until the applicable expiry or rotation process completes.

The product must explain this accurately.

Backup retention must not become an excuse to retain deleted information indefinitely.

### 14.7 Legal and operational exceptions

Some records may require retention for legitimate legal, financial, security, or operational reasons.

Such exceptions must be documented, limited, access-controlled, and retained only for the required period.

---

## 15. Audit Logging

Audit logs help establish what happened during security-sensitive operations.

### 15.1 Events to record

Relevant events include:

- Authentication and session events.
- Account-security changes.
- Integration connection and disconnection.
- Permission or scope changes.
- Publishing actions.
- Account deletion requests.
- Consent changes.
- Administrative actions.
- Security alerts.
- Important access-control failures.

### 15.2 Log contents

Where justified, records may include:

- Event type.
- Timestamp.
- Relevant internal user identifier.
- Resource identifier.
- Request or correlation ID.
- Operation outcome.
- Actor or system component.
- Relevant security context.

### 15.3 Information that must not be logged

Never log:

- Passwords.
- Access tokens.
- Refresh tokens.
- Private keys.
- Encryption keys.
- Full API credentials.
- Sensitive authentication material.
- Full payment credentials.
- Sensitive personal content without a documented and justified need.

### 15.4 Log protection

**Confirmed requirements:**

- Restrict audit-log access.
- Protect logs from unauthorised modification.
- Define retention periods.
- Avoid unnecessary personal information.
- Alert on significant suspicious activity.

Audit records must not become an unrestricted source of sensitive user data.

---

## 16. Monitoring and Security Alerts

PostKore must monitor security-relevant behaviour.

Potential signals include:

- Repeated authentication failures.
- Unusual account access patterns.
- Suspicious permission changes.
- Unexpected token-refresh behaviour.
- Repeated authorisation failures.
- Unusual API usage.
- Abnormal upload activity.
- Repeated webhook verification failures.
- Unexpected administrative activity.
- Potential credential exposure.

Alerts must be actionable and must avoid exposing secrets.

Monitoring should provide enough information to investigate an issue without collecting unnecessary user content.

---

## 17. Incident Response

PostKore must have a documented process for responding to security incidents.

### 17.1 Incident categories

Potential incidents include:

- Credential exposure.
- Unauthorised account access.
- Cross-user data exposure.
- OAuth token compromise.
- Database access compromise.
- Storage exposure.
- Malicious file uploads.
- Webhook abuse.
- Application vulnerabilities.
- Third-party provider incidents.

### 17.2 Response process

```text
Detection
   |
   v
Initial assessment
   |
   v
Containment
   |
   v
Investigation
   |
   v
Remediation
   |
   v
Recovery
   |
   v
Review and prevention
```

### 17.3 Response responsibilities

The response process should identify:

- Who is responsible for investigation.
- Who can disable affected functionality.
- Who can rotate or revoke credentials.
- Who can isolate affected services.
- Who approves recovery.
- Who handles user and provider communication.
- Who documents the incident.

### 17.4 Incident records

Maintain appropriate records of:

- What happened.
- When it was detected.
- Affected systems and data.
- Containment actions.
- Investigation findings.
- Remediation.
- Recovery.
- Lessons learned.

### 17.5 User communication

Where an incident affects users, communication must be accurate, timely, and consistent with applicable legal requirements.

Do not claim that an incident is fully resolved before the relevant investigation and recovery work supports that conclusion.

---

## 18. Dependency and Supply-Chain Security

PostKore depends on third-party packages, frameworks, and external services.

These dependencies introduce security risks.

### Requirements

- Use maintained dependencies where possible.
- Monitor known vulnerabilities.
- Review important dependency changes.
- Remove unnecessary packages.
- Scan dependencies during development and CI.
- Keep lockfiles under source control.
- Avoid installing unknown packages without review.
- Review security-sensitive updates.
- Document important external service dependencies.

### Secret scanning

Use automated secret scanning to identify accidental credential exposure.

If a real secret is committed:

1. Treat it as compromised.
2. Revoke or rotate it.
3. Investigate possible use.
4. Remove it from active code and history where appropriate.
5. Verify that the replacement is stored safely.

Deleting a secret from the latest commit does not make an exposed credential safe again.

---

## 19. Security Testing Strategy

Security requirements must have corresponding tests.

### 19.1 Authentication tests

Verify:

- Invalid tokens are rejected.
- Expired tokens are rejected.
- Invalid signatures are rejected.
- Unverified accounts cannot access the main workspace.
- Password recovery follows the intended flow.
- Session controls behave as supported.

### 19.2 Authorisation tests

Verify:

- Users cannot access other users' resources.
- Ownership checks apply to every relevant endpoint.
- Changing resource identifiers does not bypass permissions.
- Restricted operations require the correct permissions.
- Privileged operations enforce explicit ownership checks.

### 19.3 Database tests

Verify:

- RLS policies are enabled where required.
- SELECT isolation works.
- INSERT ownership is enforced.
- UPDATE ownership is enforced.
- DELETE ownership is enforced.
- Service-role operations are restricted and independently authorised.

### 19.4 Integration tests

Verify:

- OAuth state validation.
- Callback validation.
- Token encryption before storage.
- Token decryption only in authorised backend operations.
- Tokens are not exposed through API responses.
- Disconnect and revocation behaviour.
- Refresh-token handling.

### 19.5 File security tests

Verify:

- Unauthorised uploads are rejected.
- Invalid file formats are rejected.
- File size limits are enforced.
- Suspicious files are quarantined.
- Unscanned assets cannot be used.
- Private storage remains private.
- Signed URLs expire as expected.

### 19.6 API security tests

Verify:

- Input validation.
- Rate limits.
- CORS configuration.
- CSRF protections where applicable.
- Request size limits.
- Safe error handling.
- SSRF protections.
- Timeout behaviour.

### 19.7 Webhook tests

Verify:

- Invalid signatures are rejected.
- Replay attempts are handled.
- Duplicate events are not processed repeatedly.
- Invalid payloads are rejected.
- Idempotency is enforced.

### 19.8 Privacy tests

Verify:

- Personal Learning consent is respected.
- Collective Learning consent is independently respected.
- Personal data cannot enter collective processing without the required permission.
- Consent withdrawal stops eligible future processing.
- Account deletion covers the intended data categories.
- Retention exceptions are handled according to policy.

### 19.9 Independent security testing

**Confirmed requirement:** Independent security testing and penetration testing must take place before public launch.

Automated scans are useful, but they do not prove that the application is secure.

Security testing must include actual application behaviour, access boundaries, and realistic attack scenarios.

---

## 20. Security in the Development Workflow

Security must be considered during every implementation phase.

### Coding agent responsibilities

Any coding agent working on PostKore must:

1. Read the relevant architecture documents before implementation.
2. Follow the documented authentication and authorisation boundaries.
3. Never invent shortcuts around security controls.
4. Never place secrets in source code.
5. Never expose privileged credentials to the frontend.
6. Implement ownership checks for user-owned resources.
7. Add relevant security tests.
8. Report unresolved security decisions.
9. Explain security-sensitive changes.
10. Stop and request approval before weakening a security control.

### Review responsibilities

Security-sensitive changes require careful review.

Examples include:

- Authentication changes.
- Database permission changes.
- RLS policy changes.
- OAuth implementation.
- Encryption and key management.
- File upload handling.
- Webhook processing.
- Account deletion.
- Learning consent.
- Administrative access.

A feature is not complete merely because its normal user interface works.

---

## 21. Implementation Priorities

The following order is proposed to ensure that security foundations exist before dependent product features are expanded.

### Foundation

- Supabase Auth integration.
- Internal identity abstraction.
- FastAPI JWT verification.
- Backend authorisation.
- PostgreSQL ownership model.
- RLS policies.
- Environment separation.
- Secret management.
- HTTPS configuration.

### Integration security

- OAuth state validation.
- Application-level token encryption.
- External secret management.
- Least-privilege scopes.
- Secure token refresh.
- Disconnect and revocation handling.

### Application security

- API validation.
- Rate limiting.
- CORS and CSRF configuration.
- Private media storage.
- File validation and scanning.
- Signed URLs.
- Webhook verification.
- SSRF protections.

### Privacy controls

- Learning consent.
- Data access.
- Data export.
- Account deletion.
- Third-party cleanup.
- Retention policies.
- Audit logging.

### Production readiness

- Security monitoring.
- Incident response procedures.
- Dependency scanning.
- Secret scanning.
- Automated security tests.
- Independent penetration testing.

This is a security dependency order, not permission to implement every item in one large development task.

Implementation must still follow PostKore's incremental approval workflow.

---

## 22. Unresolved Security and Privacy Decisions

The following details require further decisions or external verification.

| Decision | Status |
|---|---|
| Exact authentication abstraction implementation | Unresolved |
| Session/device management capabilities | External verification |
| Exact RLS policy design for each table | Implementation decision |
| External secret-management provider | Unresolved |
| Encryption algorithm and key lifecycle | Security implementation decision |
| Key rotation schedule | Unresolved |
| OAuth scopes per provider | External verification |
| File-scanning technology | Unresolved |
| File type and size limits | Product/platform decision |
| Media quarantine retention | Unresolved |
| API rate-limit values | Unresolved |
| CSRF implementation based on final auth transport | Unresolved |
| SSRF outbound network policy | Implementation decision |
| Audit-log storage and retention | Unresolved |
| Backup retention period | Unresolved |
| Data export format and scope | Unresolved |
| Exact deletion timeline | Unresolved |
| Legal retention exceptions | Requires legal review |
| Learning data deletion and model-data policy | Requires technical and legal validation |
| Incident response ownership and notification procedure | Unresolved |
| Independent penetration-testing provider and scope | Unresolved |

Unresolved decisions must not be silently converted into confirmed architecture.

---

## 23. Security and Privacy Acceptance Criteria

PostKore must not be considered production-ready until the applicable requirements below have been verified.

### Authentication and access

- Supabase Auth works through the internal identity boundary.
- Email verification is enforced.
- FastAPI verifies protected requests.
- Backend authorisation is enforced.
- User-owned resources cannot be accessed across accounts.
- Session controls match actual provider capabilities.

### Database and secrets

- RLS protects every user-owned table.
- Backend ownership checks exist independently.
- Service-role credentials remain backend-only.
- Secrets are not committed to source control.
- Development, staging, and production credentials are separated.
- Encryption keys are stored separately from encrypted OAuth tokens.

### Integrations

- OAuth flows validate their security parameters.
- External tokens are encrypted before database storage.
- Tokens never reach the frontend.
- Integration scopes follow least privilege.
- Disconnect and revocation behaviour is implemented appropriately.

### Media and API

- Media storage is private.
- File validation and scanning are enforced.
- Quarantined files cannot be used.
- Signed URLs are temporary.
- API validation and rate limiting are active.
- CORS and CSRF protections match the actual architecture.
- SSRF protections cover server-side URL fetching.
- Webhooks are verified and idempotent.

### Privacy

- Personal and Collective Learning have separate consent.
- Consent withdrawal is enforced.
- Personal Persona information is isolated.
- Users can manage their Persona information.
- Account deletion covers the documented data lifecycle.
- Third-party cleanup and backup retention are documented.
- Audit logs exclude sensitive credentials and unnecessary private content.

### Operations

- Security monitoring is active.
- Incident response procedures are documented.
- Dependency and secret scanning are part of development.
- Automated security tests pass.
- Independent security testing is completed before public launch.

---

## 24. Related Documents

This specification must be implemented consistently with:

- `01-project-blueprint.md`
- `02-design-system.md`
- `03-frontend-specification.md`
- `04-backend-architecture.md`
- `05-api-contracts.md`
- `06-ai-engine.md`

The security requirements in this document apply to the frontend, backend, database, AI Engine, integrations, media storage, workers, and deployment environment.

If another document appears to contradict a security requirement, do not silently choose the easier implementation. Identify the conflict and resolve it before proceeding.

---

## 25. Next Document

**Next:** `08-integrations.md`

That document will define PostKore's external platform integrations, social account connections, developer integrations, OAuth responsibilities, provider adapters, supported capabilities, and integration lifecycle.
