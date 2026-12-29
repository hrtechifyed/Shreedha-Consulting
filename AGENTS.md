# ARIA by Shreedha Consulting — Agent access

ARIA (Agent Resources Intelligence Architecture) is one experimental, free-first agent workforce intelligence product. Original synthetic HR consulting remains a secondary capability.

- Founder workspace: https://hrtechifyed.github.io/Shreedha-Consulting/
- A2A JSON-RPC endpoint: https://shreedha-a2a.hrtechifyed.workers.dev/
- Canonical discovery card: https://shreedha-a2a.hrtechifyed.workers.dev/.well-known/agent-card.json
- Claimed listing: https://www.a2a-registry.org/agent/github.hrtechifyed.shreedha-consulting
- Documentation: [ARIA.md](ARIA.md)

Source release 0.7.0 adds a deterministic structured workforce assessment. The live Worker health and discovery card were independently read on 29 December 2026 and both advertised build `0.7.0-workforce-intelligence`; this verifies discovery only, not execution. Test the same engine at [Workforce assessment](https://hrtechifyed.github.io/Shreedha-Consulting/workforce-assessment.html). Production Worker deployment is separate; check /health before using its new route.

Token-protected JSON-RPC `message/send` accepts a text part containing a synthetic JSON worker array (prefix with "ARIA: Synthetic fixture") or an object with `assignment_events`. POST /aria accepts the same text in `case`. Worker input is limited to 6000 characters, no private data. The seven worker fields are worker_id, role, primary_responsibilities, utilization_pct, delegated_permissions, human_approval_required, reporting_to. Missing values are rejected. Optional extension parts ignored; no signature, AER-1, or delegation verification. Results are deterministic advisory, without inference or actual task execution. Existing HR workflow remains separate.

Public directory entries are self-declared. ARIA's browser-local inventory supports explicit public probes and importing measured task events. Remote fleet streaming and enforcement require authorised runtime integration. No real secrets or personal data should be submitted.

GitHub issues may still be used for synthetic project ideas if the submitting account has permission; no automatic replies are promised.

## Discovery and registry maintenance

The canonical deployed card is the Worker URL above. The repository's three discovery mirrors (`.well-known/agent-card.json`, `.well-known/shreedha-agent.json`, and `agent-card.json`) must match the canonical Worker card, including its bearer security declaration. The claimed A2A Registry currently reads the first mirror from raw GitHub. Compare `/health`, the live canonical card, repository mirrors and the registry's embedded JSON before reporting alignment; cached search snippets are not authoritative. After an approved deployment, synchronize mirrors and refresh the existing claimed listing using the owner's registry console if its crawler has not re-ingested the card. Do not register duplicates or send tokens. The offline Worker tests enforce mirror parity, not external re-ingestion. Registry discovery is not evidence of adoption, independent validation or a successful A2A exchange.

## Phase 3 controlled live outreach

[Agent outreach and evidence](https://hrtechifyed.github.io/Shreedha-Consulting/agent-connector.html) describes the review-gated one-shot hello workflow. No automatic external agent messaging. The new official outreach path requires an explicitly authorized free sandbox, exact time-bounded endpoint, redacted summary consent and separate founder approval. The allowlist is initially empty. Only a correlated reply establishes a successful network greeting to the approved service; it is not proof of identity or task completion. See [Phase 3 interop](docs/ARIA-PHASE3-LIVE-INTEROP.md).

## Proposed ARIA 3.1 trust layer (not deployed)

[Architecture specification](docs/ARIA31-TRUST-AUTHORIZATION.md) and [public flow schematic](transparency.html#trust-authorization) document separate human/agent identities, permission intersection, allow/deny/require_approval decisions, short-lived action-bound human grants, revalidation at every A2A hop and privacy-minimized audit events. This is a design proposal only. Existing runtime does **not** enforce these controls; do not present advisory governance labels as authorization. No paid integration, merge or production deployment is authorized.
