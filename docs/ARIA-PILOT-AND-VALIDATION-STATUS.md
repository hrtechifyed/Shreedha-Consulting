# ARIA: human pilot and validation status

**Scope:** personal learning experiment using fictional data; zero spending. **Status:** preparation complete in this document; human attempts not yet verified. Independent HR/OD methodology review is explicitly **out of scope for this iteration**, not completed or waived as a historical P7 requirement.

## Five-user pilot (P1)
Invite five **distinct consenting adults** to independently attempt five fictional-data tasks. Do not use real employee, customer, company or confidential information. Do not imply invitations have been sent or participation obtained.

1. Start from the homepage and explain ARIA in their own words.
2. Load the example and complete an Assess Agents report.
3. Create or edit a fictional agent, including permissions and workload.
4. Explain one workload or permissions finding and identify what requires human approval.
5. Locate the public evidence, explain what has and has not been independently verified, and find the review invitation.

For each attempt record: participant code (not name), consent confirmation, date, task attempted, completion (yes/no), time taken, point of confusion, what result means in their own words, and suggested change. Keep results anonymous; do not publish individual comments without permission. Five attempts are a **target, not a completed result**.

## P2: A2A interoperability contract
Original 23 December 2026 live test: HTTP 200, correlated JSON-RPC id, valid Message shape, but failed exact ACK assertion. Original workflow used `ARIA-HELLO:<challenge>; stateless ACK only; ...` while validator expected `ARIA-ACK:<challenge>`. HEKT-NOVA operator documented 3.0.7 sandbox regex `/([A-Za-z0-9._:-]{6,128})/`, which would extract `ARIA-HELLO:<challenge>` and return `ARIA-ACK:ARIA-HELLO:<challenge>`. This is a **reproducible explanation**, not direct evidence of the original response body, which was not retained. Original test remains **partially verified**. Offline regression: `node --test tests/p6-ack-contract.test.mjs`. No new live request authorized.

## P3: public explanation and review invitation
Site entry should explain: ARIA is a personal experimental tool for exploring AI-agent workloads, permissions, responsibilities and human accountability; use fictional data only; start with guided example, assess agents, then understand the result. Invite review of usability, clarity, technical assumptions and governance boundaries without claiming formal independent HR certification.

## Independent open/offline seven-case review (2026-12-24)

Zambo (rambo) reported agreement across all seven named Workforce Intelligence case families in a source-informed, AI-assisted, offline Node run against pinned commit `5939c3e`. This is **not blind**, **not human validation**, and **not a live agent test**. Keep the prior 14/14 and 10/14 review records separate. See [the evidence register](ARIA-ZAMBO-SEVEN-CASE-OPEN-REVIEW-2026-12-24.md) and [T3 UX clarification issue #24](https://github.com/hrtechifyed/Shreedha-Consulting/issues/24). P6 and P7 statuses are unchanged.

## P4: transparent evidence classification
- **Implemented:** experimental assessment and governance pages, synthetic scenario tools, public source and technical notes.
- **Test evidence:** earlier P0–P5 internal implementation checks; verify current CI before claiming regression pass.
- **Externally scrutinized:** open/offline independent technical case reviews; disagreement and methodology limitations remain.
- **Partially verified:** P6 live A2A request and response correlation, with exact ACK mismatch.
- **Not verified:** five consenting human pilot attempts, production readiness, complete browser accessibility QA, formal independent HR/OD review.
- **Deployment:** development PR only; production unchanged pending explicit founder authorization.

Do not publish participant data, invent success metrics, treat offline checks as live interoperability, or declare P7 complete.
