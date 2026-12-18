
# 09 --- Monetization and Billing

**Product:** PostKore  
**Document status:** Working monetization specification  
**Last updated:** 23 November 2026  
**Source of truth:** This document, together with the Project Blueprint, Backend Architecture, API Contracts and AI Engine specifications.

---

## 1. Purpose

This document defines PostKore's proposed free experience, paid subscription tiers, AI generation credits, trial offer, billing responsibilities and usage rules.

It separates agreed product principles from provisional pricing and unresolved commercial decisions.

### Decision labels

- **Confirmed direction:** A principle explicitly agreed during product planning.
- **Proposed:** A recommended structure that still needs final approval or validation.
- **Unresolved:** A decision that must be made before implementation or launch.
- **External verification:** A provider capability, price, legal requirement or API behaviour that must be checked against current official documentation.

---

## 2. Monetization principles

### Confirmed direction

1. PostKore is a social media management SaaS with AI deeply integrated; it is not only a caption generator.
2. Users should be able to register and use a permanent Free experience.
3. Manual social media management should remain free, subject to reasonable product limits and external platform restrictions.
4. Users should not have to subscribe merely to write, edit, organise, draft, schedule or publish content they created themselves.
5. Paid plans primarily provide more AI assistance and additional premium capabilities.
6. AI generation allowance applies across supported platforms; users choose how to use their allowance.
7. The pricing page should present paid plans, not a separate Free pricing card.

### Product principle

**Free users can manage their social media themselves. Paid users get more AI assistance and premium capabilities that make the workflow more powerful.**

Do not artificially restrict basic manual functionality to force subscription upgrades.

---

## 3. Paid subscription plans

### Proposed monthly prices and AI credits

| Plan | Monthly reference price | Proposed AI generation credits |
|---|---:|---:|
| Starter | $9/month | 100/month |
| Creator | $19/month | 400/month |
| Pro | $29/month | 1,000/month |

These are the current planning baseline, not a final financially validated offer. The credit allowances must be reviewed after real model usage, token consumption and infrastructure costs are measured.

### Proposed feature comparison

| Feature | Starter — $9 | Creator — $19 | Pro — $29 |
|---|---|---|---|
| Social account management | Included | Included | Included |
| Content calendar | Included | Included | Included |
| Manual content creation | Included | Included | Included |
| Draft management | Included | Included | Included |
| Scheduling and publishing | Included | Included | Included |
| Media Library | Included | Included | Included |
| AI generation credits | 100/month (provisional) | 400/month (provisional) | 1,000/month (provisional) |
| AI writing assistance | Included | Included | Included |
| AI Persona | Basic | Advanced | Advanced |
| Multi-platform campaigns | Not included | Included | Included |
| AI-powered recommendations | Basic | Enhanced | Advanced |
| Performance insights | Basic | Detailed | Advanced |
| Personal learning | Basic | Included | Included |
| Advanced AI capabilities | Not included | Selected capabilities | Full access; scope to be defined |

### Starter — $9/month

**Positioning:** For individuals who want AI assistance while managing their social media.

Proposed inclusions:

- 100 AI generation credits per month.
- Basic AI Persona.
- AI writing assistance.
- Basic AI-powered recommendations.
- Basic performance insights.
- All shared core manual social media management features.

### Creator — $19/month

**Positioning:** For creators and individuals managing a consistent social media presence.

The plan description must use the cumulative structure:

**Everything in Starter, plus:**

- 400 AI generation credits per month.
- Advanced AI Persona.
- Multi-platform campaigns.
- Enhanced AI recommendations.
- Detailed performance insights.
- Advanced personal learning.
- Selected additional AI capabilities.

### Pro — $29/month

**Positioning:** For users who want the highest level of AI assistance and the most advanced available workflow.

The plan description must use the cumulative structure:

**Everything in Creator, plus:**

- 1,000 AI generation credits per month.
- Full access to the defined advanced AI capabilities.
- More sophisticated content adaptation.
- Advanced AI recommendations and performance insights.
- The highest available level of AI-assisted learning and workflow support.

### Feature-definition caution

The labels Basic, Advanced, Enhanced, Detailed, Selected capabilities and Full access are not implementation-ready definitions. Define precisely what changes between tiers before launch.

Do not invent expensive or unnecessary features solely to make Pro appear more valuable. Premium differences must represent real additional user value and sustainable operating costs.

