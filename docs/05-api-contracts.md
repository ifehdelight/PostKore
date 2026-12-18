
# 05 --- API Contracts

**Product:** PostKore\
**Document status:** Working API specification\
**Last updated:** 21 November 2026\
**Source of truth:** This Markdown document, together with the approved Project Blueprint, Design System, Frontend Specification, and Backend Architecture.

------------------------------------------------------------------------

## 1. Purpose

This document defines the communication contract between the PostKore frontend and backend.

It establishes:

- How API requests are structured.
- How authentication is applied.
- How endpoints are grouped.
- How requests and responses should behave.
- How errors are represented.
- How asynchronous operations are tracked.
- How duplicate requests are prevented.
- How API contracts are documented and tested.

This is a working contract. Endpoint names and example payloads are proposed starting points. They must be reconciled with the final database model and implemented backend before being treated as stable.

### Decision labels

- **Confirmed:** A direction already agreed.
- **Proposed:** A recommended contract or implementation approach.
- **Unresolved:** A decision that needs approval or technical validation.
- **External verification:** A requirement dependent on third-party provider behaviour.

------------------------------------------------------------------------

## 2. API design principles

1. The frontend communicates with PostKore through the backend API.
2. The frontend must not call privileged provider APIs directly.
3. The backend is authoritative for permissions, ownership, validation, plan entitlements, usage limits, and publishing.
4. Request and response formats must be predictable and documented.
5. All user-owned resources must be checked against the authenticated user.
6. Errors must be consistent and safe to display.
7. Long-running tasks should return a trackable operation or job identifier.
8. Duplicate submissions must be handled safely, especially for generation, publishing, and billing.
9. API versions must be managed deliberately.
10. OpenAPI documentation should be generated from the FastAPI implementation and kept consistent with this document.

------------------------------------------------------------------------

## 3. Base URL and versioning

### Proposed versioned API path

```text
/api/v1
```

Example:

```text
https://api.example.com/api/v1/posts
```

The example domain is a placeholder, not a selected production URL.

### Versioning rules

- Begin with `/api/v1`.
- Make compatible additions without breaking existing clients.
- Treat removal or incompatible changes as breaking changes.
- Document deprecation before removing a public contract.
- Keep frontend types aligned with the backend's OpenAPI schema.

The production API domain, deployment topology, and versioning policy for future major versions remain unresolved.

------------------------------------------------------------------------

## 4. Request conventions

### HTTP methods

| Method | Intended use |
|---|---|
| `GET` | Retrieve data |
| `POST` | Create a resource or start an operation |
| `PATCH` | Partially update a resource |
| `PUT` | Replace a resource where full replacement is intended |
| `DELETE` | Delete or disconnect a resource |

Do not use `GET` for actions that change state.

### Headers

