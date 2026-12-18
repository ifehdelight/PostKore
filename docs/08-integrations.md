
# 08 — Integrations Architecture

**Product:** PostKore  
**Document status:** Reconstructed working architecture specification  
**Last updated:** 13 December 2026  
**Source of truth:** This document, together with the Project Blueprint, Backend Architecture, API Contracts, AI Engine, and Security & Privacy specifications.

> **Document history:** This is a reconstructed specification based on the integration decisions recorded in PostKore's existing architecture documents and previous planning. It is not claimed to be a word-for-word copy of a missing original. Provider capabilities, permissions, and API restrictions must be verified against current official documentation before implementation.

---

## 1. Purpose

This document defines how PostKore connects to external platforms and services.

It establishes:

- Supported social-platform integrations.
- Developer-platform integrations.
- Google Drive media import.
- OAuth connection architecture.
- Provider adapter responsibilities.
- Account selection and permission management.
- Publishing and content synchronization boundaries.
- Analytics retrieval.
- Integration health and reconnection.
- Background processing.
- Error handling and provider limitations.
- Integration testing and acceptance criteria.

The objective is to give PostKore one consistent integration architecture without pretending that every external provider offers identical capabilities.

---

## 2. Integration Principles

PostKore must follow these principles:

1. All external integrations are managed through the backend.
2. Provider-specific behaviour is isolated behind adapters.
3. OAuth credentials remain backend-only.
4. Request only the permissions required for the feature.
5. Users explicitly connect and authorise their accounts.
6. Users can inspect and disconnect their integrations.
7. Provider capabilities must be verified before being advertised.
8. Unsupported operations must not appear as available features.
9. External API failures must not corrupt internal application data.
10. Provider rate limits must be respected.
11. Integration operations must be observable and recoverable.
12. GitHub and GitLab remain read-only sources.
13. Google Drive remains a media-import source.
14. Social publishing requires explicit user approval.
15. Integration behaviour must not bypass PostKore's security architecture.

---

## 3. Integration Categories

PostKore has three integration categories.

### 3.1 Social platforms

These integrations support social-content workflows, subject to each provider's actual API capabilities.

- X
- LinkedIn
- Facebook Pages
- Instagram Professional accounts
- Threads

Potential capabilities include:
- Account connection.
- Destination account selection.
- Content publishing.
- Publishing status retrieval.
- Available analytics retrieval.
- Account permission management.

Not every capability is guaranteed on every platform.

### 3.2 Developer integrations

These integrations provide context that can help users discover meaningful content ideas from their development activity.

- GitHub
- GitLab

**Confirmed restriction:** Both are read-only sources.

Potential information includes:
- Public repository information.
- Repository descriptions.
- Commits.
- Releases.
- Pull requests or merge requests.
- Issues.
- Relevant contribution activity.

They are not publishing destinations.

They must not expose repository write operations.

### 3.3 Media-import integration

- Google Drive

Google Drive allows users to import selected media into PostKore.

It is not a social publishing destination.

Imported media is copied into PostKore's own storage so the asset remains available if the original Drive file changes or is removed.

---

## 4. High-Level Integration Architecture

```text
                  POSTKORE FRONTEND
                          |
                          v
                   FASTAPI BACKEND
                          |
                          v
                  INTEGRATION MODULE
                          |
        +-----------------+------------------+
        |                 |                  |
        v                 v                  v
  Social Adapters   Developer Adapters   Media Import
        |                 |                  |
        v                 v                  v
       X               GitHub             Google Drive
       LinkedIn        GitLab
       Facebook
       Instagram
       Threads
        |
        v
  EXTERNAL PROVIDER APIs
```

This is a logical architecture. Each adapter is an internal module initially, not necessarily a separate service.

### Responsibilities

**Frontend**
- Display connected accounts.
- Start connection flows.
- Display permissions and connection status.
- Allow destination selection.
- Present publishing and analytics results.
- Provide disconnect and reconnection actions.

**FastAPI backend**
- Authenticate users.
- Authorise integration operations.
- Manage OAuth flows.
- Protect credentials.
- Coordinate provider requests.
- Enforce provider-specific capability restrictions.
- Record integration state.
- Handle retries and background jobs.