---

## 4. Permanent Free experience

### Confirmed direction

The permanent Free experience is not a paid pricing tier and should not appear as a fourth card alongside Starter, Creator and Pro.

Proposed Free capabilities:

- Manual content creation.
- Manual editing and formatting.
- Draft creation and management.
- Content organisation and calendar use.
- Manual scheduling and publishing, subject to reasonable limits and platform/API restrictions.
- Core Media Library functionality, subject to reasonable storage limits.
- A small AI generation allowance, if approved and financially sustainable.

### Unresolved

- Whether Free receives a non-zero monthly AI credit allowance and the exact quantity.
- Free account connection limits.
- Free storage limits.
- Any reasonable scheduling or publishing limits.
- Which basic analytics are available without a paid plan.

Do not describe Free users as unable to manage social media manually.

---

## 5. Seven-day trial offer

### Proposed structure

The seven-day trial is an offer attached to a paid plan, not a separate fourth plan.

| Selected trial | Trial experience |
|---|---|
| Starter | Starter features for seven days |
| Creator | Creator features for seven days |
| Pro | Pro features for seven days |

Proposed flow:

1. A person registers and enters the permanent Free experience.
2. They explore PostKore without a trial countdown starting automatically.
3. They choose which paid plan they want to try.
4. They explicitly activate that plan's seven-day trial.
5. They receive the selected plan's trial entitlements and a separately defined trial credit allowance.
6. At expiry, they either subscribe or return to the permanent Free experience.

### Trial safeguards and unresolved decisions

- Trial should be user-initiated, not automatically started at signup.
- Trial credit allowance must be separately defined; do not automatically grant the entire monthly allowance for a seven-day period without cost analysis.
- Decide whether a payment method is required to activate a trial.
- Decide whether each account may claim one trial total or whether different plan trials are allowed.
- Add reasonable abuse prevention without unfairly blocking legitimate users.
- Define trial expiry, reminders, conversion, cancellation and entitlement downgrade behaviour.
- Do not imply that a trial automatically charges the user unless the checkout flow and disclosures clearly explain this and the policy is approved.

---

## 6. AI generation credit system

### Proposed allowance

- Starter: 100 credits/month.
- Creator: 400 credits/month.
- Pro: 1,000 credits/month.

The monthly quantities are provisional pending cost validation.

### Proposed credit rules

1. One credit represents one successful AI-generated content output, subject to the final feature-cost policy.
2. Manual editing, formatting and rearranging content do not consume AI credits.
3. AI-powered rewriting, generating alternatives or creating new content consumes credits.
4. Each separately generated platform-specific campaign version consumes credits.
5. Each individual generated post in an X thread consumes one credit under the current proposed rule.
6. Failed generations caused by PostKore or an AI provider error should not unfairly consume the user's allowance.
7. The backend calculates credit cost; never trust a client-supplied credit cost.
8. Credit allocation, reservations, consumption, refunds and ledger entries must be atomic and auditable.
9. Prevent duplicate consumption when a client retries a request or a network response is lost.
10. Clearly show the user the estimated or applicable credit cost before an operation where the cost may not be obvious.

### Unresolved credit policies

- Exact cost for complex generation workflows that require multiple model calls.
- Whether all outputs cost one credit or whether expensive tasks use weighted credits.
- Monthly reset date and timezone.
- Whether unused credits expire or carry over.
- Behaviour when a user exhausts their allowance.
- Whether extra credit packs or overages will ever be offered.
- Refund treatment for partial results, provider timeouts and ambiguous outcomes.

The system should distinguish a user's plan allowance from infrastructure abuse limits and actual provider cost tracking.

---

## 7. AI cost validation and pricing sustainability

Before finalising credit quantities, benchmark representative workflows:

- Short caption generation.
- Long-form post generation.
- AI writing assistance and targeted rewriting.
- Multi-platform campaign generation.
- X thread generation.
- Persona-heavy generation.
- Quality evaluation and controlled regeneration.

For each workflow, record:

- Model/provider and model version.
- Input tokens.
- Output tokens.
- Number of model calls.
- Actual provider charge.
- User, plan and feature.
- Success/failure outcome.
- Credits reserved, consumed or refunded.

Calculate expected and worst-reasonable monthly usage costs for each tier. Include payment processing, hosting, database, storage, monitoring, background jobs and other operational costs when assessing margins.

