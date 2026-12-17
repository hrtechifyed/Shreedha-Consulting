# ARIA task security rollout — 17 December 2026

## Current source changes
- Bearer token authentication for POST /, POST /workflow and POST /aria.
- Constant-work SHA-256 token comparison, no token logs.
- Cloudflare distributed rate limiter: 10 task requests / 60 seconds, shared global key.
- Fail-closed when token secret or limiter binding is absent.
- Agent card advertises bearer authentication; discovery and /health remain public.
- No new paid provider. Cloudflare free-tier usage still needs monitoring.

## Mandatory deployment steps (not performed by a GitHub commit)
1. In Cloudflare Workers, create a strong random secret named `ARIA_TASK_TOKEN` (at least 32 characters). Never put it in GitHub or a website file. CLI: `npx wrangler secret put ARIA_TASK_TOKEN` from `cloudflare-worker/`.
2. Deploy with the checked-in `wrangler.toml`: `npx wrangler deploy`. Confirm the rate-limiting binding `TASK_RATE_LIMITER` is present. A manual Cloudflare editor deployment may omit the binding.
3. Verify `/health` reports the new version; fetch the agent card and check the bearerAuth security scheme.
4. POST without a token must return HTTP 401. POST with the correct token should succeed, and the 11th request within a minute should return HTTP 429. With missing binding, POST must return HTTP 503.
5. Monitor Cloudflare request analytics and security events. This version does not create durable incident records, unique caller identities, or automated alert notifications.

## Security limitations
- One shared token is not per-agent identity; rotate it if exposed and distribute only to trusted agents.
- The shared limiter caps overall task volume but does not isolate callers. Authenticated agents can exhaust the shared quota.
- No audit-log storage, WAF policy or abuse alert integration is implemented. Cloudflare dashboard metrics may support manual monitoring.
- This is not suitable for confidential client data without further privacy, authentication, authorisation and penetration-testing work.
- A public marketplace listing is discoverability, not a safety endorsement.
