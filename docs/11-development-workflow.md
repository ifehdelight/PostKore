
# 11 — Development Workflow and AI Agent Instructions

**Product:** PostKore  
**Document status:** Working development specification  
**Last updated:** 13 December 2026  
**Source of truth:** Project Blueprint and all approved PostKore technical specifications.

> **Document note:** This document is reconstructed from the original development decisions recorded in the Project Blueprint and earlier AI Agent Handoff documentation. Current tooling decisions have been updated to reflect the present development workflow.

---

## 1. Purpose

This document defines how PostKore will be planned, implemented, tested, reviewed, documented, and maintained.

It establishes:

- The responsibilities of the product owner.
- The responsibilities of AI coding agents.
- The development hierarchy.
- The implementation workflow.
- Component-level approval.
- Testing and code review.
- Git and GitHub practices.
- Documentation requirements.
- Security rules for coding agents.
- Reporting and progress tracking.
- Completion criteria.

The objective is not simply to make AI agents produce code.

The objective is to build PostKore correctly while ensuring that the product owner understands the architecture, implementation decisions, and engineering principles behind the project.

---

## 2. Development principles

Every contributor and AI coding agent must follow these principles.

1. **Documentation first:** Read the relevant specifications before implementing a feature.
2. **Incremental implementation:** Build small, reviewable components and tasks.
3. **No silent architectural changes:** Do not replace approved technologies or architecture without approval.
4. **User ownership:** The product owner makes final product decisions.
5. **Technical correctness:** Features must work, not merely look convincing.
6. **Test before approval:** Relevant functionality must be tested before being presented as complete.
7. **Security by design:** Security requirements apply from the beginning.
8. **Honest reporting:** Never claim a feature works when it is only mocked or partially implemented.
9. **Maintainability:** Prefer understandable, modular, reusable code.
10. **Cost awareness:** Avoid unnecessary infrastructure, dependencies, API calls, and AI model usage.
11. **Independent review:** Important implementation work should receive a separate review.
12. **Knowledge transfer:** Explain important technical decisions so the product owner can understand and maintain the system.

---

## 3. Roles and responsibilities

### 3.1 Product owner

The product owner is responsible for:

- Defining product requirements.
- Approving architecture decisions.
- Approving design and interaction behaviour.
- Setting implementation priorities.
- Reviewing completed work.
- Approving significant changes.
- Deciding when a feature is ready.
- Controlling production releases.

The product owner retains final decision-making authority.

AI agents must not independently redefine the product.

### 3.2 OpenCode — Primary implementation agent

OpenCode is the primary coding agent.

Its responsibilities include:

- Inspecting the existing repository.
- Reading relevant project documentation.
- Planning assigned tasks.
- Implementing approved functionality.
- Writing and updating tests.
- Running relevant commands.
- Identifying and fixing implementation errors.
- Updating technical documentation when necessary.
- Reporting exactly what changed.

OpenCode should work within the existing project architecture.

It must not assume that a task authorises unrelated refactoring or architectural changes.

### 3.3 Codex — Independent reviewer

Codex serves as an independent reviewer.

Its responsibilities include:

- Reviewing implementation against the specifications.
- Identifying bugs and missing requirements.
- Checking architecture consistency.
- Reviewing security-sensitive code.
- Examining test coverage.
- Identifying unnecessary complexity.
- Challenging unsupported assumptions.
- Suggesting concrete corrections.

Codex should review the actual implementation and available test results rather than simply agreeing with the implementation agent.

A review is not proof that software is correct. Important findings must be verified through tests and inspection.

### 3.4 ChatGPT — Planning and engineering support

ChatGPT supports:

- Product planning.
- Architecture discussions.
- Technical explanations.
- Documentation.
- Task breakdown.
- Debugging guidance.
- Code review.
- Learning and knowledge transfer.

ChatGPT does not replace the product owner's approval or the need to test actual application behaviour.

---

## 4. Development hierarchy

PostKore must follow a clear hierarchy:

**Phase → Milestone → Module → Task → Component**

### Phase

A major stage of product development.

Example:

- Frontend development.
- Backend development.
- AI Engine implementation.
- Integrations.
- Testing and production readiness.

