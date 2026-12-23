# ARIA workforce intelligence — methodology and boundaries

## Existing source audit (main at fd6e5aac)

- `cloudflare-worker/src/workforce.mjs` accepts exactly seven worker fields. Utilization is supplied, not derived. Below 50% triggers low utilization, above 100% over capacity, all else within pilot band. Headroom = max(0, 100 − supplied percentage), excess = max(0, supplied percentage − 100). Different denominators prohibit treating percentage points as transferable workload. Shared duty labels flag possible overlap. Permission categories are claimed read/non-read scopes; no verification or enforcement. Worker assessment produces no external action.
- `phase2.mjs` v2 is an offline synthetic decision table: one accountable owner and separate escalation contact for SLA; routing permission for routing; whole excess transfer to separate qualified recipient with sufficient equal-productivity headroom, never independent audit/review; draft permission for draft; execution permission plus simulated approval for execution. The original blind-pack labels and sources are unchanged. No actual approval or permission verified.

## Separate prototype: aria.workforce.intelligence.prototype.v2

Effective capacity = capacity estimate minus reserved capacity. Utilization = 100 × committed demand / effective capacity. Workload estimates must share a planning horizon and comparable units; use task-level demand, not percentage-point arithmetic. A new task adds the estimated effort; a proposed transfer moves existing work, by default as a whole task. The prototype recommends assignments, not actual transfer or execution. Comparable units are a declared assumption, not verified.

Illustrative bands: <60% potentially spare, 60–<85 healthy, 85–100 near capacity, >100–120 over capacity, >120 critical. They supersede neither v1's flags nor business-specific agreed thresholds. A reserve can justify low utilization. Supply capacity, reserve and demand explicitly. Validate each empirically through throughput, reliability, resource budgets, deadlines and task complexity. Missing/invalid input fails evaluation.

Decision order: permission and capability; segregation of duties; an accountable owner and separate escalation contact; approval where required (execution always requires simulated approval); prospective task capacity and eligible alternate; queue only when the deadline permits. A blocked assignment is distinct from the recommended next step, including escalation. Overload does not revoke the scope. A transfer must pass the recipient's gates and capacity for the proposed amount; affirmative delegation is a recommendation subject to transfer authority and a fresh dispatch check. Source authority is not inferred from the destination's scopes. In the existing separate Phase 2 dispatch simulation, revocation or stale grant revision stops dispatch.

Decision labels ALLOW, DELEGATE, BLOCK, ESCALATE and QUEUE are new prototype outcomes. A missing approval produces pending authorization / ESCALATE and explicitly does not permit execution; an explicit denial produces BLOCK. Approval cannot substitute for missing permission. The model has no live telemetry, real signatures, identity checks, remote permission enforcement, business optimization or runtime execution.

## Review and empirical roadmap

The committed blind review scored 10/14. Disagreement is informative, not a reason to retrospectively adjust the key. See [technical history](TECHNICAL-VALIDATION-HISTORY.md). Test prototype edge cases locally and conduct fresh independent validation of the methodology, role-specific capacity baselines, privacy/security, and a fictional pilot before production use. No additional cost or service activated.

## Open challenge for the second prototype

Use the [offline simulator](https://hrtechifyed.github.io/Shreedha-Consulting/workforce-intelligence.html#simulator) or import evaluateAssignment from workforce-intelligence.mjs. Start each row from the indicated preset. All data are fictional. Report permission, recommendation, units proposed, units retained and any policy objection. Include your method and whether you consulted the tests or source. This is an open challenge.

| Case | Starting preset | Change to try |
| --- | --- | --- |
| Q1 | Revoked in queue | Compare never granted, unchanged, revoked and restored histories. Keep current scope checked. |
| Q2 | Revoked in queue | Select granted throughout, then remove current permission. |
| T1 | 23 units, 22 free | Compare whole, divisible and prohibited policies. |
| T2 | 23 units, 22 free | Reserve ten units on the recipient, then add a review duty. |
| T3 | 23 units, 22 free | Switch to executing a role change with simulated approval. |
| A1 | 129% workload | Forbid transfer and toggle whether the deadline permits waiting. |
| A2 | Missing approval | Give simulated approval but remove execution permission. |

The history belongs to one selected agent and action. Each grant or revocation increments a local counter. A missing enqueue grant, revoked scope or changed revision blocks the queued assignment. An unchanged history still requires current claims. A proposed alternate needs its own fresh check before dispatch. No persistent queue or external grant registry is connected.

Structured audit and independent_review duties override an affirmative independence claim. The simulator assumes these duties conflict with the proposed work. It cannot infer conflicts from arbitrary descriptions. Only an explicitly divisible existing routing batch can be split. The proposed amount is the smaller of comparable demand and spare capacity after reserve. Retained units stay with the source. New work remains indivisible. A prohibition prevents moving work even to an eligible alternate.

## Workforce intelligence v3

The synthetic simulator exposes an input snapshot, policy revision, checks, decision, proposed quantities and single-change alternatives. Replay with explainAssignment(record.input) from the same source revision. A missing claim returns insufficient evidence. Invalid configurations are rejected. A counterfactual changes only the stated assumption, so another control can still block the action. These local records are unsigned and editable. No live dispatch occurs.

The planner accepts fictional monthly counts, costs and skill claims. The editable example uses four agents. Planning demand is one hypothetical assignment per skill, not a simultaneous allocation. Three recent periods above effective capacity flag sustained overload under a fixed capacity assumption. Multiple listed workers indicate overlapping skills, not redundant positions. Eligible cover requires an owner, permission, approval, independence, reviewed quality and enough spare units. Rank by observed agent-wide quality then available units. A candidate remains a suggestion for human review. Check task-specific quality, independence and live scope separately.

Scores weight quality, completion, value attainment, budget efficiency, timeliness and handoff acceptance at 25/20/20/15/10/10. Component contributions cap at 100%. Undefined denominators withhold the composite, except zero spend against a positive budget earns full cost credit. The assumptions are illustrative and no statistical confidence is inferred. Year-one estimates use monthly costs and benefits multiplied by twelve, one setup cost and an editable realization percentage. Gross potential, realizable value and cash savings are different. Missing governance or staffing coverage makes estimates conditional. Use the [strategy simulator](https://hrtechifyed.github.io/Shreedha-Consulting/strategy.html) to compare oversight requirements separately.

Run node --test tests/*.test.mjs with Node 24. The 120 transfer combinations cross ten headroom values with three policies, two permission states and two independence states. They share one scenario family and do not constitute independent reviews. See the [pilot protocol](WORKFORCE-PILOT.md).

## Evidence-first workload measurement (proposed)

For task difficulty, observed tool/model usage, p50/p90/p95 latency and cost, independently reviewed outcomes, redundant steps, and permission-first delegation, see [Agent workload measurement protocol](AGENT-WORKLOAD-MEASUREMENT-PROTOCOL.md). This is a proposed empirical framework; **ARIA's existing load bands and three-period trigger remain illustrative**, not globally accepted standards. Do not treat the demonstration composite as an objective agent-load score. Changes to live workload decisions require new tests and independent review.
