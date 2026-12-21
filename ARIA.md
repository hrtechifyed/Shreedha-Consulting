# Shreedha ARIA — Agent Resources Intelligence Architecture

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