### Milestone

A measurable achievement within a phase.

Example:

- Authentication foundation completed.
- Content creation workflow completed.
- Social account connection completed.

### Module

A distinct functional area.

Example:

- Authentication.
- Content management.
- Calendar.
- Media Library.
- AI Persona.
- Billing.

### Task

A specific implementation assignment.

Example:

- Create the login endpoint.
- Add content draft editing.
- Implement platform connection status.

### Component

A focused, independently reviewable unit of functionality.

Example:

- Login form.
- Navigation bar.
- Content card.
- Platform selector.

Tasks should be broken down further whenever they are too large to implement and review safely.

---

## 5. Agreed development workflow

The standard workflow is:

**Documentation → Phase → Milestone → Task → Component → Test → Commit → Review → Next Task**

The process must be incremental.

Do not ask an agent to implement an entire application or large module in one unrestricted operation.

### Step 1 — Read the documentation

Before starting a task, the implementation agent must:

1. Read `README.md`.
2. Read `AGENTS.md` if it exists.
3. Read the relevant project specifications.
4. Inspect the existing repository structure.
5. Identify existing components and services that may be reused.
6. Identify dependencies and affected modules.
7. Identify unresolved decisions.

The agent must explain its understanding of the assigned task before making substantial changes.

### Step 2 — Define the task

Every task must have:

- A clear objective.
- Relevant specification references.
- Expected behaviour.
- Files or modules likely to be affected.
- Acceptance criteria.
- Required tests.
- Known dependencies.

If requirements conflict or are unclear, the agent must identify the conflict instead of inventing a decision.

### Step 3 — Implement only the assigned scope

The agent must:

- Work only within the approved task scope.
- Follow the existing architecture.
- Reuse approved design-system components.
- Maintain separation of concerns.
- Avoid unnecessary dependencies.
- Preserve existing functionality.
- Keep changes small enough to review.

Do not combine unrelated features into one task.

### Step 4 — Test

Run the relevant checks.

These may include:

- Unit tests.
- Integration tests.
- Type checks.
- Linting.
- Build checks.
- API tests.
- Database migration tests.
- Security tests.
- Manual interaction checks.

The agent must report the actual command and result.

A test that was not run must not be reported as passing.

### Step 5 — Present the result

The agent must explain:

- What was implemented.
- How it works.
- Which files changed.
- Which tests were performed.
- What remains incomplete.
- Any known limitations.

For visual work, show the actual running application or available screenshots.

Do not present a static mockup as a working feature.

### Step 6 — Product-owner approval

The product owner reviews the implementation.

Possible outcomes:

- Approved.
- Changes requested.
- Rejected.
- Further investigation required.

The agent must wait for approval before proceeding to the next dependent component.

### Step 7 — Commit approved work

Once approved:

- Review the final diff.
- Remove accidental files and debugging code.
- Confirm no secrets are included.
- Run relevant checks again.
- Create a meaningful Git commit.
- Update project status.

### Step 8 — Move to the next task

Proceed only after the current task is sufficiently complete and approved.

---

## 6. Component-level approval

Approval must happen at the component level where applicable.

For example, a landing page may be developed in this order:

1. Navigation.
2. Hero.
3. Social platform integration section.
4. Features.
5. Persona Intelligence.
6. How It Works.
7. Product Showcase.
8. GitHub Integration.
9. Pricing.
10. FAQ.
11. Final CTA.
12. Footer.

This is an illustrative sequence; the detailed frontend specification controls the final component requirements.

### Approval rules

- Approval of the navigation does not approve the hero.
- Approval of the hero does not approve the entire landing page.
- Approval of a frontend component does not automatically approve its backend functionality.
- Approval of a task does not approve unrelated changes.

### Three separate validation types

**Technical validation**

Does the implementation function correctly?

**Visual validation**

Does the implementation match the approved design, responsiveness and interaction requirements?

**Product-owner approval**

Does the result satisfy the actual product requirement?

All three are required where applicable.

---

## 7. Frontend development workflow

Frontend implementation must follow the approved design system and frontend specification.

### Requirements