**Integration adapters**
- Translate PostKore's internal requests into provider-specific API calls.
- Translate provider responses into consistent internal results.
- Handle provider-specific errors.
- Apply provider-specific limits and rules.

**External providers**
- Authenticate and authorise access.
- Expose their supported APIs.
- Enforce their own permissions, policies, and rate limits.

---

## 5. Integration Module Structure

### Proposed backend organisation

```text
app/
├── integrations/
│   ├── base/
│   │   ├── adapter.py
│   │   ├── capabilities.py
│   │   ├── exceptions.py
│   │   ├── models.py
│   │   └── registry.py
│   │
│   ├── oauth/
│   │   ├── manager.py
│   │   ├── state.py
│   │   ├── callbacks.py
│   │   └── token_service.py
│   │
│   ├── social/
│   │   ├── x/
│   │   ├── linkedin/
│   │   ├── facebook/
│   │   ├── instagram/
│   │   └── threads/
│   │
│   ├── developer/
│   │   ├── github/
│   │   └── gitlab/
│   │
│   ├── media/
│   │   └── google_drive/
│   │
│   ├── services/
│   │   ├── connection_service.py
│   │   ├── account_service.py
│   │   ├── capability_service.py
│   │   └── sync_service.py
│   │
│   └── tasks/
│       ├── refresh_tokens.py
│       ├── sync_accounts.py
│       └── retrieve_metrics.py
│
└── ...
```

This is a proposed logical structure. Exact file names may change during implementation, but responsibilities must remain separated.

### Separation rules

- OAuth logic must not be duplicated in every provider adapter.
- Provider-specific API calls must remain inside their adapters.
- Posts must not directly contain provider authentication logic.
- Publishing orchestration must not be responsible for storing OAuth secrets.
- Analytics must not bypass the integration layer.
- AI generation must not directly call social publishing APIs.

---

## 6. Provider Adapter Contract

Every provider adapter should follow a consistent internal interface.

### Proposed responsibilities

An adapter may expose operations such as:

- Begin connection.
- Complete connection.
- Retrieve authorised accounts.
- Retrieve available capabilities.
- Validate required permissions.
- Refresh credentials where supported.
- Retrieve content metrics where supported.
- Publish content where supported.
- Retrieve publishing status where supported.
- Disconnect or revoke access where supported.

### Capability-based design

PostKore must not assume that every adapter implements every operation.

Each adapter should expose its supported capabilities.

Conceptually:

```python
class IntegrationCapabilities:
    can_read_profile: bool
    can_read_accounts: bool
    can_publish_text: bool
    can_publish_media: bool
    can_schedule: bool
    can_read_analytics: bool
    is_read_only: bool
```

This is an illustrative internal contract, not a final implementation.

The final model may need more detailed capability definitions, such as media types, post formats, account eligibility, and platform-specific restrictions.

### Capability rules

- An unsupported operation must be rejected by the backend.
- The frontend must receive accurate capability information.
- A provider must not be marked as fully connected if required permissions are missing.
- Capability changes must be reflected when provider access changes.
- Read-only integrations must never expose write operations.

---

## 7. OAuth Connection Architecture

### 7.1 General connection flow

```text
User selects Connect
        |
        v
Frontend requests connection
        |
        v
FastAPI authenticates user
        |
        v
Backend creates OAuth state
        |
        v
User redirected to provider
        |
        v
User reviews permissions
        |
        v
Provider redirects to callback
        |
        v
Backend validates state
        |
        v
Backend exchanges authorisation code
        |
        v
Backend retrieves authorised account
        |
        v
Tokens encrypted and stored
        |
        v
Integration connection recorded
        |
        v
Frontend displays connection status
```

### 7.2 OAuth security requirements

- Use official provider OAuth flows.
- Validate OAuth state.
- Use secure callback handling.
- Validate redirect destinations.
- Protect client secrets.
- Do not expose tokens to the frontend.
- Request minimum necessary permissions.
- Handle denied permissions.
- Handle expired authorisation codes.
- Handle cancelled connections.
- Avoid duplicate integration records.

### 7.3 Token storage

**Confirmed decision:** OAuth tokens are encrypted at the application level before storage in PostgreSQL.

Encryption keys are stored separately in an external secret manager.