Typical request headers:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
Accept: application/json
X-Request-ID: <unique-request-id>
Idempotency-Key: <unique-operation-key>
```

Requirements:

- `Authorization` is required for protected endpoints.
- `Content-Type` is required when sending a request body.
- `X-Request-ID` is recommended for tracing a request.
- `Idempotency-Key` is required for selected operations that must not be duplicated.
- The backend must not trust a user ID supplied in a request body as the caller's identity.

The exact idempotency policy and header requirements must be finalised for each endpoint.

### JSON conventions

- Use JSON for normal structured request and response bodies.
- Use consistent field naming, preferably `snake_case` in API payloads.
- Use ISO 8601 timestamps with an explicit timezone or UTC indicator.
- Use stable identifiers for resources.
- Represent missing and nullable values consistently.
- Do not silently change a field's meaning between endpoints.

Example timestamp:

```json
{
  "created_at": "2026-11-21T15:30:00Z"
}
```

### Pagination

For list endpoints, use a consistent pagination strategy.

**Proposed cursor pagination:**

```http
GET /api/v1/posts?limit=20&cursor=<opaque-cursor>
```

Example response:

```json
{
  "data": [],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

Cursor contents must be opaque to the frontend. The backend controls ordering and cursor validation.

Whether every list endpoint uses cursor pagination or some small reference lists use simpler pagination remains an implementation decision.

### Filtering and sorting

Use documented query parameters, for example:

```http
GET /api/v1/posts?status=draft&platform=x&sort=updated_at_desc
```

The backend must validate supported filters and sorting fields. Never interpolate arbitrary client-supplied sort expressions into SQL.

------------------------------------------------------------------------

## 5. Authentication and authorisation

### Protected requests

The frontend sends the current access token:

```http
Authorization: Bearer <access_token>
```

FastAPI independently verifies the token and resolves the authenticated PostKore user.

### Authorisation rules

- The authenticated identity comes from the verified token.
- The backend checks ownership of every requested user-owned resource.
- A valid token does not grant access to another user's resources.
- The backend checks role, permission, consent, plan, and feature eligibility where relevant.
- Database RLS provides an additional isolation layer.
- Service-role credentials remain backend-only.

### Public endpoints

Only explicitly public routes may omit authentication, such as:

- Health checks designed for public availability monitoring.
- Public marketing or public configuration data, if needed.
- Authentication callbacks that require their own independent state and signature validation.

Do not make a route public merely to avoid implementing authentication.

------------------------------------------------------------------------

## 6. Standard response envelope

### Proposed success response

For endpoints returning a resource or result:

```json
{
  "data": {
    "id": "resource_id"
  },
  "meta": {
    "request_id": "request_id"
  }
}
```

For list endpoints:

```json
{
  "data": [],
  "meta": {
    "request_id": "request_id",
    "pagination": {
      "next_cursor": null,
      "has_more": false
    }
  }
}
```

For operations that return no body, use an appropriate HTTP status such as `204 No Content`.

### Response rules

- Do not expose internal database records wholesale.
- Return only fields the caller is authorised to see.
- Avoid leaking provider tokens, secrets, internal stack traces, or private implementation details.
- Keep timestamps and status fields consistent.
- Use correct HTTP status codes.
- Do not return success until the operation has actually reached the state represented by the response.

The exact response envelope is proposed and should be confirmed before API implementation begins.

------------------------------------------------------------------------

## 7. Standard error format

### Proposed error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Some information needs to be corrected.",
    "details": [
      {
        "field": "platform",
        "issue": "Unsupported platform."
      }
    ],
    "request_id": "request_id"
  }
}
```

### Error fields

| Field | Meaning |
|---|---|
| `code` | Stable machine-readable error code |
| `message` | Safe, user-understandable summary |
| `details` | Optional structured information |
| `request_id` | Identifier for support and log correlation |

The frontend should use `code` to determine behaviour where necessary. It should not depend on matching exact human-readable message text.

### Proposed HTTP status mapping

| Status | Meaning | Example |
|---|---|---|
| `200` | Successful retrieval or update | Resource returned |
| `201` | Resource created | Draft created |
| `202` | Operation accepted for background processing | Media scan started |
| `204` | Successful operation with no response body | Disconnect completed |
| `400` | Invalid request or invalid state transition | Malformed action |
| `401` | Missing, invalid, or expired authentication | Login required |
| `403` | Authenticated but not permitted | Insufficient permission |
| `404` | Resource not found or intentionally concealed | Unknown post |
| `409` | Conflict with current resource state | Duplicate or conflicting operation |
| `413` | Request or file too large | Upload exceeds limit |
| `422` | Request validation failed | Invalid field |
| `429` | Rate limit exceeded | Too many requests |
| `500` | Unexpected server failure | Internal error |
| `502` / `503` | Upstream provider or service unavailable | Social API outage |
| `504` | Upstream operation timed out | Provider timeout |

The backend should choose statuses consistently and document endpoint-specific exceptions.

------------------------------------------------------------------------

## 8. API endpoint groups

The following routes are a proposed initial catalogue. They are not all approved or implemented endpoints.

### 8.1 Current user and profile

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/me` | Retrieve current user's basic account context |
| `PATCH` | `/me` | Update permitted profile fields |
| `GET` | `/me/preferences` | Retrieve user preferences |
| `PATCH` | `/me/preferences` | Update user preferences |
| `GET` | `/me/onboarding` | Retrieve onboarding progress |
| `PUT` | `/me/onboarding` | Save onboarding progress |

Example `GET /me` response:

```json
{
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "email_verified": true,
    "display_name": "Mila",
    "onboarding_completed": true
  }
}
```

This is illustrative. Do not assume the final profile contains these exact fields.