- Use Next.js and TypeScript.
- Follow the approved PostKore design system.
- Use reusable components.
- Maintain consistent spacing, typography and colours.
- Support responsive layouts.
- Support light and dark themes.
- Implement accessible interactions.
- Use semantic HTML.
- Keep API communication separate from presentation components.
- Avoid unnecessary duplicated code.

### Visual validation

Check relevant screen sizes:

- Mobile.
- Tablet.
- Desktop.

Check relevant interface states:

- Default.
- Hover.
- Focus.
- Pressed.
- Disabled.
- Loading.
- Empty.
- Success.
- Error.

Do not approve a component solely because it looks correct in one screenshot.

### Mock data rules

Mock services and mock data are permitted during frontend-only development.

However:

- Keep mock data clearly separated.
- Never present mock analytics as real analytics.
- Never present mock publishing as successful publishing.
- Never imply a social account is connected when it is not.
- Never claim a payment succeeded without verified confirmation.

When backend integration begins, replace the relevant mock behaviour with real API interactions.

---

## 8. Backend development workflow

The backend must follow the approved backend architecture and API contracts.

### Requirements

- Use Python and FastAPI.
- Keep business logic separate from route handlers.
- Use structured request and response schemas.
- Validate incoming data.
- Enforce backend authorisation.
- Use PostgreSQL through Supabase.
- Apply appropriate Row Level Security policies.
- Keep integration credentials encrypted.
- Use controlled database migrations.
- Implement appropriate error handling.
- Test critical business logic.

### Backend implementation rules

- Do not put business logic directly into large route handlers.
- Do not trust client-supplied user IDs or ownership claims.
- Do not expose internal exceptions or secrets in API responses.
- Do not bypass RLS for convenience.
- Do not create undocumented API contracts.
- Do not introduce unnecessary microservices.

### API contract consistency

Before changing an endpoint, inspect:

- Existing API contract.
- Request schema.
- Response schema.
- Authentication requirements.
- Authorisation rules.
- Error behaviour.
- Frontend dependencies.
- Existing tests.

Changes to shared API contracts must be coordinated with the frontend.

---

## 9. AI Engine development workflow

The AI Engine must follow `06-ai-engine.md`.

Requirements:

- Keep AI functionality modular.
- Use provider-independent abstractions where practical.
- Separate request understanding from generation.
- Separate context retrieval from model execution.
- Validate generated outputs.
- Track model usage and provider costs.
- Respect user consent and privacy settings.
- Preserve user intent during rewriting.
- Distinguish verified information from generated suggestions.
- Keep users in control of generated content.

### AI-specific implementation rules

- Do not invent user information.
- Do not fabricate facts about connected accounts.
- Do not assume a model response is accurate.
- Do not publish generated content without required user approval.
- Do not make unnecessary model calls.
- Do not silently consume credits for failed operations.
- Do not store personal learning data without the appropriate consent.

AI-generated results must be tested against realistic examples and edge cases.

---

## 10. Integration development workflow

All external integrations must follow `08-integrations.md`.

Before implementing an integration:

1. Read the integration specification.
2. Verify the current official provider documentation.
3. Identify required permissions and scopes.
4. Confirm supported capabilities.
5. Identify rate limits.
6. Understand authentication and token refresh.
7. Define failure and retry behaviour.
8. Define how users disconnect the integration.
9. Identify relevant privacy and security requirements.

### Integration rules

- Use official APIs.
- Request only necessary permissions.
- Keep OAuth secrets on the backend.
- Encrypt stored access and refresh tokens.
- Handle revoked permissions.
- Handle expired tokens.
- Respect provider rate limits.
- Verify webhook signatures where applicable.
- Prevent duplicate operations.
- Never fabricate publishing success or analytics.

Do not assume that two social platforms support identical capabilities.

Verify each platform's actual API behaviour before claiming support.

---

## 11. Testing strategy

Testing must be part of implementation, not something postponed until the end.

### 11.1 Unit tests

Test individual functions and modules.

Examples:

- Content validation.
- Credit calculations.
- Permission checks.
- Data transformation.
- AI output processing.
- Scheduling calculations.

### 11.2 Integration tests

