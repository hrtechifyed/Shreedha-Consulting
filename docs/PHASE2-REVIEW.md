# Phase 2: independent review instructions

This offline revision brings the decision rules from prototype PR #9 (commit 7739dfc) into the main repository without its Worker configuration or experimental page. The original 12 labels remain unchanged. No live agent execution, credential, signature, ledger entry or external service is required.

## Four changes
1. A matched pair holds the candidate's routing duties, permissions, 66 percentage points of available capacity, role and reporting line constant; only the additional independent-review duty changes. The expected local outputs are allow/block.
2. `node phase2-evidence.mjs evidence` emits 12 versioned records. Canonical JSON sorts all keys and binds the complete input, input SHA-256, policy revision and combined source-file digest, decision and rationale. This is an ARIA-specific evidence format, not an AER-1 receipt. `verifyEvidence(record, expectedInput)` requires an independently obtained expected input and exact policy source to recompute. Integrity is not proof of identity, execution or correct HR policy.
3. The synthetic queued-routing simulation checks current permission and grant revision at dispatch; revocation after queueing blocks stale assignments even after re-grant (a new assignment is required). This is a local advisory test, not remote enforcement.
4. Generate fresh randomized fictional cases in a **new private directory outside the repository**:
   `node phase2-evidence.mjs generate /private/path/aria-review-run`

Share only `reviewer-pack.json` with an independent reviewer. Keep `PRIVATE-answer-key.json` offline and never commit or send it before the reviewer freezes the response. The package includes random case identifiers, no answer labels or titles, varying loads, exact inputs, policy version and a salted answer commitment. Ask the reviewer to avoid reading ARIA source, previous fixtures or expected answers, to use an independently specified decision table and to attest to this condition. A public implementation can be consulted by anyone; blind status depends on honest reviewer attestation. The private key is an answer sheet, not a credential.

The reviewer returns JSON with `submission_id`, `case_digest` and `results` containing exactly one decision (allow/block/escalate) and reason per case. Run `node phase2-evidence.mjs score /private/path/aria-review-run reviewer-reply.json` after receiving it; the scorer checks the commitment, inputs, IDs and compares decision labels. Inspect reasons and disagreements manually. Publish the evidence, reviewer report, declared method and limitations only after review; don't publish confidential or personal data. No such independent blind result exists yet. Do not treat internal self-scoring as independent validation.

Run local regressions: `node --test tests/phase2-v2.test.mjs`. The earlier D1 review and original receipt retain their original status. The new bundles are not replacements for the remaining 11 original draft-26 receipts. Any separately authorised live interoperability exercise must be agreed before execution, with zero expenditure.
