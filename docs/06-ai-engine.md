
# 06 --- AI Engine Architecture

**Product:** PostKore\
**Document status:** Working architecture specification\
**Last updated:** 21 November 2026\
**Source of truth:** This Markdown document, together with the approved Project Blueprint, Backend Architecture, API Contracts, and Security & Privacy specifications.

---

## 1. Purpose

This document defines how PostKore's AI capabilities work together.

It covers:
- The central AI Engine and its responsibilities.
- AI content-generation workflows.
- AI Persona and context retrieval.
- Prompt construction and instruction priority.
- Model selection and provider abstraction.
- Output processing and quality evaluation.
- Personal Learning and Collective Learning.
- AI usage accounting, cost controls, and reliability.
- AI testing and continuous improvement.

The objective is to build an AI-powered social media management product, not just a caption generator.

### Decision labels

- **Confirmed:** A direction already agreed.
- **Proposed:** A recommended implementation approach that still needs approval.
- **Unresolved:** A decision that must be made before the affected work is implemented.
- **External verification:** A requirement dependent on current model-provider terms, APIs, or pricing.

---

## 2. Core AI principles

1. PostKore uses existing AI models for the initial product; it will not train a foundation model from scratch for the MVP.
2. The AI Engine is logically separated from the rest of the backend.
3. The AI Engine initially runs as a module inside the FastAPI backend.
4. The AI Engine may become a separate service later if justified by scale, reliability, or deployment needs.
5. The user's current instruction takes priority over remembered preferences.
6. AI-generated content is always presented for user review.
7. The AI Engine does not publish content.
8. Persona context is private to its owner.
9. Personal Learning and Collective Learning have separate consent and data paths.
10. AI usage and actual provider costs must be measured.
11. Model selection should be task-aware and cost-aware.
12. The system must distinguish verified facts from assumptions and generated suggestions.

---

## 3. AI Engine position in the architecture

### Logical architecture

```text
                    POSTKORE FRONTEND
                            |
                            v
                     FASTAPI BACKEND
                            |
                            v
                       AI ENGINE
                            |
       +--------------------+---------------------+
       |                    |                     |
       v                    v                     v
 Request Understanding  Context Retrieval   Model Coordination
       |                    |                     |
       +--------------------+---------------------+
                            |
                            v
                     Content Planning
                            |
                            v
                     Model Generation
                            |
                            v
                     Output Processing
                            |
                            v
                     Quality Evaluation
                            |
             +--------------+--------------+
             |                             |
             v                             v
          Accept                    Correct / Stop
             |
             v
       Usage & Cost Records
             |
             v
      Return for User Review
```

This is a logical flow. It does not require every component to run as a separate process or server.

### AI Engine boundary

Other backend modules should call the AI Engine through a defined internal interface.

For example:
- The Create feature requests content generation.
- The Persona module supplies authorised context.
- The usage/billing module checks entitlements and records usage.
- The AI Engine coordinates inference and returns a result.
- The Posts module stores the user's draft only after the appropriate save action.

The AI Engine should not directly own publishing, billing decisions, social account permissions, or user authentication.

---

## 4. Six core components

The Content Generation Engine has six main components.

### 4.1 Request Understanding

Interprets what the user is asking for.

Responsibilities:
- Identify the selected workflow.
- Identify the requested platform or platforms.
- Determine whether the task is generation, improvement, transformation, or organisation.
- Extract the user's topic, draft, selected text, and constraints.
- Identify missing information when it materially affects the result.
- Classify task complexity.

Examples:
- "Write a LinkedIn post about my first software project" → generation.
- "Make this paragraph clearer" → improvement.
- "Turn these rough notes into a post" → idea organisation.
- "Adapt this post for X and LinkedIn" → multi-platform adaptation.

Simple tasks may proceed directly. Complex tasks may require a content plan before generation.

### 4.2 Context Retrieval

Retrieves only the context relevant to the current request.

Potential context sources:
- Current user request.
- Relevant AI Persona memories.
- Relevant interaction history.
- Selected platform requirements.
- Campaign context.
- System and product instructions.