Illustrative arithmetic only: if an average successful generation cost $0.01, then 100 such generations would cost $1 in inference. This is not a provider quote or a verified PostKore average. Actual costs must be measured using the selected model/provider and real usage patterns.

Do not assume every feature has the same inference cost merely because each is described as one credit. A simple output may require fewer tokens and calls than a multi-platform campaign or a long X thread.

---

## 8. Billing provider responsibilities

### Proposed division of responsibility

**Paddle (if selected)**

- Checkout and payment collection.
- Subscription creation.
- Recurring renewals.
- Payment status and transaction records.
- Subscription cancellation and plan changes, subject to supported workflows.
- Verified webhook events.

**PostKore backend**

- Internal plan and entitlement state.
- AI credit allocation.
- Credit balance and ledger.
- Credit reservations, settlement and refunds.
- Trial entitlements and trial credit allowances.
- Usage limits and plan enforcement.
- Reconciliation between provider subscription state and PostKore access.

The frontend must not be the source of truth for billing status, plan entitlements or credit balances.

### Paddle-specific consideration --- verify before implementation

Paddle's native usage-based billing has been considered. Its native usage allowances have a known trial compatibility limitation in the current planning research: subscription prices using native usage allowances cannot currently have trial periods in the beta implementation.

Because PostKore wants plan-specific seven-day trials, the proposed initial approach is to manage AI credits inside PostKore while using Paddle, if selected, for subscription payments.

This provider limitation and beta status are time-sensitive. Re-check current official Paddle documentation before implementation; do not treat this note as a permanent provider guarantee.

---

## 9. Regional pricing

### Proposed direction

- Use USD as an internal reference price.
- Consider fixed regional price points rather than recalculating the displayed price from daily FX movements.
- Approximate geolocation may help display a relevant regional price, but it is not proof of billing country or settlement currency.
- Let users review the currency and amount before checkout.
- Clearly show the final payable amount and currency at checkout.

### Unresolved

- Whether regional prices will launch with the first paid plans.
- Which countries and currencies are supported by the selected payment provider.
- Tax handling, invoicing and merchant-of-record responsibilities.
- Final regional price table.

---

## 10. Pricing page requirements

The public pricing page should show three paid plan cards only:

- Starter — $9/month.
- Creator — $19/month.
- Pro — $29/month.

Each card should show:

- Monthly price.
- Monthly AI generation credits.
- Main intended audience/use case.
- Included features.
- Trial offer, if approved.
- Clear plan-selection action.

Creator must say **Everything in Starter, plus**. Pro must say **Everything in Creator, plus**.

The page may say:

**Start for free. Upgrade when you need more AI assistance.**

Do not show Free as a fourth paid plan card. Do not imply manual drafting, organising, scheduling or publishing requires a subscription.

---

## 11. Billing and credit security requirements

- Verify all payment-provider webhooks using the provider's required signature mechanism.
- Make webhook processing idempotent.
- Never trust frontend claims that a payment succeeded.
- Reconcile subscription state and entitlements on the backend.
- Keep provider secrets backend-only.
- Never store raw payment card details in PostKore.
- Record plan changes, credit grants, reservations, consumption, refunds and adjustments in an auditable ledger.
- Prevent race conditions and duplicate credit spending.
- Apply rate limits and abuse controls separately from plan allowances.
- Ensure users can only inspect their own billing and credit records.
- Clearly handle payment failure, cancellation, expiry, refunds and chargebacks.
- Follow applicable privacy, consumer protection, tax and payment-provider requirements.

---

## 12. Open decisions before implementation

1. Confirm the exact feature entitlements for Starter, Creator and Pro.
2. Measure representative AI costs and validate 100/400/1,000 credits.
3. Define the Free AI allowance and reasonable manual-use limits.
4. Define trial eligibility, payment-card requirement and trial credits.
5. Define monthly credit reset, expiry and rollover.
6. Define exhaustion, upgrades, downgrades, cancellation and refunds.
7. Select the payment provider after checking current country, age/ownership, product and settlement requirements.
8. Decide whether regional pricing launches immediately.
9. Verify the selected provider's current subscription, trial, webhook and tax capabilities.

Until these decisions are approved, treat the plan matrix and credit quantities as provisional product proposals rather than final contractual promises.