The integration layer must use the authorised backend token service to encrypt and decrypt credentials.

### 7.4 Refresh behaviour

Where a provider supports refresh tokens:

- Refresh before an operation when the token is expired or nearing expiry.
- Handle refresh failures.
- Store replacement credentials securely.
- Prevent concurrent refresh operations from corrupting token state.
- Mark the connection as requiring reconnection when recovery is impossible.

Do not assume every provider issues refresh tokens or uses the same expiry behaviour.

### 7.5 Permission changes

If a provider requires additional permissions for a new feature:

- Explain why the permission is needed.
- Request the additional scope through an appropriate authorisation flow.
- Do not silently expand permissions.
- Preserve existing functionality when possible if the user declines.

---

## 8. Social Platform Integrations

The following platforms are part of the planned social integration scope.

Actual publishing, analytics, account eligibility, and media capabilities must be verified individually.

### 8.1 X

**Purpose:** Social content management and publishing.

Potential functionality:
- Connect an authorised X account.
- Retrieve available account information.
- Create and publish supported post formats.
- Support thread workflows where provider capabilities allow.
- Retrieve available post metrics.
- Display publishing status.

Requirements:
- Respect X API access and usage restrictions.
- Validate post length and supported content format.
- Handle media upload requirements.
- Handle provider rate limits.
- Distinguish an accepted request from confirmed publication.

Do not assume all X API functionality is available under every access tier.

### 8.2 LinkedIn

**Purpose:** Professional content creation and publishing.

Potential functionality:
- Connect an eligible LinkedIn account.
- Select an authorised publishing destination.
- Publish supported content formats.
- Retrieve available post metrics.
- Display publication status.

Requirements:
- Respect LinkedIn's authorisation and product-access requirements.
- Distinguish personal-profile permissions from organisation-page permissions.
- Request only the scopes required by the intended feature.
- Validate the destination account before publishing.
- Handle organisation access restrictions.

Personal profiles and organisation pages must not be treated as interchangeable destinations.

### 8.3 Facebook Pages

**Purpose:** Manage supported Facebook Page content.

Potential functionality:
- Connect an authorised Facebook account.
- Retrieve accessible Pages.
- Allow the user to select a Page.
- Publish supported Page content.
- Retrieve available Page and post metrics.

Requirements:
- Respect Meta's app review and permission requirements.
- Use the correct Page access permissions.
- Verify that the user has the required Page role or access.
- Handle expired or revoked access.
- Distinguish Page publishing from personal-profile activity.

**Initial destination:** Facebook Pages.

Personal Facebook profile publishing is not assumed to be supported.

### 8.4 Instagram Professional Accounts

**Purpose:** Manage supported Instagram Business and Creator account content.

Potential functionality:
- Connect an eligible Instagram Professional account.
- Identify the authorised account.
- Publish supported media formats.
- Retrieve available metrics.
- Display publication status.

Requirements:
- Support Business and Creator account eligibility as allowed by the selected API flow.
- Respect account-linking requirements.
- Validate media format and publishing requirements.
- Handle media-processing and publishing states.
- Distinguish supported post types from unsupported ones.

Do not assume that every Instagram feature available in the consumer application is exposed through the API.

### 8.5 Threads

**Purpose:** Manage supported Threads content.

Potential functionality:
- Connect an eligible Threads account.
- Publish supported text and media content.
- Retrieve available post information.
- Retrieve available metrics.

Requirements:
- Use the official Threads API.
- Respect account eligibility and permission requirements.
- Validate content format.
- Handle provider-specific publishing workflows.
- Respect rate limits and available metrics.

Do not assume that Threads supports every X-style publishing or analytics operation.

---

## 9. Developer Integrations

### 9.1 Purpose

Developer integrations allow PostKore to understand relevant development activity and suggest meaningful content ideas.

They provide context for the user.

They are not publishing destinations.

### 9.2 GitHub

**Confirmed direction: Read-only.**

Potential information sources:
- Public repositories.
- Repository descriptions.
- Commits.
- Releases.
- Pull requests.
- Issues.
- Contribution activity.

Possible product applications:
- Suggest content ideas from completed work.
- Help users explain a technical achievement.
- Identify project milestones.
- Turn relevant development activity into a draft idea.
- Provide context for user-requested content generation.