### 8.2 Posts and drafts

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/posts` | List authorised posts |
| `POST` | `/posts` | Create a draft or content record |
| `GET` | `/posts/{post_id}` | Retrieve a post |
| `PATCH` | `/posts/{post_id}` | Update permitted post fields |
| `DELETE` | `/posts/{post_id}` | Delete a post |
| `POST` | `/posts/{post_id}/duplicate` | Duplicate a post |
| `POST` | `/posts/{post_id}/approve` | Approve a specific content version |

Example create request:

```json
{
  "platform": "linkedin",
  "content": {
    "text": "A draft message for review."
  },
  "media_asset_ids": []
}
```

The backend must validate the platform, account, content structure, media references, and ownership.

Approval must be associated with the exact version being approved. Editing that version afterwards must not silently preserve an approval that no longer applies.

### 8.3 Calendar and scheduling

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/calendar/items` | Retrieve calendar items |
| `POST` | `/posts/{post_id}/schedule` | Schedule an approved post |
| `PATCH` | `/scheduled-posts/{schedule_id}` | Change a schedule |
| `POST` | `/scheduled-posts/{schedule_id}/cancel` | Cancel a scheduled operation |

Example schedule request:

```json
{
  "scheduled_at": "2026-12-01T13:00:00+01:00",
  "destination_account_id": "account_123"
}
```

The backend must:

- Verify that the content version is approved.
- Verify destination ownership and connection status.
- Validate the scheduled time.
- Apply platform-specific constraints.
- Store a normalised time representation.
- Return the actual schedule status.

The final calendar query filters, status vocabulary, and time-zone rules must align with the data model.

### 8.4 AI generation

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `POST` | `/ai/generations` | Start a generation request |
| `GET` | `/ai/generations/{generation_id}` | Retrieve generation status/result |
| `POST` | `/ai/generations/{generation_id}/cancel` | Cancel if supported and safe |
| `GET` | `/ai/usage` | Retrieve allowance and usage summary |

Example generation request:

```json
{
  "workflow": "create_for_me",
  "platforms": ["x", "linkedin"],
  "input": {
    "idea": "Share what I learned while building a small software project."
  },
  "preferences": {
    "tone": "clear and conversational"
  }
}
```

This is an example of the request shape, not a final prompt schema.

Important rules:

- The backend derives the user identity from authentication.
- The backend validates connected destination eligibility where relevant.
- The backend checks subscription entitlement, allowance, rate limits, and applicable consent.
- The backend retrieves Persona context; the frontend must not send the entire Persona as trusted context.
- The backend records model usage and actual provider cost.
- AI output is returned for review.
- AI generation never triggers publishing.

A generation may be synchronous for a short operation or asynchronous for a longer operation. The final choice depends on latency and provider behaviour. If asynchronous, return `202 Accepted` with a generation identifier and a status endpoint.

### 8.5 AI editing

**Proposed endpoint:**

```http
POST /ai/edits
```

Example request:

```json
{
  "platform": "linkedin",
  "operation": "improve_clarity",
  "original_text": "The user's current draft.",
  "selection": {
    "start": 0,
    "end": 24
  },
  "instruction": "Make this selected section clearer."
}
```

The backend must validate selection boundaries and ensure the edit applies only to the intended content.

For targeted edits:

- Preserve unaffected content.
- Return the edited result and enough information for the frontend to show the change.
- Never overwrite the stored draft without an explicit save/update action.
- Apply generation accounting according to the final usage policy.

The final selection representation may use character offsets, stable block IDs, or another format. This must be resolved before implementation.

### 8.6 Campaigns

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/campaigns` | List campaigns |
| `POST` | `/campaigns` | Create campaign |
| `GET` | `/campaigns/{campaign_id}` | Retrieve campaign and versions |
| `PATCH` | `/campaigns/{campaign_id}` | Update campaign metadata |
| `POST` | `/campaigns/{campaign_id}/versions` | Add a platform version |
| `POST` | `/campaign-versions/{version_id}/approve` | Approve one version |

Campaign version approval is independent. Approval of one platform version does not approve other versions.

Content Series is outside the MVP scope.

### 8.7 Media Manager

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/media` | List media assets |
| `POST` | `/media/upload-sessions` | Create authorised upload session |
| `POST` | `/media/{asset_id}/complete-upload` | Confirm upload completion |
| `GET` | `/media/{asset_id}` | Retrieve asset metadata |
| `PATCH` | `/media/{asset_id}` | Rename or update permitted metadata |
| `DELETE` | `/media/{asset_id}` | Request safe deletion |
| `POST` | `/media/imports/google-drive` | Start Google Drive import |
| `GET` | `/media/jobs/{job_id}` | Retrieve import/processing status |

The upload mechanism may use signed upload URLs or a backend-mediated upload, depending on the final storage design.

