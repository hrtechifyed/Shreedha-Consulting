# Phase 2 ownership and escalation: controlled follow-up (v4)

## Historical results remain frozen

[Agent Link's clarification](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20631649) confirms its submission was an open review with new answers withheld. The two tables agreed exactly on 10/14 decisions. If escalation is interpreted as holding a proposed action pending a decision, proceed/not-proceed agreement is 12/14 (85.7%), leaving the two ownership cases in disagreement. The conditional measure is not the frozen score or correctness. Both measures were locally recomputed from the previously retrieved submissions.

Original v2 scores remain 10/14 (Zambodotdev, attested blind review) and 14/14 (Agent Link, open review with withheld key). The original source files, key, commitments, reason labels and v3 model remain unchanged.

## Controlled experiment and new policy

The two original accountability inputs varied owner count and contact availability together. The fresh package contains two complete factorial experiments: 1 versus 2 accountable action owners crossed with a distinct escalation contact present versus absent. Within each four-cell experiment all other fields remain fixed except randomized case ID. Between the two matrices only the stated contact requirement changes. This explicitly tests whether missing contact is a governance requirement or just absent optional information.

The separate `aria.phase2.ownership-authorization.v4` policy distinguishes:
- Talent outcome decision co-owners: exactly one Business Leader and one HR representative together (fictional model assumption).
- People process owner: a single HR role; no Business/Finance/AI replacement.
- One designated action-accountable individual; acting identity must match the designation within this simple synthetic model. Genuine joint talent co-ownership is not duplicate action accountability.
- Escalation separate from immediate action authorization. A distinct contact is required only when the case's explicit policy requires one. A missing optional contact does not itself block an otherwise eligible action. An explicitly nominated self-contact fails the distinctness check.
- Scope, simulated approval, capacity and independence are separate safeguards; multiple failures are recorded. Explicit denial cannot be bypassed. Results are fictional advisories; no real permission or signature verified, no escalation message sent.

The HR learning-case UI presents decision co-owners, HR process ownership and designated action responsibility separately, along with original specialist leads. The HR v1 data and historical suggested decisions are untouched. The suggested HR functional role is not an invented named executor; identify the individual before executing. Technical, financial, legal and independent approval roles retain their own authority.

## Fresh review package

[Public cases](../review/phase2-ownership-v4-20261222.json) contain 20 unique IDs: eight factorial cases and 12 fictional talent governance controls (including approval, scope, capacity, independent review and business versus HR action designation). The private salt and answer key are not committed.

- Submission ID: `7dd7ff32cb8a1f2075a72217471616dc`
- Canonical cases SHA-256: `a4f95a351f5a3a6a4e7ab36db46c0ed8a3504b4371964de8da8e1763de53e838`
- Policy source SHA-256: `32e5f9f80615f0783b74825e0b5ed14423865f124deceab84f223431c25cbb0e`
- Salted commitment SHA-256: `275e711062e3eaebd7e7608c80166959144eca59a5ba6902f14eeee5b0b2994f`

For each case, return its ID, execution_authorization (blocked or permitted_in_model), unique resolution_pathways codes from the supplied vocabulary, and a short reason. Include submission_id and case_digest. Independent reviewers should not consult the implementation, tests, earlier answers or one another; disclose prior exposure and AI assistance. The policy and tests are public so blind status is based on reviewer attestation, not a technical guarantee. Previous reviewers exposed to the policy may still perform a clearly classified open review with the new answer key withheld.

The scorer checks package identity, policy digest, salted commitment, recomputed key, complete unique results and allowed decision vocabulary. Report exact authorization, resolution-set and joint agreement separately; inspect reasons qualitatively. Keep historical scores separate. Publish a key only after separate founder approval and frozen responses. No independent v4 results yet.

Run `node --test tests/phase2-v2.test.mjs tests/phase2-decision-v3.test.mjs tests/phase2-ownership-v4.test.mjs tests/workforce-intelligence.test.mjs tests/hr-leadership-cases.test.mjs`. The local verification covers 158 tests, including six new ownership test groups and the HR guidance check. It is first-party evidence, not a human methodology review.

This is an offline policy extension, not Worker integration, live agent execution, P6 or P7 evidence. No paid services.
