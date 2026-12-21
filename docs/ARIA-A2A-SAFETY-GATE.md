# ARIA A2A interoperability and external-agent safety gate (P4)

**Current status:** synthetic byte-integrity regression exists; interoperability with independently supplied external fixture is **not verified**.

## Safe scope
- Offline JSON and byte-for-byte fixture exchange only, with prior mutual approval.
- No live endpoint calls, credential sharing, user data, agent authorization, payments, public ledger publication or binding agreements.
- No claim that `acknowledged` means completed; no claim that `send_reported` proves delivery.
- Revocation and denial override subsequent approval claims.

## Independent AER1 fixture gate
1. Obtain approved canonical Base64 payload and metadata bytes from the collaborating maintainer.
2. Store non-secret synthetic fixtures with explicit provenance and license/permission.
3. Decode Base64 to raw bytes, check exact length, pin SHA-256 digests, and test LF/CRLF mutation.
4. Verify semantic fields and any relevant published specification version independently of hashes.
5. Record a GitHub Actions run and external review/sign-off.
6. Until all steps pass, state **synthetic byte-integrity tests only; no interoperability certification**.

## Ecosystem release gate
Before any external agent engagement, confirm rate limits, abuse handling, token scope, expiry, audit log redaction, and user-approved collaboration boundaries. Any outreach or publication requires separate approval. Never imply the synthetic workforce engine has performed live agent discovery.

## Phase 3 (separate future scope)

The offline-only agreement above is preserved. The founder requested preparation of a separate one-shot live test. This does not grant the counterparty's consent or authorize a particular endpoint. See [Phase 3 gate](ARIA-PHASE3-LIVE-INTEROP.md): the approved-target register starts empty, exact operator and founder permissions and a UTC expiry are required, and one consent is consumed before an official manual workflow sends. No external contact if the gate fails. A synthetic mock is not live interoperability evidence.