The backend must scan every uploaded, imported, or externally generated file before marking it available for use.

Do not expose a permanent public URL for a private asset.

### 8.8 Collections

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/collections` | List collections |
| `POST` | `/collections` | Create collection |
| `PATCH` | `/collections/{collection_id}` | Rename or update collection |
| `DELETE` | `/collections/{collection_id}` | Delete collection |
| `POST` | `/collections/{collection_id}/items` | Add an item |
| `DELETE` | `/collections/{collection_id}/items/{item_id}` | Remove an item |

Whether collections hold media only or also reusable content remains unresolved.

### 8.9 Persona and learning controls

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/persona` | Retrieve current Persona |
| `PATCH` | `/persona` | Update Persona profile |
| `GET` | `/persona/memories` | List memories |
| `POST` | `/persona/memories` | Add a memory |
| `PATCH` | `/persona/memories/{memory_id}` | Edit a memory |
| `DELETE` | `/persona/memories/{memory_id}` | Delete a memory |
| `POST` | `/persona/reset` | Reset Persona data |
| `GET` | `/learning/consent` | Retrieve learning consent settings |
| `PATCH` | `/learning/consent` | Update consent settings |

Consent changes must be recorded with sufficient audit information.

Turning off Personal Learning must stop new Personal Learning processing according to the agreed policy. It does not automatically delete existing Persona memories.

Turning off Collective Learning must stop new collective processing and apply the agreed queue and eligible-data handling rules.

### 8.10 Social and developer integrations

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/integrations` | List user's integrations |
| `POST` | `/integrations/{provider}/connect` | Start connection flow |
| `GET` | `/integrations/{provider}/callback` | Handle provider callback |
| `GET` | `/integrations/{integration_id}` | Retrieve connection details |
| `DELETE` | `/integrations/{integration_id}` | Disconnect integration |
| `POST` | `/integrations/{integration_id}/refresh` | Request supported reconnection/refresh flow |
| `GET` | `/integrations/{integration_id}/accounts` | List authorised destination accounts |
| `PATCH` | `/integrations/{integration_id}/permissions` | Update permitted selection/settings |

OAuth callbacks require state validation and provider-specific security checks. The exact callback method and route may differ by provider.

Integration permissions must be explicit and least-privilege. Do not silently request new scopes.

GitHub and GitLab integrations are read-only sources. They must not expose repository write operations.

Google Drive is a media-import source, not a social publishing destination.

### 8.11 Analytics

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/analytics/overview` | Retrieve dashboard summary |
| `GET` | `/analytics/platforms/{platform}` | Retrieve platform summary |
| `GET` | `/analytics/posts/{post_id}` | Retrieve available post metrics |
| `POST` | `/analytics/refresh` | Request refresh where supported |

Analytics responses should include freshness metadata.

Example:

```json
{
  "data": {
    "platform": "linkedin",
    "metrics": {},
    "last_updated_at": "2026-11-21T14:00:00Z",
    "freshness": "delayed"
  }
}
```

The metric fields depend on the platform's available API. Do not return fabricated or inferred metrics as if the provider supplied them.

### 8.12 Notifications

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/notifications` | List persistent notifications |
| `POST` | `/notifications/{notification_id}/read` | Mark one notification read |
| `POST` | `/notifications/read-all` | Mark all notifications read |

Transient UI toasts may be produced by the frontend after confirmed actions. Important notifications should be stored when users may need to see them later.

### 8.13 Billing and usage

| Method | Proposed endpoint | Purpose |
|---|---|---|
| `GET` | `/billing/subscription` | Retrieve subscription state |
| `GET` | `/billing/plans` | Retrieve available plans |
| `POST` | `/billing/checkout-sessions` | Start checkout |
| `POST` | `/billing/portal-sessions` | Start provider billing portal |
| `GET` | `/billing/usage` | Retrieve usage and allowance |
| `POST` | `/billing/cancel` | Request cancellation where supported |

These are proposed routes only. The payment provider, checkout flow, regional pricing rules, and subscription lifecycle are not finalised.

Payment-provider webhooks must use a separate protected backend route with signature verification, replay protection, and event deduplication.

Never trust the browser to declare that a payment succeeded.

### 8.14 Account security and privacy

Potential route groups:

```text
GET    /account/sessions
DELETE /account/sessions/{session_id}
POST   /account/sessions/revoke-others

