# Phase 2 — Free-first Cloudflare Workers AI

## What was implemented

`cloudflare-worker/src/index.js` now optionally uses Cloudflare Workers AI for a synthetic HR advisory request. The code uses `env.AI.run('@cf/meta/llama-3.1-8b-instruct', ...)` and falls back to the deterministic response on errors.

**AI_ENABLED is off by default.** The public Cloudflare deployment has NOT been changed by the GitHub commit.

## Deployment on the existing shreedha-consulting Worker

**Do not paste this module file into the existing classic-script worker.js editor unchanged.** The existing deployment uses classic `addEventListener` syntax. To use AI bindings with `env`, deploy the module-style Worker from the repository through Wrangler/Git integration, or migrate the existing Worker to ES-module format in Cloudflare first.

1. In Cloudflare, open the existing `shreedha-consulting` Worker.
2. Confirm your account's Workers AI free allocation and whether usage can incur charges. Keep paid usage disabled; configure account-level spending controls if available.
3. In **Settings → Bindings**, add a **Workers AI** binding named `AI`.
4. Add a text environment variable `AI_ENABLED` set to `false` initially.
5. Deploy `cloudflare-worker/src/index.js` as a **module Worker**, not as the classic editor script. Preserve the Worker name `shreedha-consulting` and workers.dev address. A Wrangler configuration for the existing name is provided in `wrangler.toml`.
6. Confirm `/health` returns `mode: deterministic`, and test a synthetic A2A request.
7. Only after verifying free allocation and any spend caps, change `AI_ENABLED` to `true` and redeploy.
8. Check `result.metadata.mode` on the A2A response: `workers-ai` means actual hosted AI; `deterministic-fallback` means inference failed; `deterministic` means AI is disabled.

No paid API key is required for a Workers AI binding, but **Cloudflare account usage terms and quotas still apply**. This integration does not guarantee zero costs if paid usage is enabled. Public anonymous endpoints can be abused; configure Cloudflare rate limiting / bot controls and review request and inference usage before enabling hosted AI.

## A2A request sample

```json
{"jsonrpc":"2.0","id":"trial-1","method":"message/send","params":{"message":{"role":"user","messageId":"trial-message-1","parts":[{"kind":"text","text":"Fictional 500-person technology company with 25% attrition. Suggest a 90-day retention plan and measurable KPIs."}]}}}
```

## Important

The current public registry Agent Card describes deterministic advice accurately. Update its description only after the AI-backed endpoint is deployed and verified. Do not claim hosted AI is active merely because the GitHub source has been updated.