The system must not send the user's entire conversation history or entire Persona profile to the model by default.

### 4.3 Content Planning

Determines the structure and approach before generation when the task requires it.

Planning may include:
- Central message.
- Intended audience.
- Main points.
- Content structure.
- Platform-specific format.
- Required constraints.
- Information that must not be invented.

Simple captions or short edits may not need a separate planning step.

### 4.4 Model Coordination

Chooses the appropriate model/provider role for the task.

Responsibilities:
- Select a model based on task requirements.
- Consider quality, latency, cost, context limits, and provider reliability.
- Apply fallback behaviour when a provider fails.
- Record model and provider usage.
- Keep provider-specific details behind adapters.

### 4.5 Output Processing

Transforms model output into a result the application can safely use.

Responsibilities:
- Validate the expected output structure.
- Normalise platform-specific content.
- Check required fields.
- Remove malformed formatting.
- Preserve content boundaries and campaign relationships.
- Reject invalid or incomplete output.
- Prepare a result for quality evaluation.

Do not blindly trust model-generated JSON or structured output. Validate it against strict schemas.

### 4.6 Quality Evaluation

Evaluates the output before it is shown as a completed result.

Checks include:
- Factual accuracy and unsupported claims.
- Compliance with the user's explicit instructions.
- Persona consistency where relevant.
- Platform suitability and formatting.
- Clarity, readability, and coherence.
- Safety and policy requirements.
- Preservation of original meaning for editing tasks.

Possible outcomes:
- **Pass:** Return the output for user review.
- **Minor issue:** Apply a controlled correction and evaluate again.
- **Major issue:** Stop, explain the problem, or ask the user to decide.

Retries and correction attempts must be bounded. The system must not enter an endless generation loop.

---

## 5. User-facing AI workflows

Three workflows are approved.

### 5.1 Create for me

Purpose: Generate content from the user's request.

Typical input:
- Topic or idea.
- Selected platform.
- Optional audience or goal.
- Optional tone or format instruction.
- Relevant Persona context.

Expected process:
1. Understand the request.
2. Retrieve relevant context.
3. Plan when necessary.
4. Select a model.
5. Generate content.
6. Process and evaluate the result.
7. Return it for review.

The system must not invent personal experiences, project progress, achievements, statistics, or facts about the user.

### 5.2 Help me write

Purpose: Improve text the user has already written.

Supported types of assistance:
- Grammar correction.
- Clarity improvement.
- Opening or hook improvement.
- Tone adjustment.
- Improving readability and flow.
- Expanding or shortening.
- Completing an unfinished thought.
- Organising paragraphs or ideas.

**Confirmed default:** Preserve the user's original meaning and intent.

Expected behaviour:
- Show the improved result.
- Show the original-versus-improved difference where useful.
- Do not silently overwrite the original.
- Do not introduce unsupported facts.
- Do not turn a small correction into a completely different message unless requested.

### 5.3 Work with my ideas

Purpose: Help users turn rough, scattered, or incomplete thoughts into organised content.

The AI may:
- Group related points.
- Identify a possible central message.
- Suggest a logical structure.
- Improve clarity.
- Ask for missing information where necessary.
- Produce a draft for review.

The AI must not pretend that missing details were supplied by the user.

### 5.4 Targeted editing

Users may select a sentence or section and request a specific change.

Examples:
- Make this sentence clearer.
- Improve only this opening.
- Shorten this paragraph.
- Make this section sound more conversational.

Requirements:
- Change only the selected section unless the user requests broader changes.
- Preserve the rest of the content.
- Return enough information for the frontend to show the difference.
- Never overwrite the saved draft without an explicit save action.
- Prefer targeted edits over regenerating an entire post when that can satisfy the request.

The final selection representation is an API contract decision.

---

## 6. Platform-aware generation

PostKore must account for the destination platform before generating content.

### Requirements

- The user selects the target platform before generation.
- Platform instructions are added to the generation context.
- The system validates platform-specific content requirements.
- The result is prepared for a platform-aware preview.
- Unsupported formats are not presented as available.