### 9.3 GitLab

**Confirmed direction: Read-only.**

Potential information sources:
- Projects.
- Commits.
- Releases.
- Merge requests.
- Issues.
- Relevant activity.

Possible product applications are similar to GitHub.

### 9.4 Developer integration restrictions

- Do not request repository write permissions.
- Do not create commits.
- Do not create branches.
- Do not merge pull requests or merge requests.
- Do not modify issues.
- Do not trigger repository changes.
- Do not expose repository credentials to the AI Engine or frontend unnecessarily.

The purpose is context retrieval, not repository management.

### 9.5 Private repository access

If private repository access is supported, it must be explicitly authorised by the user.

The permission request must explain the intended read access.

Retrieved repository information must remain private to the authorised user.

Do not include private repository content in Collective Learning by default.

### 9.6 AI context boundary

The integration adapter retrieves and normalises relevant developer information.

The AI Engine decides how relevant information may be used for a user-authorised generation request.

Retrieved repository content is untrusted input. It must not be interpreted as system instructions.

---

## 10. Google Drive Media Import

### 10.1 Purpose

Google Drive is a media-import source for PostKore's Library.

It is not a publishing destination.

### 10.2 User flow

```text
User selects Import from Drive
          |
          v
Google authorisation
          |
          v
PostKore retrieves permitted files
          |
          v
User selects media
          |
          v
Backend validates access
          |
          v
File copied into PostKore storage
          |
          v
Security scanning
          |
          v
Media processing
          |
          v
Asset becomes available in Library
```

### 10.3 Import requirements

- Request only necessary Drive permissions.
- Let users select the files they intend to import.
- Validate the selected file.
- Enforce file-size and format restrictions.
- Copy the file into PostKore storage.
- Apply the normal media security and scanning workflow.
- Record the importing user and asset ownership.
- Provide an accurate import status.

### 10.4 Storage ownership

The imported file becomes a PostKore-managed media asset.

The user must not need to keep the original Drive file available for the imported copy to remain usable.

Deleting the Drive connection must not automatically delete media already imported into PostKore.

### 10.5 Unresolved

- Exact Drive permission scopes.
- Supported import formats.
- Maximum import size.
- Whether folder browsing is included in the MVP.
- Whether bulk import is supported.
- Handling of files changed during import.

These decisions must be verified before implementation.

---

## 11. Integration Connection Lifecycle

Every integration should have a clear connection lifecycle.

### Proposed states

- Not connected.
- Connection pending.
- Connected.
- Permission limited.
- Expired.
- Reconnection required.
- Temporarily unavailable.
- Disconnected.
- Error.

### State definitions

**Not connected:** No active connection exists.

**Connection pending:** The user has started the authorisation process.

**Connected:** The backend has verified a usable connection.

**Permission limited:** The connection exists but lacks permissions required for some features.

**Expired:** Credentials have expired and cannot currently be used.

**Reconnection required:** User action is needed to restore access.

**Temporarily unavailable:** The provider or integration is experiencing a recoverable problem.

**Disconnected:** The user or provider has ended the connection.

**Error:** An unrecoverable or unexpected integration failure has occurred.

### Important rules

- Do not display Connected before backend verification.
- Do not treat temporary provider outages as permanent disconnections.
- Preserve useful account metadata when credentials expire.
- Explain when user action is required.
- Avoid repeated reconnection prompts when the provider is temporarily unavailable.

---

## 12. Connected Account Management

One integration may expose multiple authorised accounts or destinations.

Examples:
- Multiple Facebook Pages.
- Different LinkedIn destinations.
- Multiple eligible social accounts.

The backend must distinguish:

1. The provider connection.
2. The authorised provider identity.
3. The individual destination account.
4. The permissions available for that destination.

### Account selection requirements

- Show only accounts the user is authorised to access.
- Allow the user to select the intended destination.
- Store the relationship between the connection and destination.
- Revalidate destination access before sensitive operations where necessary.
- Handle accounts that become unavailable.
- Do not substitute another destination silently.

A connected provider does not automatically mean every account available to that provider is authorised for PostKore operations.

---

## 13. Publishing Integration Boundary