POST   /account/password/change
POST   /account/data-export
POST   /account/deletion-requests
GET    /account/deletion-requests/{request_id}
```

These routes depend on the final Supabase Auth capabilities and account-management design. Do not expose controls that cannot be enforced by the backend or identity provider.

------------------------------------------------------------------------

## 9. Asynchronous operation contract

Long-running operations may include:

- AI generation.
- Media scanning and processing.
- Google Drive import.
- Publishing.
- Analytics refresh.
- Learning analysis.
- Account export or deletion workflows.

### Proposed accepted response

```http
HTTP/1.1 202 Accepted
```

```json
{
  "data": {
    "job_id": "job_123",
    "status": "queued",
    "status_url": "/api/v1/jobs/job_123"
  },
  "meta": {
    "request_id": "request_123"
  }
}
```

### Proposed job status endpoint

```http
GET /api/v1/jobs/{job_id}
```

Example:

```json
{
  "data": {
    "id": "job_123",
    "status": "processing",
    "progress": null,
    "result": null,
    "error": null,
    "created_at": "2026-11-21T15:30:00Z",
    "updated_at": "2026-11-21T15:31:00Z"
  }
}
```

### Proposed status values

- `queued`
- `processing`
- `succeeded`
- `failed`
- `cancelled`

The final job model may require additional domain-specific statuses. A generic job status must not replace detailed publishing or media states.

### Rules

- Users can retrieve only jobs they are authorised to see.
- A job ID is not an access credential.
- Progress may be omitted when it cannot be measured reliably.
- The frontend should poll at a controlled interval or use a later-approved push mechanism.
- Polling must stop when the operation reaches a terminal state.
- Retry actions should create or resume work only when safe.

------------------------------------------------------------------------

## 10. Idempotency and duplicate requests

Idempotency is essential for operations that may be retried after a network interruption.

### Operations likely to require idempotency

- AI generation requests.
- Publishing requests.
- Checkout session creation where duplicate sessions are undesirable.
- Payment webhook processing.
- Media upload completion.
- Scheduled job creation.
- Other costly or irreversible actions.

### Proposed behaviour

The client sends a unique idempotency key for an operation.

The backend stores:

- The authenticated user.
- The operation type and relevant scope.
- The idempotency key.
- A safe request fingerprint.
- The operation status.
- The resulting resource or response reference.

If the same key is received again with the same logical request, the backend returns the existing operation/result rather than executing it twice.

If the same key is reused with a different request, return a conflict error.

Keys must be scoped and expire according to a documented retention policy. Never use an idempotency key as a substitute for authentication or authorisation.

------------------------------------------------------------------------

## 11. Rate limits and usage limits

These are separate controls.

### API abuse limits

Protect the service using configurable limits such as:

- Per user.
- Per IP.
- Per endpoint.
- Per integration/provider.
- Per time window.
- Global emergency limits.

### Product usage entitlements

Separately enforce:

- Subscription status.
- Monthly generation allowance.
- Feature access.
- Any finalised account or storage limits.

A user may be within their monthly generation allowance but still temporarily rate-limited due to request frequency.

### Error response

For a rate-limited request, return `429 Too Many Requests` and, where appropriate, a `Retry-After` header.

Do not hardcode commercial plan limits into frontend code.

------------------------------------------------------------------------

## 12. File upload contract

File uploads need a distinct contract because of their size and security requirements.

### Proposed upload-session flow

1. Frontend requests an upload session.
2. Backend authenticates and authorises the user.
3. Backend checks allowed file size and expected media category.
4. Backend creates a controlled upload destination.
5. Frontend uploads the file using the approved mechanism.
6. Frontend calls the completion endpoint.
7. Backend verifies the stored object and actual file content.
8. Security scanning and processing run.
9. Asset becomes available only after successful checks.

### Example upload-session request

```json
{
  "filename": "project-image.png",
  "declared_content_type": "image/png",
  "size_bytes": 245000
}
```

The filename and declared content type are untrusted hints. The backend must inspect the actual content and enforce its own limits.

### Example response

```json
{
  "data": {
    "asset_id": "asset_123",
    "upload_method": "signed",
    "upload_url": "temporary-upload-url",
    "expires_at": "2026-11-21T16:00:00Z"
  }
}
```

The example URL is a placeholder. Signed URLs must be temporary, scoped, and generated by the backend.

------------------------------------------------------------------------

## 13. Webhooks

Webhooks are server-to-server requests from external providers.

Potential webhook sources include:

- Payment provider.
- Social platforms where supported.
- Other external services that provide event callbacks.

### Required protections

- Verify provider signatures using backend-only secrets.
- Validate timestamps where supported.
- Reject invalid signatures.
- Prevent replay.
- Deduplicate event IDs.
- Validate payload structure.
- Store processing outcome.
- Handle duplicate delivery safely.
- Do not trust a webhook merely because it reaches the endpoint.

Webhook routes must not use ordinary browser-session assumptions as their only security mechanism.

------------------------------------------------------------------------

## 14. Frontend API client responsibilities

The frontend should use one consistent API access layer.

### Proposed responsibilities

- Build requests to the configured API base URL.
- Attach the current access token where required.
- Set standard headers.
- Parse standard success and error responses.
- Handle authentication expiry consistently.
- Generate request IDs and idempotency keys where required.
- Support cancellation for safe requests.
- Avoid retrying non-idempotent operations blindly.
- Convert responses into typed frontend data.
- Avoid exposing provider secrets or privileged credentials.

### Suggested frontend organisation

```text
src/
└── lib/
    └── api/
        ├── client.ts
        ├── errors.ts
        ├── types.ts
        ├── auth.ts
        ├── posts.ts
        ├── calendar.ts
        ├── ai.ts
        ├── campaigns.ts
        ├── media.ts
        ├── persona.ts
        ├── integrations.ts
        ├── analytics.ts
        └── billing.ts
