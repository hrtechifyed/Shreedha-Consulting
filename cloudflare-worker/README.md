# ARIA canonical Worker

Canonical production source: `cloudflare-worker/src/index.js` and `cloudflare-worker/wrangler.toml`. The root `src/index.js` and root Wrangler configuration are legacy v0.4.1 examples; do **not** deploy them over the active `shreedha-a2a` service.

Live health and discovery were read on 29 December 2026: v0.7.0-workforce-intelligence, A2A protocol v0.3.0, bearer-authenticated task routes. The public discovery and health endpoints do not require a token. No task execution was tested by this read-only check.

- Canonical discovery: https://shreedha-a2a.hrtechifyed.workers.dev/.well-known/agent-card.json
- Health: https://shreedha-a2a.hrtechifyed.workers.dev/health
- Existing claimed registry: https://www.a2a-registry.org/agent/github.hrtechifyed.shreedha-consulting

Use the manual `aria-public-trial-deploy.yml` workflow only after explicit founder deployment authorization, free-tier controls and credentials are verified. Do not publish task access tokens or call protected routes without authorization. Public trial and protected routes have separate rate/quota safeguards; structured fictional workforce assessment is deterministic. HR diagnostic inference is best effort with labelled fallback. No remote enforcement or external commitments.

After an authorized release, check the deployed health/card, update all three static card mirrors to match the actual deployed card, run Worker regression tests and refresh the existing claimed listing if needed. A matching manifest is not a proof of execution, independent interop or uptake. No redeployment is necessary for a static-card correction.