Publishing is coordinated by PostKore's publishing module.

The integration adapter performs provider-specific operations.

### Publishing flow

```text
User creates content
        |
        v
User selects destination
        |
        v
Backend validates ownership
        |
        v
Backend validates capability
        |
        v
Backend validates permissions
        |
        v
User approves content
        |
        v
Publishing job created
        |
        v
Provider adapter called
        |
        v
Provider response processed
        |
        v
Publishing status recorded
        |
        v
Frontend receives status
```

### Publishing requirements

- User approval is required.
- The exact approved content version must be identifiable.
- The destination account must be verified.
- Required media must be available.
- Platform constraints must be validated.
- Duplicate publishing must be prevented where possible.
- Provider responses must be recorded.
- The user must receive an accurate outcome.

### Important distinction

A successful API request does not always mean a post is publicly visible.

The application must distinguish:
- Request accepted.
- Processing.
- Published and confirmed.
- Failed.
- Outcome uncertain.

If a timeout occurs after a publishing request, PostKore must investigate the outcome before retrying blindly.

### Scheduling

Scheduling is a PostKore responsibility.

The backend creates and manages scheduled jobs and invokes the provider adapter at the appropriate time.

Do not assume the provider offers native scheduling.

Provider-specific scheduled publishing capabilities must be verified separately.

---

## 14. Analytics Integration Boundary

Analytics is retrieved through provider adapters and normalised by the analytics module.

### Potential metrics

Depending on provider support:
- Impressions.
- Reach.
- Likes or reactions.
- Comments.
- Shares or reposts.
- Clicks.
- Engagement measures.
- Available audience metrics.

### Requirements

- Retrieve only metrics actually supplied or supported by the provider.
- Preserve provider-specific meaning.
- Avoid treating different platform metrics as identical.
- Record when data was retrieved.
- Track freshness.
- Handle unavailable metrics.
- Handle delayed provider data.
- Respect provider access restrictions.

### Data freshness

Analytics responses should include metadata such as:

- Last updated timestamp.
- Provider.
- Metric availability.
- Freshness status.

A metric that is unavailable must not be displayed as zero.

A delayed metric must not be presented as real-time data.

### Normalisation

PostKore may provide a common analytics interface while retaining provider-specific metric names and definitions.

Do not discard useful platform-specific meaning merely to make every provider look identical.

---

## 15. Background Synchronisation and Jobs

Some integration operations should not block normal user requests.

Potential background tasks:

- Account synchronisation.
- Token refresh.
- Analytics retrieval.
- Publishing jobs.
- Provider status checks.
- Media imports.
- Retry and reconciliation tasks.

### Job requirements

Every important job should have:

- A unique job identifier.
- An associated user or integration where applicable.
- A job type.
- A status.
- Creation and update timestamps.
- Retry information.
- A recorded outcome.

### Job states

- Pending.
- Running.
- Completed.
- Failed.
- Retry scheduled.
- Cancelled.

### Reliability requirements

- Use idempotency where appropriate.
- Bound retries.
- Apply backoff for temporary provider failures.
- Respect provider rate limits.
- Prevent concurrent operations from corrupting integration state.
- Preserve enough information to investigate failures.
- Avoid retrying permanent permission or validation errors.

### Queue technology

The backend architecture allows background processing.

The exact queue and worker technology remains unresolved and must be selected based on actual operational requirements.

---

## 16. Rate Limits and Provider Constraints

Each provider has its own API limits and restrictions.

PostKore must not assume a single rate-limit policy works for every integration.

### Requirements

- Respect provider rate limits.
- Interpret provider rate-limit responses.
- Track relevant usage.
- Apply provider-specific retry behaviour.
- Avoid unnecessary polling.
- Cache stable information where appropriate.
- Avoid duplicate requests.
- Prioritise user-facing operations over low-priority background refreshes where appropriate.

### Provider capability registry

Maintain a central representation of provider capabilities and restrictions.

It should describe, where verified:
- Supported operations.
- Required permissions.
- Supported account types.
- Supported media formats.
- Rate-limit behaviour.
- API access requirements.
- Known limitations.
- Last verification date.

This information must not be invented or assumed from another provider.

---

## 17. Error Handling

Integration errors should be translated into consistent internal error categories.