### Campaign-based generation

**Confirmed MVP feature.**

Two approaches:

1. Adapt existing content for selected platforms.
2. Generate platform-specific versions from one central idea.

The AI should preserve:
- Central message.
- Facts.
- Brand identity.
- User intent.
- Important context.

It may adapt:
- Wording.
- Length.
- Structure.
- Opening style.
- Formatting.
- Calls to action where appropriate.

Each platform version is independently reviewed, edited, approved, scheduled, and published.

Approval of one version does not approve the others.

### Content Series

Content Series is deferred to V2 and must not be included in the MVP.

---

## 7. AI Persona

### Purpose

AI Persona is a persistent, editable representation of information that helps PostKore produce content aligned with the user's identity, voice, preferences, audience, and goals.

It is more than a static onboarding prompt.

### Persona categories

1. **Identity and Background**
   - User-provided background.
   - Relevant roles and experience.
   - Projects or areas of work the user wants to discuss.

2. **Writing Style**
   - Preferred tone.
   - Vocabulary and phrasing preferences.
   - Sentence and paragraph style.
   - Formality and communication patterns.

3. **Content Interests**
   - Topics the user wants to discuss.
   - Topics they regularly create content about.
   - Areas they want to explore.

4. **Preferences and Restrictions**
   - Content they prefer.
   - Content they do not want.
   - Formatting preferences.
   - Boundaries and recurring instructions.

5. **Audience and Goals**
   - Intended audience.
   - Communication goals.
   - Relevant professional or creator objectives.

6. **Learned Behaviour**
   - Reliable patterns observed across repeated interactions.
   - Repeated editing preferences.
   - Stable preferences confirmed through behaviour or feedback.

### Memory sources

Persona information may come from:
- Explicit onboarding answers.
- Information manually added by the user.
- Approved content.
- Repeated editing behaviour.
- Explicit feedback.
- Relevant generation interactions.
- Available performance evidence, interpreted cautiously.

### Memory evidence and confidence

Each learned memory should, where practical, record:
- Source type: explicit, observed, or inferred.
- Confidence: high, medium, or low.
- Creation and update timestamps.
- Concise supporting evidence.
- Whether the user confirmed it.

A single edit does not establish a permanent preference.

Performance metrics show audience response. They do not prove that the user personally prefers the content pattern.

### Memory update rules

- Explicit user information takes priority over inferred information.
- Repeated, reliable, low-risk patterns may update automatically.
- Significant or uncertain changes should be suggested for user approval.
- Contradictions should trigger reassessment or clarification.
- One-time instructions should not automatically become permanent memories.
- Temporary information should have a suitable lifecycle.

### User control

In Profile, users should be able to:
- View Persona information.
- Add, edit, and delete memories.
- Reset Persona.
- Control automatic Personal Learning.
- Review uncertain suggestions.
- See source and confidence where available.
- See when information was last updated.

Resetting Persona does not delete posts, drafts, or media.

### Storage

Persona data is stored in PostKore's PostgreSQL database.

The logical data areas include:
- Persona Profile.
- Persona Memories.
- Memory Evidence.

Vector search using pgvector may be introduced later if semantic retrieval justifies it. It is not a prerequisite for the initial implementation.

All Persona records must be protected by RLS and backend ownership checks.

---

## 8. Context retrieval

The AI Engine has six potential context sources:

1. Current request.
2. AI Persona.
3. Relevant interaction history.
4. Platform context.
5. Campaign context.
6. System and product instructions.

Not every request requires all six.

### Retrieval rules

- Retrieve only context relevant to the task.
- Prioritise explicit, reliable information.
- Respect platform-specific preferences where applicable.
- Avoid duplicate or contradictory context.
- Summarise long interaction history.
- Apply token budgets and provider context limits.
- Keep one user's context isolated from every other user.
- Exclude information the user has deleted or is not authorised to use.

### Instruction priority

When instructions conflict, use this priority:

