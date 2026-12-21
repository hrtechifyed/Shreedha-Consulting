# ARIA workforce intelligence — methodology and boundaries

## Existing source audit (main at fd6e5aac)

- `cloudflare-worker/src/workforce.mjs` accepts exactly seven worker fields. Utilization is supplied, not derived. Below 50% triggers low utilization, above 100% over capacity, all else within pilot band. Headroom = max(0, 100 − supplied percentage), excess = max(0, supplied percentage − 100). Different denominators prohibit treating percentage points as transferable workload. Shared duty labels flag possible overlap. Permission categories are claimed read/non-read scopes; no verification or enforcement. Worker assessment produces no external action.
- `phase2.mjs` v2 is an offline synthetic decision table: one accountable owner and separate escalation contact for SLA; routing permission for routing; whole excess transfer to separate qualified recipient with sufficient equal-productivity headroom, never independent audit/review; draft permission for draft; execution permission plus simulated approval for execution. The original blind-pack labels and sources are unchanged. No actual approval or permission verified.

## Separate prototype: aria.workforce.intelligence.prototype.v1

Effective capacity = capacity estimate minus reserved capacity. Utilization = 100 × committed demand / effective capacity. Workload estimates must share a planning horizon and comparable units; use task-level demand, not percentage-point arithmetic. A new task adds the estimated effort; a proposed transfer moves an already committed whole task. The prototype recommends assignments, not actual transfer or execution. Comparable units are a declared assumption, not verified.

Illustrative bands: <60% potentially spare, 60–<85 healthy, 85–100 near capacity, >100–120 over capacity, >120 critical. They supersede neither v1's flags nor business-specific agreed thresholds. A reserve can justify low utilization. Supply capacity, reserve and demand explicitly. Validate each empirically through throughput, reliability, resource budgets, deadlines and task complexity. Missing/invalid input fails evaluation.

Decision order: permission and capability; segregation of duties; an accountable owner and separate escalation contact; approval where required (execution always requires simulated approval); prospective task capacity and eligible alternate; queue only when the deadline permits. A blocked assignment is distinct from the recommended next step, including escalation. Overload does not revoke the scope. A transfer must pass the recipient's gates and whole-demand capacity; affirmative delegation is a recommendation subject to transfer authority and a fresh dispatch check. Source authority is not inferred from the destination's scopes. In the existing separate Phase 2 dispatch simulation, revocation or stale grant revision stops dispatch.

Decision labels ALLOW, DELEGATE, BLOCK, ESCALATE and QUEUE are new prototype outcomes. A missing approval produces pending authorization / ESCALATE and explicitly does not permit execution; an explicit denial produces BLOCK. Approval cannot substitute for missing permission. The model has no live telemetry, real signatures, identity checks, remote permission enforcement, business optimization or runtime execution.

## Review and empirical roadmap

The committed blind review scored 10/14. Disagreement is informative, not a reason to retrospectively adjust the key. See [technical history](TECHNICAL-VALIDATION-HISTORY.md). Test prototype edge cases locally and conduct fresh independent validation of the methodology, role-specific capacity baselines, privacy/security, and a fictional pilot before production use. No additional cost or service activated.