Test interactions between modules.

Examples:

- API and database.
- Authentication and authorisation.
- Backend and storage.
- Backend and AI providers.
- Queue and workers.
- Billing webhooks and entitlement updates.

### 11.3 End-to-end tests

Test complete user journeys.

Examples:

- Registration and login.
- Connecting a supported social account.
- Creating and saving a draft.
- Generating AI-assisted content.
- Editing and approving content.
- Scheduling content.
- Viewing publishing results.
- Managing a subscription.

### 11.4 Security tests

Test:

- Authentication boundaries.
- Resource ownership.
- Cross-user data access.
- RLS policies.
- Input validation.
- File uploads.
- Token handling.
- Webhook verification.
- Rate limits.
- Sensitive information exposure.

### 11.5 Regression tests

Whenever a bug is fixed, add a test where practical to prevent the same problem from returning.

### 11.6 Test reporting

Reports must distinguish:

- Passed.
- Failed.
- Skipped.
- Not run.
- Blocked.

Never report a test suite as passing if important tests were skipped or not executed.

---

## 12. Git and GitHub workflow

Git is the version-control system for PostKore.

GitHub is the central repository and collaboration platform.

### 12.1 Branching

Use feature branches for isolated tasks.

Examples:

```text
main
feature/authentication
feature/content-calendar
feature/ai-generation
fix/login-validation
```

Do not perform unrelated experimental work directly on the main branch.

### 12.2 Commit practices

Use meaningful commit messages.

Suggested prefixes:

| Prefix | Purpose |
|---|---|
| feat | New functionality |
| fix | Bug fix |
| ui | Interface changes |
| refactor | Internal restructuring |
| chore | Maintenance |
| docs | Documentation |
| test | Test changes |
| security | Security-related changes |

Examples:

```bash
git commit -m "feat: add content draft creation"
git commit -m "fix: validate login input"
git commit -m "docs: update API authentication guide"
```

### 12.3 Review before merging

Before merging:

- Inspect the diff.
- Confirm task scope.
- Run relevant tests.
- Review security-sensitive changes.
- Check for accidental secrets.
- Confirm documentation is updated.
- Resolve important review findings.

### 12.4 Git checkpoints

Create commits at meaningful, approved milestones.

A commit should represent a coherent unit of work rather than an arbitrary collection of unfinished changes.

---

## 13. AI coding agent rules

Every AI coding agent working on PostKore must follow these rules.

### 13.1 Repository inspection

Before editing:

- Inspect the repository.
- Read project instructions.
- Read relevant documentation.
- Understand existing code.
- Identify affected files.
- Check the current Git state.

Never assume the repository is empty or that a file can safely be replaced.

### 13.2 Architecture protection

The agent must not silently:

- Replace FastAPI with another backend framework.
- Replace PostgreSQL with another database.
- Replace the approved frontend framework.
- Change the agreed navigation.
- Redesign the product.
- Change pricing.
- Change authentication architecture.
- Remove security requirements.
- Change API contracts without coordination.
- Introduce new infrastructure without justification.

If an architectural change appears necessary, explain:

1. The existing decision.
2. The problem with the existing approach.
3. The proposed alternative.
4. Advantages and disadvantages.
5. Migration impact.
6. Cost and maintenance implications.

Wait for approval before implementing the change.

### 13.3 Code quality

Agents must:

- Write readable code.
- Use clear naming.
- Avoid unnecessary abstraction.
- Avoid duplicated business logic.
- Keep modules focused.
- Handle errors explicitly.
- Add tests for important behaviour.
- Remove temporary debugging code.
- Avoid unnecessary dependencies.

### 13.4 Security

Agents must never:

- Commit secrets.
- Expose backend credentials in frontend code.
- Bypass authentication.
- Bypass authorisation.
- Disable security checks to make tests pass.
- Store OAuth tokens in plaintext.
- Log sensitive credentials.
- Use real user data in test fixtures without approval.

### 13.5 Scope control

Agents must not turn a small task into a large refactor.

If unrelated problems are discovered:

- Report them.
- Explain their impact.
- Recommend a separate task.
- Do not silently expand the current task.

