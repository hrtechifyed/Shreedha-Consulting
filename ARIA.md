# Shreedha ARIA — Agent Resources Intelligence Architecture

> **ARIA 3.1 proposed architecture:** [Trust & Authorization Layer](docs/ARIA31-TRUST-AUTHORIZATION.md). [See the user-facing end-to-end schematic](transparency.html#trust-authorization). Design-only, not deployed; no new live authorization claims.

One founder-facing product for planning, developing, evaluating and governing an agent workforce. The existing Shreedha Consulting identity and HR service remain intact.

## Use
Open the GitHub Pages root. Synthetic demo and personal workspace are separate browser-local stores. Use Workforce to register an agent or paste its public A2A card; Context to create a JSON mission brief; Performance & health to record measured evaluation results; Governance to record proposed local intervention states; Advisory to submit explicitly fictional cases for role-based hosted inference.

## Evaluation contract
Weighted score (0–100): accuracy 25%, completion 20%, policy compliance 20%, reliability 15%, context grounding 10%, efficiency 5%, collaboration 5%. All values are percentages (higher is better), derived from a declared evaluation set; sample at least ten tasks and provide all seven metrics before assigning a band. Bands: >=90 star performer, 75–89 effective, 60–74 needs improvement, below 60 underperforming. Ten is a pilot minimum, not statistically adequate assurance; adapt evaluation to risk and task type.
Operational strain signals: unsupported claims >=10%, retry rate >=15%, context utilisation >=85%, quality drop >=10 percentage points. These are configurable-in-future pilot thresholds, not universal facts or human burnout. Observed policy violations >0 raise a policy review; three consecutive failed probes raise a potentially defunct alert. Verify evidence before changing real systems. Missing data is unknown, not zero.

## Structured workforce intelligence (source release 0.7.0)

[Open the local assessment](https://hrtechifyed.github.io/Shreedha-Consulting/workforce-assessment.html). This page and the staged Worker use the same deterministic module. Check /health before attempting the new Worker route; GitHub Pages deployment does not deploy Cloudflare.

Supply 1–30 synthetic worker records with exactly seven fields (see AGENTS.md), or an assignment_events object with events in chronological order: acknowledged, grant_revoked, retrieval_denied, body_retrieved, summary_prepared, human_approved, send_reported. Events are claims, not proof. A receipt alone never constitutes task completion. Invalid input fails explicitly, with no generic HR inference fallback. Capacity thresholds are illustrative and no role/permission change is executed. Data is neither sent by the browser assessment nor stored by the engine. Remote signatures and AER-1 remain outside the assessment boundary.

## Integration boundaries
This first release provides a local evidence register and advisory service, not live fleet observability. To connect a real fleet, authorised agents/runtimes must emit task outcomes, trace IDs, latency and retry metrics, evaluation results, source checks, security or policy events and periodic probe outcomes. An authenticated ingestion endpoint with tenant isolation, redaction, rate limits, audit and signed runtime control is required before production use. Local states are intentions, not remote enforcement. Free hosting quota applies; no paid services added. The existing registry claim is preserved; sync the GitHub source manifest to refresh the listing.

## Data
Exported JSON has version:1, profile, agents and audit. Agent fields include id, name, role, provider, endpoint, state, optional context (mission, sources, bounds, criteria, updatedAt), optional evaluation (tasks, accuracy, completion, policy, reliability, grounding, efficiency, collaboration, unsupported, retries, contextUse, decline, violations, failed, evidence, recordedAt). Keep private or personal data out of synthetic public advisory cases. Browser local storage is not encrypted or a secure production vault. Export your workspace before changing devices or clearing browser data.

## Connected public service and event ingestion (0.4.1)
Use Live connections & telemetry inside ARIA. "Connect & probe ARIA" fetches the actual public agent card and /health; registry lookup imports a public A2A package through the registry API if browser CORS allows it. Neither action demonstrates inference or validates claimed quality. The probe is manually triggered and records consecutive failures only when the card was reachable. No polling scheduler or remote enforcement is enabled.

To import measured events, select an agent and upload an aria.task-events.v1 JSON file with events (maximum 1000 per import) containing unique id, ISO timestamp, optional percentage values (accuracy, completion, policy, reliability, grounding, efficiency, collaboration, unsupported, retries, contextUse) and optional violation count. Download the example in ARIA. Each metric needs ten observations before aggregation; missing values remain unknown. Imported events deduplicate by id and the latest 1000 are retained locally. Imported metrics must originate from a measured runtime or evaluation harness; ARIA does not establish their truth. Browser exports include event history. Public probes and imported data do not establish live streaming; an authenticated tenant-specific connector remains necessary.

## Enterprise Human–AI Strategy Simulator

[Compare operating models](https://hrtechifyed.github.io/Shreedha-Consulting/strategy.html) using fictional data. The standalone calculator estimates reusable time, oversight demand and economic value across Operations, Finance and HR. It makes no A2A requests and does not change live agent permissions. See the [research Space](https://huggingface.co/spaces/hrtechifyed/ARIA-Human-AI-Strategy).

## Copyright

© 2026 HRTechify. All rights reserved in original ARIA material. [Copyright, attribution and permissions](COPYRIGHT.md). Third-party rights and applicable licences remain unchanged.

## Local receipt check

Open Workforce assessment → Check a receipt → Load unsigned example → Check receipt.
The example preserves the [original synthetic record](https://github.com/a2aproject/A2A/discussions/2677#discussioncomment-20588886).
Expect a structural pass, 202 bytes, unverified ID and absent anchors. Change a letter in the tool name and run again. Only the metadata digest should fail.

This standalone browser checker implements a subset of [draft-26](https://datatracker.ietf.org/doc/html/draft-zambo-aer1-26).
It accepts one bare schema 0.4 JSON string up to 131072 UTF-16 code units and 32 nesting levels.
Execution labels are limited to ZAMBO and ARIA. It also recognizes gateway and agent reports.
The original producer status is displayed as supplied. Only the recomputation determines the local integrity result.
Provide an expected lowercase UUID from an independent assignment log to compare IDs. Never copy it from the receipt. The user is responsible for source independence.
The panel lists declared anchor and anchors entries as unevaluated. It does no online resolution, signature verification, external review or task scoring.
Reloading clears the in-memory report. The checker sends no receipt data to the Worker.

For automation on Node 22+, import checkReceipt(rawJson, optionalExpectedId) from receipt-check.mjs.
Run node --test tests/receipt.test.mjs for the frozen example and negative cases. The existing Playwright layout suite exercises the panel at three widths.

## Public synthetic run and witness

In Workforce assessment → Check a receipt, choose Try signed example, or enter a registered ID and click Look up expected ID. With a pasted receipt, the full record must match. Only these explicit actions contact the pinned GitHub archive. Run the same lookup using Node 22 or newer with `node scripts/resolve.mjs`. Any missing evidence exits nonzero.

The [witness job](https://github.com/hrtechifyed/Shreedha-Consulting/actions/runs/50753246991) logged a fresh Ed25519 public key and receipt UUID before one fixed synthetic POST to ARIA's public trial. It checked the scenario, build, generated flag, HTTP status and live mode, then signed the exact decoded statement bytes. The statement contains the request, receipt with unmodified response bytes, observation times and GitHub run identifiers. The private key lives only in the job process. The detached signature is an ARIA witness format separate from AER-1. The trust boundary includes GitHub, the reviewed runner code and the registry pins. The trial's live inference label is a Worker assertion. There is no model hardware attestation, human identity proof, protected A2A call or downstream business action.

To repeat, manually dispatch ARIA synthetic HTTP witness once after the workflow is on the default branch. This consumes one shared trial request and never retries. Routine tests only replay saved evidence. Review the synthetic result and job provenance before publication. Decode the ARIA_SIGNED statement, compare its SHA-256 with ARIA_STATEMENT_DIGEST, check Ed25519 with ARIA_PUBLIC_KEY and match ARIA_EXPECTED_ID. Save the exact receipt and signed envelope in receipts/ under a fresh UUID with .json and .signed.json suffixes. Commit both before adding the immutable commit SHA, run, attempt, revision, public key and digest to the registry. Never reuse an ID, trust an embedded key or publish secrets. Verify with node scripts/resolve.mjs followed by the new UUID. Unknown or withdrawn IDs stay local.