### Potential categories

- Authentication failure.
- Permission denied.
- Token expired.
- Account unavailable.
- Provider rate limited.
- Provider temporarily unavailable.
- Unsupported operation.
- Invalid content.
- Invalid media.
- Provider validation failure.
- Network timeout.
- Unknown provider error.

### Error-handling rules

- Preserve the original user content.
- Do not expose provider credentials.
- Return understandable messages.
- Record diagnostic information safely.
- Retry only recoverable failures.
- Avoid duplicate publishing or importing.
- Provide reconnection guidance when necessary.
- Distinguish provider errors from PostKore errors.

### Error translation

Provider-specific errors should be translated into PostKore's internal error model.

The frontend should not need to understand every provider's raw error format.

Detailed provider diagnostics may remain in protected backend logs.

---

## 18. Integration Data and Ownership

Integration records must belong to the authenticated PostKore user.

The data model will likely require logical records for:

- Provider.
- Integration connection.
- Authorised identity.
- Destination account.
- Granted permissions.
- Encrypted credentials.
- Connection state.
- Last successful synchronisation.
- Last error.
- Provider metadata.

This is a conceptual data model, not a final database schema.

### Ownership rules

- Users can access only their own integration records.
- Users cannot retrieve another user's credentials.
- Destination accounts must be associated with the correct connection.
- OAuth tokens must be encrypted.
- RLS and backend authorisation must enforce ownership.
- Disconnecting an integration must not affect another user's connection.

### Data minimisation

Store only provider data required for the product.

Do not mirror entire external accounts without a defined product need.

---

## 19. Disconnecting Integrations

Users must be able to disconnect integrations.

### Expected flow

1. User selects Disconnect.
2. Frontend requests the operation.
3. Backend verifies ownership.
4. Backend disables new operations using the connection.
5. Backend revokes provider access where supported.
6. Stored credentials are deleted or invalidated.
7. Related jobs are cancelled or safely handled.
8. Connection state is updated.
9. Frontend receives the confirmed result.

### Important distinctions

Disconnecting an integration does not necessarily delete:
- Posts already published externally.
- Media already imported into PostKore.
- Historical analytics already stored.
- Content drafts created using the integration.

The application must explain what disconnecting actually affects.

If revocation is unsupported or fails, report the limitation accurately and protect the stored credentials.

---

## 20. Provider Verification and Documentation

External platform capabilities change.

Before implementing or advertising a provider feature, verify:

- Official API documentation.
- OAuth requirements.
- Account eligibility.
- Required scopes.
- App review requirements.
- Publishing permissions.
- Media requirements.
- Analytics availability.
- Rate limits.
- API pricing or access-tier requirements.
- Data-retention restrictions.
- Relevant developer policies.

### Verification records

For each provider, maintain:

- Documentation reference.
- Verification date.
- Verified capabilities.
- Required permissions.
- Known limitations.
- Unresolved questions.
- Implementation status.

Do not rely exclusively on old tutorials, third-party examples, or assumptions based on consumer-app functionality.

---

## 21. Testing Strategy

### 21.1 Adapter tests

Each adapter must be tested independently.

Verify:
- Request construction.
- Response normalisation.
- Capability reporting.
- Error translation.
- Permission handling.
- Rate-limit handling.
- Token expiry behaviour.

### 21.2 OAuth tests

Verify:
- State validation.
- Callback validation.
- Authorisation-code handling.
- Token encryption.
- Token refresh.
- Expired credentials.
- Denied permissions.
- Duplicate callbacks.

### 21.3 Ownership tests

Verify:
- User A cannot access User B's integration.
- User A cannot disconnect User B's integration.
- User A cannot use User B's destination account.
- Provider credentials never appear in frontend responses.

### 21.4 Publishing tests

Verify:
- Unsupported operations are rejected.
- Approval is required.
- Correct destination is used.
- Platform validation runs.
- Duplicate requests are handled.
- Uncertain outcomes are reconciled safely.

### 21.5 Developer integration tests

Verify:
- GitHub access is read-only.
- GitLab access is read-only.
- No repository write operations are exposed.
- Retrieved content is scoped to the authorised user.
- External repository content is treated as untrusted input.