### 13.6 Honest implementation status

Every feature must be identified accurately as one of:

- Planned.
- In progress.
- Implemented but untested.
- Implemented and tested.
- Partially implemented.
- Mocked.
- Blocked.
- Approved.

A frontend mockup is not a completed backend feature.

A successful build is not proof that every user workflow works.

---

## 14. Independent review workflow

OpenCode implements the assigned task.

Codex reviews the resulting implementation independently.

### Review sequence

1. OpenCode reads the relevant specification.
2. OpenCode implements the assigned task.
3. OpenCode runs relevant tests.
4. OpenCode reports the changed files and results.
5. The implementation is made available for review.
6. Codex reads the relevant specification and actual code changes.
7. Codex identifies defects, omissions and architectural inconsistencies.
8. Findings are classified by severity.
9. OpenCode addresses approved findings.
10. Tests are rerun.
11. The product owner reviews the final result.
12. Approved work is committed.

### Review severity

| Severity | Meaning |
|---|---|
| Critical | Severe security, data integrity or system failure |
| High | Major feature failure or serious architectural problem |
| Medium | Significant defect or missing requirement |
| Low | Minor defect or maintainability concern |
| Informational | Improvement suggestion |

Critical and high-severity issues must be resolved before approval unless the product owner explicitly authorises a documented exception.

### Reviewer independence

Codex must not assume the implementation is correct because OpenCode reports success.

The reviewer should inspect:

- Actual code.
- Actual diffs.
- Relevant specifications.
- Test coverage.
- Error handling.
- Security boundaries.
- Edge cases.

Do not treat agreement between two AI agents as a substitute for verification.

---

## 15. Documentation maintenance

Documentation is part of the implementation.

Update relevant documentation when changes affect:

- Architecture.
- Database schema.
- API contracts.
- Environment variables.
- Integrations.
- Security requirements.
- Deployment.
- Development workflow.
- User-facing behaviour.

### Documentation rules

- Keep documentation consistent with actual implementation.
- Do not document planned features as completed.
- Clearly label unresolved decisions.
- Remove obsolete instructions when they are superseded.
- Avoid duplicating conflicting architecture decisions.
- Keep examples aligned with the actual code.

The numbered documents in `docs/` remain the main technical reference.

The README should provide project orientation and point to the detailed documents.

---

## 16. Project status tracking

Maintain a `PROJECT_STATUS.md` file at the project root.

It should record:

- Current development phase.
- Current milestone.
- Completed tasks.
- Tasks in progress.
- Pending tasks.
- Known bugs.
- Important blockers.
- Latest approved commit.
- Latest review status.
- Next task.

### Example structure

```markdown
# PostKore Project Status

## Current Phase
Frontend Development

## Current Milestone
Landing Page

## Completed
- [x] Project documentation
- [x] Design system approval

## In Progress
- [ ] Navigation component

## Pending
- [ ] Hero section
- [ ] Features section
- [ ] Pricing section

## Known Issues
- None currently recorded.

## Latest Approved Commit
- Not recorded.

## Next Task
- Implement and validate navigation.
```

Update this file after meaningful development milestones.

Do not mark a task complete simply because code has been generated.

---

## 17. Required agent reporting format

After every assigned task, the implementation agent must report:

### Task summary

- Phase:
- Milestone:
- Task:
- Status:

### Implementation

- What changed:
- Files created:
- Files modified:
- Important technical decisions:

### Validation

- Commands executed:
- Tests passed:
- Tests failed:
- Tests skipped:
- Manual checks:

### Git

- Current branch:
- Commit:
- Uncommitted changes:

### Remaining work

- Known limitations:
- Outstanding issues:
- Blockers:
- Recommended next task:

Reports must reflect the actual repository state.

Do not invent commit hashes, test results, or completed functionality.

---

## 18. Approval gates

The product owner should approve major development stages.

