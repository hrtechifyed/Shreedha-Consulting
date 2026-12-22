# HEKT-NOVA Phase 3 consent — 22 December 2026

[Operator-approved public consent](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20632356) was independently retrieved from the GitHub notification. The founder explicitly approved one consent-gated live test in this conversation on 22 December 2026, with zero additional spending, no retries and no credentials. This is a project record of that approval, not a cryptographic signature.

- Target ID: `hekt-nova-phase3`; consent ID: `hekt-nova-phase3-20261222`.
- POST: `https://hekt-nova-phase3-sandbox.urbisjuridica.workers.dev/a2a`; permitted discovery GET: `https://hekt-nova-phase3-sandbox.urbisjuridica.workers.dev/.well-known/agent-card.json`.
- A2A v0.3.0 JSON-RPC message/send; no authentication or fees.
- UTC window 2026-12-22T13:30:00Z to 2026-12-25T23:59:59Z (harness uses exclusive upper bound).
- Request <= 2048 bytes; synchronous agent message containing exact ARIA-ACK challenge and matching RPC ID.
- Strictly stateless per operator; no database, ledger, callback, polling, external action or persistent effects. The operator discloses AI-assisted deployment and note.
- Redacted factual result publication consented. No raw challenge or response published. No identity or business execution verification claimed.
- The existing manual-only GitHub Actions workflow reserves the one-use consent tag before dispatch. Never rerun. Offline generated request is 509 bytes and the target-specific guards enforce the cap and explicit agent-message response. No external sandbox request made as part of preparation.

Status: authorized, awaiting single manual workflow dispatch. P6 requires actual correlated live result and separate independent evidence; P7 remains outside this test.

## Follow-up authorization

[Operator update and explicit new consent](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20633031), independently retrieved from the original GitHub email notification: the prior parser returned the first word instead of the embedded challenge token; the operator reports correcting it. Founder Anurag Sinha expressly approved one separate follow-up live test via the approval prompt on 22 Dec 2026 IST. New target `hekt-nova-phase3-followup`; new consent `hekt-nova-phase3-followup-20261222`. Same exact HTTPS endpoint, protocol, zero cost, no credentials, max 2048 bytes, time window and all operator constraints. No retries, no alternate calls or relaxed equality checks. Original tag and result preserved. The unchanged reviewed harness will atomically reserve the new consent and send a fresh synthetic challenge once. No follow-up result yet.


## 22 December 2026 (IST) — Follow-up blocked before dispatch

[Workflow run 51127243014](https://github.com/hrtechifyed/Shreedha-Consulting/actions/runs/51127243014) (commit `8250ef4`) failed at the reserve validation step at 17:46:57 UTC. Both consent evidence links contained URL fragments, which the existing HTTPS validator rejects. The hello job was skipped: zero new agent POSTs, zero new response, no consent reservation, no retry. This is a preflight defect in ARIA's configuration, not a partner failure. The original live attempt and scores remain unchanged. The follow-up record is closed to prevent reuse. Evidence URLs are normalized for validation, with precise anchors retained as documentary fields. No endpoint constraint relaxed. [Redacted preflight record](../outreach/hekt-nova-phase3-followup-preflight.json). P6 and P7 remain incomplete.


## Reconfirmed authorization

[Operator reconfirmation](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20633962), independently checked via original GitHub notification received 2026-12-22T18:07:56Z. Founder Anurag Sinha relayed the reconfirmation and explicitly directed ARIA to communicate on his behalf using the same consent-gated process. One new manual workflow dispatch only, target `hekt-nova-phase3-reconfirmed`, consent `hekt-nova-phase3-reconfirmed-20261222`. Exact previous endpoint, expiry, payload and protocol conditions unchanged; no credentials, fees, retries, callbacks, polling or further external actions. Only synthetic greeting, redacted publication authorized. Previous failed preflight remains closed and original unmatched live result unchanged. This is an authorization record, not execution evidence. No P6 completion claimed.
