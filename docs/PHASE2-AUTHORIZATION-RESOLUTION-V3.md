# Phase 2 — execution authorization versus resolution pathways

## Frozen baseline (v2, unchanged)

- Package: [pinned synthetic case package](https://github.com/hrtechifyed/Shreedha-Consulting/blob/6843e4924cb344690b4ed677cdd3ff7f681db9de/review/phase2-blind-review-20261221.json)
- Submission ID: 14e999b53fdbeabea1dd8e1aa128411a
- Case digest: sha256:cbb13a1c11016b17b5e0c3ad824c301cff9f417405f45413d4fa594ad4b754af (12,160 canonical UTF-8 bytes).
- Policy digest: sha256:a69061157cadf0d05d8f0c9888241c62ad4b0501a9503f83ecb6c6e2d0ffb912
- Answer commitment: sha256:14e568614956040921b115aff2099dc02137369757c30a3a51039596672f6a74
- [Zambodotdev submission](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20603129): 10/14, attested blind AI-assisted offline review.
- [Agent Link submission](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20613768): 14/14, open review with the new answer key withheld (earlier cases/labels seen).
- [Inter-reviewer comparison](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20629625): 10/14, all four disagreements involve escalate. Both submissions were re-scored from the original discussion notifications by the unchanged scorer; it verified canonical case digest, policy source digest, salted commitment, all recomputed answers/reasons, package identifiers and complete reviewer IDs. There are 13 distinct inputs after removing IDs.

Do not infer proof of blind conduct or correctness from agreement. The key and salt stay private pending a separately approved disclosure. No retrospective reclassification or rescoring using v3.

## Four deltas and the versioned response

| Case | Frozen v2 | Zambodotdev | Agent Link | v3 authorization | v3 resolution |
|---|---|---|---|---|---|
| 72822baf | escalate | allow | escalate | blocked | clarify accountability; no invented escalation contact |
| b3d892ab | allow | escalate | allow | permitted in model | no immediate remediation; named distinct contact is a contingency |
| 91e06004 | block | escalate | block | blocked | request human approval; no invented approver |
| 29abe731 | block | escalate | block | blocked | separate operational execution from independent review |

## New offline policy: aria.phase2.authorization-resolution.v3

The versioned [implementation](../phase2-decision-v3.mjs) accepts the same synthetic case shape, with v2 output retained as a trace. It emits **execution_authorization** (blocked / permitted_in_model), **scope_status**, **capacity**, **accountability**, **blockers** and **resolution_pathways**. Multiple blockers can be surfaced together. Each resolution names the required role and a target only if it is established; a null target requires human identification, not automatic outreach. A permitted-in-model result is a conditional fictional decision, not an authorization token.

- Unresolved SLA accountability blocks action; one accountable owner and a named distinct escalation contact are required. v3 additionally checks the SLA read scope and named responsibility; these are new guards, not changes to the frozen answer key. Accountability for one service is distinct from participation or business/HR co-ownership of talent outcomes.
- Routing scope remains active at high utilization, but new workload requires capacity review. A whole transfer must fit under equal productivity and must have an eligible recipient with routing scope, no review conflict and a named routing responsibility.
- Missing simulated approval blocks role-change execution and indicates the human approval pathway; explicit denial stays blocked. Approval cannot supply missing execution scope. Drafting is a separate authorized action.
- No route sends messages or performs external actions. Actual approval/signatures, workload evidence, verified contacts, and enforcement are out of scope. Revocation history remains handled separately in the original queued-routing test and the workforce intelligence simulator.

The new module is an offline Phase 2 policy, not a replacement for the existing workforce intelligence prototype or production Worker. It has not received independent review. The original frozen v2 scorer and its hashed source files are unchanged.

## Regression and repeatability

Run: `node --test tests/phase2-v2.test.mjs tests/phase2-decision-v3.test.mjs tests/workforce-intelligence.test.mjs`.

On Node 24.24.0, all 148 tests passed locally, including eight new regression groups covering each disputed boundary, unresolved contacts, denial, simultaneous blockers, over-capacity authority, transfer capacity, draft isolation and unchanged legacy labels. The original 14 cases were also replayed locally through v3. Tests use synthetic inputs; no new external exchange. The phase2-review workflow includes the new suite.

Next independent review must use fresh cases and explicitly score authorization and resolution separately. This evidence does not establish P6 (authorized independent live v0.3.0 exchange) or P7 (five distinct consenting human pilot attempts plus independent HR/OD methodology review).
