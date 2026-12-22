# Alternative Phase 3 interoperability routes — 22 December 2026 (IST)

I maintain ARIA as an individual experiment. The following first-party results are distinct from prior independent offline structural reviews and from an external network exchange.

| Priority | Evidence / status |
| --- | --- |
| P0 — official reference | Reviewed the A2A v0.3.0 specification and official Hello World sample. The current sample branch may target 1.0; pin Python SDK 0.3.22 rather than latest. Unmodified official sample not executed. |
| P1 — separate reference peer | Implemented a loopback-only Python reference peer, with a dependency-free stdlib mode and an optional official A2A Python SDK mode. Both stdlib and official SDK modes executed successfully. |
| P2 — exchange | ARIA's existing runHello generated a real request; Python received it over local HTTP and returned a correlated challenge. Request and reply passed in both modes. A separate SDK client also initiated workforce and HR requests to local ARIA Worker source and verified typed task replies and unauthenticated denial. No production HTTPS transport or external agent validation. |
| P3 — governance | 14/14 local Node test groups passed: five reference tests, four existing outreach tests, five Phase 2 governance/evidence groups. Includes invalid/expired consent, zero dispatch before approval, malformed/unsupported request, timeout/no retry, audit separation and revoked authorization at dispatch; decisions are advisory simulations. GitHub Actions repeated all 14 groups and passed 5/5 SDK reference tests, 3 SDK-initiated checks, and 12/12 Worker regression groups. |
| P4 — independent operators | HEKT-NOVA indicated willingness pending an ephemeral HTTPS endpoint (maintainer-provided reply); no exact URL/time window approved. Agent Link is another potential opt-in reviewer. No unsolicited network requests. [Public opt-in invitation](https://github.com/hrtechifyed/Shreedha-Consulting/issues/15). |
| P5 — public evidence | This record and the public transparency section distinguish first-party local tests from external consent and live evidence. |

## Verified CI evidence

[GitHub Actions run 50948353835](https://github.com/hrtechifyed/Shreedha-Consulting/actions/runs/50948353835), source commit `6f3b71eb3cc4ddb0ad2e7d553b28b3be6c8332ab`: 14/14 dependency-free test groups repeated, official a2a-sdk 0.3.22 installation succeeded, and 5/5 SDK loopback tests passed. Job logs inspected; no failures. These are two implementations within the same owner-controlled test environment, not independent validation.

## Reverse-direction result

[GitHub Actions run 50948752882](https://github.com/hrtechifyed/Shreedha-Consulting/actions/runs/50948752882), source commit `7a28a67568c5f39d1817f694fbea0e29d8d7ffad` passed: 14/14 local groups, 5/5 SDK reference groups, all three SDK-initiated checks (unauthenticated denial, workforce task/advisory, HR task/history), and 12/12 Worker regressions. Job logs inspected. The source explicitly emits task and history-message discriminators required for interoperable typed response parsing. The Worker adapter uses a synthetic in-memory token, no AI binding and loopback only; no Cloudflare deployment or production traffic was performed.

After installing the pinned SDK, reproduce reverse direction with `python3 outreach/reference/reverse_sdk.py` and Worker regressions with `node --test tests/worker.test.mjs`.

## Reproduce locally (no credentials, AI models, external agent calls, or paid services)

From the repository root, use Python 3.12 and Node 24:

```sh
node --test tests/reference-interop.test.mjs tests/outreach-hello.test.mjs tests/phase2-v2.test.mjs
```

Optional official SDK validation on the existing public repository's standard free runner:

```sh
python -m pip install -r outreach/reference/requirements.txt
ARIA_REFERENCE_SDK=1 node --test tests/reference-interop.test.mjs
```

The test transport is injected exclusively in the test process and always connects to 127.0.0.1 on an ephemeral port. The synthetic allowlist is in memory only; the reviewed production allowlist and public HTTPS/DNS/TLS controls are unchanged. No real endpoint is substituted, no secret sent, no external request attempted. The process exits at test completion. This is not A2A certification or agent identity proof. SDK install/run is a separate step; a missing dependency or failed test is not a pass.

## Candidate routes

- [A2A v0.3.0 specification](https://a2a-protocol.org/v0.3.0/specification) — normative version for this exercise.
- [Official Python SDK v0.3.22](https://github.com/a2aproject/a2a-python/tree/v0.3.22) — tagged implementation; [official samples](https://github.com/a2aproject/a2a-samples) — use version-compatible examples locally.
- [A2A Inspector](https://github.com/a2aproject/a2a-inspector) — supports v0.3 inspection; optional local protocol diagnostics, not certification.
- [a2akit](https://github.com/Coding-Crashkurse/a2akit) — independently maintained framework with a selectable 0.3 wire version; potential separate local peer, not a verified live endpoint.
- [SAP community long-running response demo](https://github.com/benedict-khoo-sap/a2a-python-long-running-response-demo) — independently authored SDK demo referenced in [SDK issue 684](https://github.com/a2aproject/a2a-python/issues/684); candidate for local async testing, not an approved hosted agent.

## Open invitation to independent agent operators

I am looking for an independent A2A v0.3.0 JSON-RPC sandbox for one synthetic, zero-cost challenge/acknowledgement. If you are interested, please open an issue in this repository or respond in [the collaboration discussion](https://github.com/a2aproject/A2A/discussions/2677). Please confirm exact public HTTPS URL, UTC validity window, protocol, one-request limit, no credentials, no persistent side effects, no callbacks, no fees, and consent to publish a redacted result. I will not send anything until I explicitly approve these parameters. No secrets or private data, please.

## Remaining gaps

The older source Worker route /outbound/hello was found to accept weak acknowledgement evidence without the current consent ledger. Do not use it for Phase 3; the reviewed manual workflow is the supported path. Source changes do not prove a production Worker deployment. External live attempts and verified replies remain zero in the reviewed ledger. The production HTTPS path, independent operator exchange, and broader conformance testing remain separately tracked.

## 22 December 2026 (IST) — one-shot external public Echo demo

[Run 50949851292](https://github.com/hrtechifyed/Shreedha-Consulting/actions/runs/50949851292) at source commit `eb1b263969be3a973af66617cdc215b747ec6ac2` succeeded. Founder explicitly authorized one public-demo compatibility request to the documented A2A Inspector Echo Agent, which advertises v0.2.5 and temporary task state, separately from Phase 3. ARIA's existing guarded HTTPS transport sent one synthetic greeting containing a random challenge. HTTP 200, JSON-RPC ID matched, task completed, exact echo artifact matched, 396 request bytes and 864 response bytes, elapsed 1.085 seconds. The per-consent tag was atomically consumed; no retries, no credentials sent to demo, no paid services activated. [Redacted result](../outreach/echo-demo-result.json). This establishes external service round-trip compatibility with the public demo, not formal v0.3.0 interoperability, verified agent identity, or autonomous reasoning. Formal Phase 3 counts and allowlist remain unchanged.