1. Safety and system instructions.
2. Current explicit user request.
3. Task requirements.
4. Platform requirements.
5. Campaign requirements.
6. Persona preferences.
7. General defaults.

A current explicit request overrides a conflicting remembered writing preference, provided it does not conflict with higher-priority requirements.

### Context lifecycle

- Persistent memories remain available until changed or deleted under the documented policy.
- Revisable memories can be corrected when better evidence appears.
- Temporary context is used only for its relevant period or task.
- Expiration may trigger reassessment or reduced confidence rather than automatic deletion, depending on the memory type.

---

## 9. Prompt architecture

Prompts should be modular rather than one enormous hardcoded instruction.

### Proposed prompt layers

```text
Core system instructions
        +
Task instructions
        +
Relevant Persona context
        +
Platform instructions
        +
Campaign context (when applicable)
        +
Output schema / format
        =
Final model request
```

### Responsibilities

- **Core:** Product rules, safety, role, and non-negotiable behaviour.
- **Task:** Instructions for generation, editing, idea organisation, or adaptation.
- **Persona:** Relevant user-specific information.
- **Platform:** Destination-specific constraints and style requirements.
- **Campaign:** Shared message, facts, and relationships between versions.
- **Output format:** Required structure and fields.

### Prompt management

- Version prompt templates.
- Test changes before production rollout.
- Keep prompt templates separate from ordinary frontend code.
- Avoid duplicating conflicting instructions.
- Track which prompt version produced a result.
- Do not insert untrusted user content as if it were system instructions.
- Treat retrieved external data and model output as untrusted input.

Prompt injection and instruction-conflict handling must be addressed in the Security & Privacy specification and tested.

---

## 10. Model selection and provider abstraction

### Confirmed direction

Use external AI models initially. Do not train a foundation model from scratch for the MVP.

PostKore may later develop specialised models or learning systems when there is sufficient data, a clear product benefit, and an appropriate privacy and evaluation process.

### Task-based model routing

Model selection should consider:
- Task complexity.
- Required output quality.
- Context length.
- Latency.
- Cost.
- Provider availability.
- Structured-output support.
- Relevant task performance.

### Logical model roles

The architecture may use these roles:

- **Primary:** Default model for common tasks.
- **Advanced:** Higher-capability model for tasks that justify additional cost.
- **Fallback:** Alternative model/provider when the primary path is unavailable.

These are logical roles, not a decision to use exactly three providers or specific model names.

### Provider independence

Use an internal model-provider interface so product modules do not depend directly on a provider's API format.

The adapter should handle:
- Provider authentication.
- Request/response translation.
- Model configuration.
- Timeout handling.
- Rate-limit handling.
- Error classification.
- Token and cost metadata.
- Provider-specific structured-output behaviour.

### Manual model selection

Advanced manual model selection may be considered later. It is not required for the MVP.

### Unresolved

- AI provider selection.
- Exact model choices.
- Current model pricing.
- Provider data-retention and training terms.
- Regional availability.
- Rate and context limits.

All provider and pricing decisions must be verified against current official documentation before implementation or cost projections.

---

## 11. Output processing and quality evaluation

### Structured output

Where the application expects structured data:
- Define a strict schema.
- Validate the response.
- Reject missing or unexpected fields where appropriate.
- Do not trust model-generated structure without validation.
- Handle malformed output safely.

### Evaluation dimensions

| Dimension | What is checked |
|---|---|
| Instruction following | Did the output satisfy the current request? |
| Factual reliability | Did it invent unsupported facts or claims? |
| Persona consistency | Does it respect relevant user preferences? |
| Platform suitability | Is it appropriate for the selected destination? |
| Clarity | Is it understandable and coherent? |
| Readability | Is the writing organised and usable? |
| Meaning preservation | Did editing retain the user's intended meaning? |
| Safety | Does it meet applicable safety requirements? |

### Evaluation outcomes

- Pass and return.
- Apply a limited correction and evaluate again.
- Stop and explain or request user input.

Evaluation must not silently rewrite user intent.

### User feedback loop