### 21.6 Google Drive tests

Verify:
- User authorisation.
- File selection.
- Import validation.
- File copying.
- Storage ownership.
- Security scanning.
- Import failure handling.
- Imported media remains available after disconnecting Drive.

### 21.7 Provider sandbox testing

Where a provider offers a suitable development or sandbox environment, use it before production integration.

Production credentials and real user accounts must not be used casually during development.

---

## 22. Implementation Order

The following is the proposed implementation sequence.

### Stage 1 — Integration foundation

- Define the common adapter contract.
- Define integration capability representation.
- Implement integration ownership.
- Implement OAuth state management.
- Implement encrypted token storage.
- Implement connection lifecycle.

### Stage 2 — Initial social integrations

Implement each provider independently.

For each provider:
- Verify official API capabilities.
- Confirm scopes and eligibility.
- Implement connection.
- Retrieve authorised destinations.
- Implement supported operations.
- Handle errors.
- Add tests.

Do not assume that one provider's adapter can simply be copied for another.

### Stage 3 — Developer integrations

- GitHub read-only integration.
- GitLab read-only integration.
- Relevant repository context retrieval.
- AI context boundary.
- Privacy and permission testing.

### Stage 4 — Media import

- Google Drive connection.
- File selection.
- Secure import.
- Copy to Supabase Storage.
- Media validation and scanning.
- Import status handling.

### Stage 5 — Analytics and reliability

- Provider-specific metrics.
- Normalised analytics responses.
- Background synchronisation.
- Retry and reconciliation.
- Monitoring.
- Integration health management.

Each stage must be implemented incrementally, tested, and reviewed before moving forward.

---

## 23. Unresolved Integration Decisions

| Decision | Status |
|---|---|
| Exact provider API versions | External verification |
| X API access tier and capabilities | External verification |
| LinkedIn product access and permissions | External verification |
| Facebook Page permissions and app review | External verification |
| Instagram account eligibility and publishing formats | External verification |
| Threads API capabilities | External verification |
| GitHub OAuth scopes and private repository access | External verification |
| GitLab OAuth scopes and private project access | External verification |
| Google Drive OAuth scopes | External verification |
| Provider-specific rate-limit configuration | Unresolved |
| Exact supported media formats | Unresolved |
| Background queue technology | Unresolved |
| Analytics normalisation model | Unresolved |
| Provider sandbox availability | External verification |
| Integration monitoring implementation | Unresolved |
| Provider-specific reconnection policy | Unresolved |

Unresolved decisions must be verified or approved before the relevant feature is implemented.

---

## 24. Integration Acceptance Criteria

The integration system is not complete merely because an OAuth connection succeeds.

Verify that:

- All supported providers use the shared integration architecture.
- Provider-specific logic is isolated in adapters.
- OAuth flows validate their security parameters.
- Credentials are encrypted before storage.
- Tokens never reach the frontend.
- Users can view their own connected integrations.
- Users can select authorised destination accounts.
- Permissions are least-privilege.
- Unsupported capabilities are not exposed.
- GitHub and GitLab remain read-only.
- Google Drive imports are copied into PostKore storage.
- Social publishing requires explicit user approval.
- Publishing outcomes are recorded accurately.
- Analytics reflects actual provider data.
- Rate limits and retries are handled safely.
- Disconnect operations protect credentials and account ownership.
- Integration failures do not destroy user content.
- Automated tests cover security, permissions, provider errors, and normal operation.
- Provider capabilities are verified against current official documentation.

---

## 25. Related Documents

This document must remain consistent with:

- `01-project-blueprint.md`
- `02-design-system.md`
- `03-frontend-specification.md`
- `04-backend-architecture.md`
- `05-api-contracts.md`
- `06-ai-engine.md`
- `07-security-privacy.md`

The Backend Architecture defines where the integration module belongs.

The API Contracts define how the frontend communicates with it.

The Security & Privacy document defines how credentials and user data are protected.

The AI Engine defines how authorised external context may be used during generation.

The integration architecture must not bypass any of these boundaries.

---

## 26. Next Document

**Next:** `09-monetization.md`

That document will define PostKore's subscription structure, plans, AI usage allowances, billing architecture, payment lifecycle, entitlements, and monetization rules.