```

This is a proposed organisation. It may be consolidated if doing so makes the code simpler without mixing unrelated responsibilities.

### Frontend restrictions

- Never place Supabase service-role keys in frontend environment variables.
- Never store external social access tokens in browser-managed application data.
- Never decide a user's entitlement solely from client-side state.
- Never assume a successful network request means a background operation completed.
- Never show a publish-success message until the backend reports a confirmed result.

------------------------------------------------------------------------

## 15. API documentation and contract testing

### OpenAPI

FastAPI should generate an OpenAPI specification.

The team should:

- Review endpoint descriptions and schemas.
- Define authentication requirements.
- Document error responses.
- Document pagination and filters.
- Document asynchronous job behaviour.
- Keep examples current.
- Avoid exposing internal-only endpoints unnecessarily.

### Contract tests

Test that:

- Requests reject invalid fields and types.
- Responses match documented schemas.
- Authentication is required where expected.
- Users cannot access another user's resources.
- Error codes and status codes are consistent.
- Pagination behaves correctly.
- Idempotency works.
- Background operation status is accurate.
- API changes do not silently break the frontend.

Where possible, generate or validate frontend types against the backend OpenAPI schema to reduce drift.

------------------------------------------------------------------------

## 16. Unresolved API decisions

| Decision | Status |
|---|---|
| Final base domain | Unresolved |
| Confirm exact standard response envelope | Proposed |
| Cursor versus offset pagination per endpoint | Proposed |
| Exact error-code catalogue | Unresolved |
| Exact API route names | Proposed |
| Final resource and status schemas | Depends on data model |
| Synchronous versus asynchronous AI generation threshold | Unresolved |
| Targeted-edit selection representation | Unresolved |
| Upload mechanism and signed URL details | Depends on storage design |
| Real-time update mechanism, if any | Unresolved |
| API version deprecation policy | Unresolved |
| Final billing endpoints and provider webhook contract | Depends on provider selection |
| Exact platform capability schemas | External verification |

------------------------------------------------------------------------

## 17. API implementation rules for the coding agent

The implementation agent must:

1. Read the approved API and backend documentation before adding endpoints.
2. Implement one endpoint group or small task at a time.
3. Define request and response schemas explicitly.
4. Add authentication and ownership checks before exposing user data.
5. Add tests for success, validation, permission failure, and provider failure.
6. Update OpenAPI documentation.
7. Keep frontend types aligned with the implemented contract.
8. Clearly identify mocked provider responses.
9. Never claim a live integration is complete based only on mocked tests.
10. Update `PROJECT_STATUS.md` and report changed files, tests, and remaining limitations.

Do not invent new product behaviour to make an endpoint easier to implement. Raise unresolved decisions before they become hidden assumptions in code.

------------------------------------------------------------------------

## 18. Next document

**Next:** `06-ai-engine.md`

That document will consolidate the approved AI architecture: Persona context, generation workflows, model routing, prompt construction, quality evaluation, learning boundaries, usage accounting, and cost controls.