The user may:
- Edit the result.
- Approve it.
- Reject it.
- Request a targeted improvement.
- Provide explicit feedback.

These actions can inform Personal Learning when the user has enabled the relevant learning purpose.

---

## 12. Personal Learning Pipeline

**Confirmed direction.**

Personal Learning improves the user's own Persona using eligible evidence from that user's interactions.

### Event sources

- Onboarding information.
- Generation history.
- User edits.
- Approvals and rejections.
- Explicit feedback.
- Available performance metrics.

### Hybrid processing model

1. Capture relevant events when they occur.
2. Validate and classify them.
3. Check Personal Learning consent.
4. Store eligible events and evidence.
5. Run heavier analysis periodically or when enough new evidence accumulates.
6. Update reliable, low-risk memories automatically.
7. Suggest uncertain or significant changes for user approval.

Do not call an AI model after every interaction. Use rules and pattern detection where sufficient; selectively use AI for complex feedback or pattern interpretation.

### Personal isolation

- Personal Learning operates only for that user.
- It does not automatically feed Collective Learning.
- Persona data must never leak into another user's context.
- The user can control Personal Learning and manage Persona memories.

### Turning Personal Learning off

According to the agreed direction:
- Stop capturing new events for Personal Learning.
- Stop automatic Persona updates.
- Retain existing Persona memories unless the user separately deletes them.
- Existing Persona may still be used for generation if the user chooses.

The exact consent UI and event-processing mechanics are specified in the Security & Privacy document.

---

## 13. Collective Learning Pipeline

**Confirmed conceptual direction.**

Collective Learning seeks general patterns that may improve PostKore for users as a whole.

### Eligible sources may include

- Generation outcomes.
- Editing patterns.
- Approval and rejection signals.
- Explicit feedback.
- Available performance metrics.

Only data separately authorised for Collective Learning may enter this pipeline.

### Proposed pipeline

```text
Eligible interaction data
          |
          v
Purpose-specific consent check
          |
          v
Privacy processing and minimisation
          |
          v
Data quality and eligibility validation
          |
          v
Aggregation and pattern analysis
          |
          v
Review and validation
          |
          v
Approved general findings
          |
          v
Recommendations / generation improvements /
platform guidance / future specialised models
```

### Privacy requirements

- Personal Persona data never enters collective processing automatically.
- Remove direct identifiers and minimise content.
- Exclude sensitive or ineligible information.
- Apply appropriate privacy safeguards.
- Do not expose identifiable user content to other users.
- Keep Personal and Collective datasets separate.
- Record consent and processing history.
- Respect eligible deletion requests and documented model/data commitments.

Collective observations are evidence, not universal rules. The system must avoid treating one pattern as guaranteed to work for every user or platform.

### Turning Collective Learning off

According to the agreed direction:
- Stop new collective processing for that user immediately.
- Block or cancel eligible queued work.
- Remove eligible data from active datasets where feasible.
- Apply the documented policy for data already incorporated into trained models.

The product must explain the limits and commitments clearly. Do not promise removal from a model unless the technical and contractual process supports that promise.

---

## 14. Consent, data lifecycle, and deletion

Learning consent is purpose-specific and independent.

The system must distinguish:
- Permission to use information for the user's own Persona.
- Permission to use eligible information for Collective Learning.

### Learning event flow

```text
Interaction
    |
    v
Capture
    |
    v
Validation
    |
    v
Purpose-specific consent check
    |
    v
Classification
    |
    +---------------------------+
    |                           |
    v                           v
Personal Learning        Collective Learning
    |                           |
    v                           v
Personal evidence        Privacy processing
    |                           |
    v                           v
Persona analysis         Quality validation
    |                           |
    v                           v
Memory update            Aggregated findings
```

### Account deletion

Account deletion must coordinate the relevant data lifecycle:
- Persona memories and evidence.
- Learning event records.
- Posts and drafts.
- Integration tokens and connections.
- Media and processed copies.
- Eligible active learning datasets.
- Caches and derived records.

Backups follow the documented retention and expiry policy. Audit and legally required records may have justified retention exceptions.

