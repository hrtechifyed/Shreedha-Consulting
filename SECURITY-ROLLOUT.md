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

## Abuse monitoring added in source (requires deployment)
- Structured security events via Cloudflare Worker observability: `authentication_rejected`, `suspicious_auth_volume`, `rate_limited`, `security_configuration_missing`, `limiter_unavailable`, and `alert_delivery_failed`.
- Logs intentionally exclude IP addresses, bearer tokens, prompt content, request bodies, and user agents. Cloudflare platform logs may still contain its own request metadata.
- A second Cloudflare rate-limit binding `AUTH_RATE_LIMITER` caps invalid authentication attempts globally at 20/minute. The existing task budget remains 10/minute. These are shared global budgets, not per-client controls.
- Optional HTTPS alert destination: `ARIA_ALERT_WEBHOOK_URL`, stored as a Cloudflare secret. Alerts contain event category and build only. Configure with `npx wrangler secret put ARIA_ALERT_WEBHOOK_URL`; use a compatible JSON webhook endpoint. Without it, structured logs still work, but real-time external alerts do not.
- Hourly GitHub Actions monitor at `.github/workflows/aria-security-monitor.yml` checks production version, public card authentication declaration, and that unauthenticated POST returns 401. On failure it opens/comments on a GitHub issue (requires Actions enabled and permission to create issues). GitHub's scheduled workflow may be delayed or disabled; it is not continuous monitoring.
- To review abuse: Cloudflare dashboard > Workers & Pages > shreedha-a2a > Logs/Observability. Filter for `aria.security`, especially `suspicious_auth_volume` and `rate_limited`. Confirm the workflow runs in GitHub Actions and issue creation succeeds.
- **Before calling this operational:** deploy Worker with both limiter bindings and ARIA_TASK_TOKEN, optionally configure ARIA_ALERT_WEBHOOK_URL, and execute a safe test of 401/429/503 and alert delivery. None of these production steps are accomplished by a repository commit.

## Limitations
The design is a privacy-minimising baseline, not an enterprise security operations centre. There is no durable per-caller abuse history, authenticated caller identity, incident database, WAF rules, or verified pager/email notification. The webhook integration is opt-in and untested until a destination is configured.