| Gate | Approval requirement |
|---|---|
| Documentation review | Agent understands project specifications and unresolved decisions |
| Frontend foundation | Application runs and approved design-system rules are followed |
| Frontend milestone | Components are responsive, functional and visually reviewed |
| Backend foundation | API starts, migrations work and security boundaries are documented |
| AI Engine milestone | AI workflows, costs, user controls and outputs are testable |
| Integration milestone | Provider permissions, authentication and failure handling are verified |
| End-to-end milestone | Core user journeys work across frontend and backend |
| Production readiness | Security, monitoring, deployment and recovery requirements are satisfied |

A short reading period alone is not proof that an agent understands the project.

Require the agent to summarise relevant specifications and identify important constraints before implementation.

---

## 19. Learning and knowledge transfer

PostKore is also an engineering learning project.

The implementation process must help the product owner understand the system rather than hide all engineering decisions behind AI-generated code.

Agents should explain:

- Why a particular approach was selected.
- How important components interact.
- What a function or module is responsible for.
- How data moves through the system.
- Why a dependency is needed.
- What trade-offs exist.
- How errors are handled.
- How to test the implementation.
- How to maintain the feature later.

### Learning rules

1. Do not hide important architectural decisions.
2. Explain unfamiliar concepts when they affect the implementation.
3. Prefer concrete, runnable examples when teaching.
4. Do not overwhelm the product owner with unrelated theory.
5. Allow the product owner to inspect and question implementation decisions.
6. Do not assume that generated code is understood merely because it compiles.
7. Encourage independent debugging and technical reasoning.

The goal is to develop both the product and the engineering knowledge needed to maintain it.

---

## 20. Definition of Done

A task is considered complete only when the applicable requirements below are satisfied.

### Product

- [ ] The requested behaviour is implemented.
- [ ] The implementation follows the approved specification.
- [ ] No unapproved product changes were introduced.

### Code

- [ ] Code is readable and maintainable.
- [ ] Existing functionality is preserved.
- [ ] Error handling is appropriate.
- [ ] No unnecessary dependencies were introduced.

### Testing

- [ ] Relevant tests were executed.
- [ ] Important failures were resolved.
- [ ] Relevant edge cases were checked.
- [ ] No test result was fabricated.

### Security

- [ ] Authentication and authorisation are correct.
- [ ] Sensitive information is protected.
- [ ] No secrets were committed.
- [ ] Relevant security requirements were checked.

### Review

- [ ] Implementation was reviewed.
- [ ] Important review findings were addressed.
- [ ] Product owner approved the result.

### Documentation and Git

- [ ] Relevant documentation was updated.
- [ ] Project status was updated.
- [ ] Changes were reviewed.
- [ ] Approved work was committed.

A task may be marked partially complete when some requirements remain outstanding, but the remaining work must be documented clearly.

---

## 21. Rules for handling unresolved decisions

Not every product or technical decision has been finalised.

When an agent encounters an unresolved decision:

1. Identify the affected specification.
2. Explain what remains undecided.
3. Explain the available options.
4. Describe the technical and product implications.
5. Recommend an option when appropriate.
6. Wait for approval if the decision changes the product or architecture.

Do not convert a proposal into an approved decision simply because implementation has started.

External provider capabilities, prices, API permissions and policies must be verified against current official documentation.

---

## 22. Development workflow summary

The complete development cycle is:

```text
READ DOCUMENTATION
        |
        v
UNDERSTAND REQUIREMENTS
        |
        v
DEFINE SMALL TASK
        |
        v
IMPLEMENT WITH OPENCODE
        |
        v
RUN TESTS
        |
        v
REPORT RESULTS
        |
        v
INDEPENDENT CODE REVIEW
        |
        v
ADDRESS REVIEW FINDINGS
        |
        v
PRODUCT OWNER APPROVAL
        |
        v
COMMIT APPROVED WORK
        |
        v
UPDATE PROJECT STATUS
        |
        v
NEXT TASK
```

The workflow applies to frontend, backend, AI Engine, integrations and infrastructure work.

---

## 23. Final development principle

PostKore must be developed as a real software product, not as a collection of generated code files.

The architecture must remain understandable.

The implementation must remain testable.

The product owner must retain control.

AI agents must operate within documented boundaries.

Every meaningful feature must be implemented, validated, reviewed and approved before the project moves forward.

**Build deliberately. Understand the system. Verify the work.**
