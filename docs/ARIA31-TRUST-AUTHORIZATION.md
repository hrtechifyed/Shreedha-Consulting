# ARIA 3.1 — Trust & Authorization Layer (proposal, not deployed)

Status: **architecture design only**. No production authorization enforcement, credential exchange, live A2A transmission, approval service, or external policy service is implemented by this document. Zero-spend, synthetic-only, human-accountable.

## End-to-end contract
1. **Human initiator**: an authenticated principal proposes a specific action. Do not pass their raw access token to downstream agents.
2. **Agent identity**: separately authenticate each executing agent and each delegation hop; an agent's claims or A2A card are not proof of identity.
3. **Request envelope**: bind actor, agent, tenant, action, target, canonical parameter digest, policy version, request ID, timestamp, and delegation chain. Fail closed for missing or unverifiable fields.
4. **Policy decision point (PDP)**: evaluate the intersection of human grants, agent grants, tenant policy, and explicit delegation bounds. A deny at any layer wins. Decision is `allow`, `deny`, or `require_approval`; these are **authorization** outcomes, not ARIA's advisory governance `allow/hold/block/escalate` vocabulary.
5. **Approval gate**: only eligible requests marked `require_approval` may proceed to an authenticated human approver. Issue an opaque, short-lived, single-use approval tied to the exact action, target, parameter digest, principal, agent, and policy version. Changed parameters, expiry, revocation, replay, or a different agent force fresh evaluation.
6. **Enforcement point (PEP)**: verify the PDP decision and approval grant **immediately before execution**. No external writes, messages, or permissions changes occur on advisory output alone. Recheck every A2A delegation boundary.
7. **Audit**: append privacy-minimized events for proposed request, identity checks, decision, approval, execution attempt and result, with correlation IDs and digest chaining. Hash chains are tamper-evident only when roots are independently anchored; do not claim immutable audit or nonrepudiation without an independent trust anchor.

## Suggested decision model
- Read-only discovery: `allow` only if both identities and policy permit it; otherwise `deny`.
- External write or send: `require_approval` by default when policy permits a human gate; otherwise `deny`.
- Missing accountable human, unknown permissions, invalid signature, stale policy, expired grant, or conflicting delegation: `deny` / fail closed.
- Advisory governance `hold` or `escalate` never automatically becomes technical authorization.

## Threat-driven offline acceptance tests
- User allowed, agent denied → deny; agent allowed, user denied → deny.
- Changed target or parameters after approval → deny.
- Approval expired, revoked, reused, or issued for another agent → deny.
- Delegated agent expands permissions → deny.
- Missing human approver or unverified identity → deny.
- Authorized read-only action → allow without unnecessary approval.
- Eligible external write → require_approval; no execution until grant validated.
- Audit record changed → local digest check fails; independent anchoring remains unverified.

## Boundaries and release gates
This proposal must not be described as an installed security control. Do not use browser localStorage as a credential vault or security enforcement boundary. No paid Permit dependency is required; Permit is a design reference only. First implement a pure offline decision engine and fixture tests on a separate branch. Then security review, browser regression, independent audit review, and explicit founder approval before any runtime integration, merge, or deployment.

P6 remains **partially verified**: the historical HTTP 200 JSON-RPC exchange had an unmatched exact ACK. Consent was consumed; no repeat live test without new consent. P7 human pilot and independent HR/OD methodology review remain unverified.