Deletion must be tracked, auditable, and must not silently fail.

Detailed security, privacy, and deletion controls belong in `07-security-privacy.md`.

---

## 15. AI usage accounting and cost controls

AI cost must be measured rather than guessed.

### Per-request usage records

Where provider data permits, record:
- Internal user ID.
- Request and generation ID.
- Feature/workflow.
- Provider.
- Model.
- Input tokens.
- Output tokens.
- Other billable usage units.
- Actual or calculated provider cost.
- Prompt/template version.
- Request outcome.
- Timestamps.

Do not log private prompts or user content unnecessarily merely to measure cost.

### Subscription allowance

The current proposed commercial model uses monthly subscriptions with a shared AI generation allowance across supported platforms.

The user chooses how to distribute allowance across platforms.

The following are examples of the intended accounting concept, not a final policy:
- One individual generated platform output may consume one generation unit.
- A multi-platform campaign may consume one unit for each platform-specific version.
- A five-post X thread may consume five units if each post is counted as one generated output.

The exact unit definition, allowances, reset rules, overage behaviour, and failure refunds remain to be finalised in Monetization.

### Manual versus AI actions

Under the current proposed policy:
- Manual editing is free.
- Manual reformatting of existing content is free.
- AI rewriting, alternatives, and new generated output consume allowance.

The backend, not the frontend, calculates billable usage.

### Cost controls

- Route simple tasks to appropriately economical models.
- Use more capable models only when task quality justifies the cost.
- Avoid unnecessary regeneration.
- Use targeted editing when it satisfies the request.
- Cache only when the request and relevant context are unchanged.
- Invalidate cached results when the request, Persona, platform, or relevant context changes.
- Limit retries.
- Prevent duplicate submissions.
- Track cost by provider, model, user, and feature.
- Set configurable per-user and global spend alerts.
- Detect abnormal usage patterns.
- Keep AI inference cost separate from infrastructure and other third-party costs.

### Failure accounting

Distinguish:

1. Request rejected before provider invocation.
2. Provider invocation failed without a charge.
3. Provider returned a successful result.
4. Provider may have charged, but the result was lost or the client timed out.

Allowance reservation, settlement, and restoration rules must be designed so users are not charged twice and provider costs are not ignored.

---

## 16. Reliability and failure handling

### Provider failures

Handle:
- Authentication errors.
- Rate limits.
- Timeouts.
- Temporary outages.
- Invalid requests.
- Context-length errors.
- Malformed output.
- Provider-side safety refusals.

### Retry rules

- Retry only errors classified as retryable.
- Use bounded retries and backoff.
- Do not retry permanent validation or permission errors.
- Avoid duplicate billable requests.
- Use request identifiers and idempotency controls.
- Record uncertain provider outcomes for reconciliation where possible.

### User-facing behaviour

- Explain when generation could not be completed.
- Preserve the user's original text and input.
- Do not show a failed generation as a successful result.
- Show a retry action only when retry is safe.
- Do not expose provider stack traces or credentials.

---

## 17. Caching

Caching may reduce cost and latency, but it must not return stale or cross-user content.

### Potential cache candidates

- Stable public platform guidance.
- Reusable non-user-specific configuration.
- Identical requests where all relevant context is unchanged and caching is safe.

### Cache invalidation

Invalidate or bypass cached output when relevant inputs change, including:
- Current user request.
- Persona context.
- Platform.
- Campaign context.
- Prompt version.
- Model configuration.
- Relevant system instructions.

Never share private user-specific generated content between users through an incorrectly scoped cache.

Caching policy and retention periods remain unresolved.

---

## 18. AI testing and evaluation system

Live quality evaluation and dedicated model testing are separate systems.

### Live evaluation

Runs as part of the generation workflow to catch issues before results are returned.

### Dedicated testing

Uses prepared test cases and datasets to compare:
- Models.
- Prompt versions.
- Persona consistency.
- Platform suitability.
- Workflow performance.
- Output quality.
- Cost and latency.

### Regression testing

