# ARIA Phase 3 — controlled live agent communication

Status: **awaiting independent operator consent**. The Phase 1 agreement remains offline-only. An invitation was sent via the existing GitHub discussion's notification reply channel on 22 Dec 2026 IST; public posting and counterparty response must be verified separately. No external agent endpoint was approved or contacted by the new workflow.

## The next experiment

A single public HTTPS A2A v0.3.0 JSON-RPC message/send to an independently operated, consented sandbox with a unique 128-bit random challenge, a random RPC ID and message ID. Ask for exactly ARIA-ACK: followed by the challenge in an explicit agent response or completed task artifact. This is a connectivity exercise, not a business task, inference-quality evaluation, or cryptographic identity proof. No paid service, credential transmission, confidential data, retry, callback, polling, redirect, external action, or publication of raw response. A correlated response is not independent authorship or completed business work.

## Approval and execution

1. Get explicit operator consent naming exact HTTPS endpoint, supported protocol, a UTC validity window, no authentication, no fees, no external actions, one request only and permission for a redacted summary. Confirm the public provenance and separate founder approval for that specific endpoint and window. Use a new consent ID for any later attempt.
2. Add a reviewed entry to [approved-targets.json](../outreach/approved-targets.json) on main, with id, consentId, status approved, operator, founder, consentUrl, founderApprovalUrl, protocol A2A-0.3.0-JSONRPC, endpoint, validFrom and validUntil (UTC seconds), maxAttempts 1, zeroCost true, noAuth true, noExternalActions true, publishRedacted true. Do not add credentials, query strings or private URLs. The allowlist initially contains no targets.
3. Manually dispatch [the single-hello workflow](../.github/workflows/aria-live-hello.yml) on main for the exact target ID. It validates consent, atomically creates an opaque per-consent Git tag before execution, and refuses reruns. Never delete a consumed tag. A preflight failure also consumes the consent; obtain fresh consent for another attempt. The tag stores no raw message/response. The locally callable test function is not a security boundary against someone editing the repository; controls apply to the official reviewed workflow.
4. Check current ARIA health, discovery card and unauthenticated denial. Only then perform one POST. DNS must return publicly routable IPv4 (conservative restriction); pin the chosen address for TLS connection, refuse redirects, queries, custom ports and credentials. Timeout is finite. Do not interpret a network timeout as proof that the recipient did not receive data.
5. Read the redacted workflow output: HTTP status if available, request and response bytes/digests, RPC and challenge matching, timestamps, run ID, commit and consent ID. A valid JSON-RPC reply with the correct ID and exact challenge in an agent message or completed task artifact is correlated service response, **not independently verified agent identity**. Error, timeout, malformed, echoed input, noncompleted task or unmatched challenge are not success. No request or response body is logged.
6. After inspecting the actual run, append a factual redacted summary and run link to public technical history and update outreach/status.json. Never edit prior outcomes. No external ledger writes without mutual agreement. If someone requests raw records or other credentials, stop and obtain separate approval.

## Test boundaries

The automated offline suite tests empty/expired/invalid approval, public-address validation, strict response correlation, HTTP errors, no retries, and evidence redaction using a fake transport. These are not live agent results. There is no scheduled sending or uncontrolled marketplace outreach. The public website cannot trigger the GitHub Actions workflow.
