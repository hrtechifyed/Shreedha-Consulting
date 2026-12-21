# ARIA Governance Lab — public case library and moderation policy

**Product:** ARIA by Shreedha Consulting  
**Nature:** Personal learning experiment; synthetic and advisory only  
**Cost ceiling:** ₹0 additional spending

## What the library is

The [public Governance Lab](governance-lab.html) displays 100 fictional governance cases from the *ARIA-100-Governance-Cases.docx* review catalogue. Nine categories contain 15, 10, 15, 10, 10, 10, 10, 10 and 10 cases. Visitors can search and filter, choose Allow/Block/Escalate/Hold, then see the proposed review baseline and rationale. The judgement is entirely local; the library does not invoke the deployed A2A Worker.

**Crucial status distinction:** 12 cases correspond to implemented fixtures in [Phase 2 PR #9](https://github.com/hrtechifyed/Shreedha-Consulting/pull/9); they are not independently validated governance judgements. The other 88 cases are *proposed* and not executed by the Phase 2 engine. Every entry has `official_test: false` until separately reviewed and promoted. Do not equate a matching answer with external validation. `Hold` is a proposed fourth review outcome; the Phase 2 decision interface currently supports only Allow, Block and Escalate.

## HR leadership collection

The [HR leadership case library](hr-leadership-cases.html) adds 92 fictional cases across 23 domains to the original separate 100-case technical catalogue. It uses `data/hr-leadership-cases.v1.json`. Stable IDs use `ARIA-HR-<TOPIC>-NNNN` and do not overlap the original IDs. Each case presents a named HR situation, an explicit AI-assisted proposal, suggested next decision (proceed with safeguards / check more information / ask the responsible leader / stop the proposed action), concrete next steps, business impact and a human decision owner. Every entry is `proposed_for_review` with `official_test:false`. The collection is educational, not jurisdiction-specific legal advice, a validated policy engine, a system for scoring employees or an automated execution capability. No real employee records, private information or external AI calls are used. The same review and contributor moderation process applies. Independent methodology review is still required.

## Stable case identifiers

- Permanent public IDs have format `ARIA-<CATEGORY>-NNNN`, with four digits starting at `0001` for each category.
- Categories: `WCU`, `RCA`, `DAP`, `AIN`, `HIN`, `OST`, `BCM`, `CFR`, `MCI`.
- A case has exactly **one** primary category and one permanent ID; identifiers are never recycled.
- Existing Phase 2 IDs `S1/S2/R1/R2/R3/D1/D2/D3/H1/H2/H3/H4` are kept in the `legacy_id` field. Cite both IDs when corresponding with external reviewers.
- New community cases receive a permanent ID **only after approval**. Do not reserve the next number merely because an issue was filed.
- Duplicate detection requires both mechanical exact-duplicate checks and **human review of semantically similar cases**. Some paired cases deliberately test boundary differences (e.g. 82% vs 83% capacity), so similarity alone is not a reason to delete them.

## Separate contribution process

1. Sign in to GitHub and open a [fictional case proposal](https://github.com/hrtechifyed/Shreedha-Consulting/issues/new?template=governance-case.yml), or a [challenge to an existing case](https://github.com/hrtechifyed/Shreedha-Consulting/issues/new?template=governance-challenge.yml).
2. The issue becomes publicly visible on GitHub. Do **not** include real employees, clients, credentials, private company information, production data, tokens, confidential attachments or identifying personal data.
3. The maintainer checks safety, relevance, submitted permissions and completeness. Search existing cases by concept and compare precise facts, decision boundaries and rationale.
4. **Reject:** unsafe, duplicate with no distinct decision boundary, not usable, or no right to publish. **Request changes:** missing assumptions, unclear actor/authority or weak expected reasoning. **Accept for catalogue:** sufficiently distinct, synthetic, documented and suitable for public discussion.
5. On catalogue acceptance, the maintainer adds a new JSON record with a unique `ARIA-XXX-NNNN` ID and `official_test:false`; the code change goes through a PR and automated uniqueness tests. Cite the contributor and issue when they consent; no auto-publication.
6. A **separate official-test approval** requires expert methodology review, explicit human sign-off, executable synthetic fixtures, deterministic expected results, regression tests, an audit trail and verification of the engine behavior. Change `official_test` to true only as part of that approved code review.

## Responsibilities and permissions

- **Visitors:** Browse all public cases, make private local judgements, propose cases and challenge answers.
- **Contributors:** Submit public issues. No direct rights to the official catalogue, private evaluation dataset, deployment secrets or live agent runtime.
- **ARIA maintainers:** Accept/reject submissions, assign final IDs, review the methodology and merge approved changes. Access is controlled through the existing GitHub repository permissions—not a new public admin password.
- **Independent reviewers:** Assess without necessarily seeing the expected answer first. Reviews must state the scope and limitations and not claim external certification.

## Quality and privacy safeguards

- The case site loads a versioned JSON file and renders content with text nodes, not dynamic HTML.
- The public case library does **not** store visitor decisions, use local storage, authenticate users, make external AI calls or perform agent actions.
- GitHub submissions are public and require a GitHub account. No anonymous form/back-end or email workflow has been claimed.
- Existing A2A endpoint and Worker permissions are unchanged. No live exchange or enforcement is implemented.
- The JSON schema records the original document sequence, unique IDs, categories, legacy references, proposed outcomes, rationale, and review status.
- The automated test checks 100 unique records, expected category counts, 12 unique legacy mappings, mandatory data, original boundary examples and site contribution links. Duplicate *meaning*, factual correctness, accessibility and methodology still require human review.

## Current limitations

This library is an educational and collaboration layer, **not an independently certified or enterprise-ready policy engine**. The published proposed decisions may be disputed. The 88 new scenarios do not execute against the current decision engine. The Phase 2 PR is separate and is not merged by this library. There is no external review or real implementation of authorization, signature checking or autonomous execution in the lab.

© 2026 HRTechify. See [copyright and permissions](COPYRIGHT.md) for rights in original ARIA materials. Contributor and third-party rights remain their own.