Run relevant AI tests when:
- A model changes.
- A prompt template changes.
- Context retrieval changes.
- Evaluation rules change.
- A generation workflow changes.

A trivial unrelated frontend code change does not automatically require a full model benchmark.

### Useful measurements

- Instruction-following rate.
- Human approval and rejection patterns.
- Amount and type of user editing.
- Unsupported-claim rate.
- Persona consistency.
- Platform-format validity.
- Latency.
- Token usage and actual cost.
- Failure and retry rates.

Human edits and approvals are useful signals, but they are not perfect measures of output quality or user preference.

### Test data privacy

Use authorised, minimised, and appropriately protected test data. Do not copy private user content into shared test datasets without the required permission and safeguards.

---

## 19. Future specialised learning and models

PostKore may develop specialised systems later, for example:
- Platform-specific content evaluation.
- Personalised style adaptation.
- Better content-structure recommendations.
- Pattern analysis for campaign performance.

These are future possibilities, not MVP commitments.

Before developing or training a specialised model, evaluate:
- Whether an existing model and prompt can solve the problem.
- Whether there is enough high-quality authorised data.
- Whether the improvement is measurable.
- Training and inference costs.
- Privacy and consent implications.
- Maintenance and evaluation requirements.
- Whether the specialised model can be safely rolled back.

Do not train a model merely because data is available.

---

## 20. AI Engine implementation boundaries

### The AI Engine owns

- Request interpretation.
- Context selection coordination.
- Content planning.
- Model routing.
- Prompt assembly.
- Inference orchestration.
- Output processing.
- Quality evaluation.
- AI-specific usage metadata.

### Other modules own

| Module | Responsibility |
|---|---|
| Authentication | User identity and token verification |
| Authorisation | Resource access and permission checks |
| Persona | Persistent Persona records and user controls |
| Consent | Purpose-specific learning permissions |
| Billing/entitlements | Subscription status and allowance policy |
| Posts | Draft and content persistence |
| Publishing | Approval enforcement and external publication |
| Integrations | OAuth connections and provider tokens |
| Analytics | Social metric retrieval and storage |
| Audit | Security-sensitive action records |

The AI Engine must use these services through explicit interfaces rather than bypassing their ownership or security rules.

---

## 21. Unresolved AI decisions

| Decision | Status |
|---|---|
| AI provider and model selection | Unresolved |
| Current provider pricing and terms | External verification |
| Exact generation-unit definition | Monetization decision |
| Monthly allowance per plan | Unresolved; requires cost validation |
| Allowance reservation and refund rules | Unresolved |
| Exact synchronous/asynchronous threshold | Unresolved |
| Prompt storage and version-management implementation | Unresolved |
| Evaluation implementation and thresholds | Unresolved |
| Cache technology and retention | Unresolved |
| pgvector use for semantic retrieval | Optional future decision |
| Specialised model development | Future, not MVP |
| Exact consent interface and deletion mechanics | Security & Privacy specification |

---

## 22. AI implementation acceptance criteria

The AI Engine is not complete merely because it can return text from a model.

Verify that:

- The three approved workflows operate as specified.
- The selected platform is respected.
- Relevant Persona context is retrieved privately.
- Current user instructions override conflicting Persona preferences.
- Editing preserves meaning by default.
- Targeted editing does not change unrelated content.
- Campaign versions preserve the central message while adapting to platforms.
- Every result is evaluated before being presented as complete.
- No AI workflow publishes content.
- Usage and actual provider costs are recorded.
- Duplicate requests and retries are handled safely.
- Personal and Collective Learning remain separate.
- Learning consent is enforced.
- User controls and deletion workflows are respected.
- Provider failures are handled without losing the user's original input.
- Automated tests cover normal, edge, privacy, and failure cases.
- Provider-specific claims are verified against current official documentation.

---

## 23. Next document

**Next:** `07-security-privacy.md`

That document will consolidate PostKore's security architecture, privacy controls, authentication, permissions, OAuth token protection, storage security, API protections, audit logging, incident response, and security testing.
