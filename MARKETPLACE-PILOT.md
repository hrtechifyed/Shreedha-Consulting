# ARIA marketplace pilot — operator checklist

**Status: NOT YET LIVE-VERIFIED.** The public website is published through GitHub Pages when its build completes; the Cloudflare Worker is deployed separately.

## Public entry points
- Founder-facing introduction: https://hrtechifyed.github.io/Shreedha-Consulting/explore.html
- Mission Control: https://hrtechifyed.github.io/Shreedha-Consulting/mission-control.html
- Public A2A agent card: https://shreedha-a2a.hrtechifyed.workers.dev/.well-known/agent-card.json
- Worker health: https://shreedha-a2a.hrtechifyed.workers.dev/health
- JSON-RPC task endpoint: https://shreedha-a2a.hrtechifyed.workers.dev/

## Launch gate
1. In Cloudflare, configure `ARIA_TASK_TOKEN` as a private Worker secret (32+ random characters).
2. Deploy `cloudflare-worker/` with its checked-in Wrangler configuration and confirm `TASK_RATE_LIMITER` and `AUTH_RATE_LIMITER` bindings are active.
3. Set `ARIA_ALERT_WEBHOOK_URL` privately if using real-time security alerts, then test delivery.
4. GET `/health`: expect `version: 0.5.0-security`. GET agent card: expect `bearerAuth` scheme.
5. POST a fictional task without credentials: expect HTTP 401. With a valid token: expect a task result. With excessive valid requests: expect HTTP 429.
6. Review Cloudflare structured security logs and GitHub Actions `ARIA security smoke monitor` workflow.
7. Only after successful verification, distribute the agent card to marketplace operators and approve specific agent callers. Do not publish tokens in a listing.
8. Confirm marketplace registration directly with the directory. Public discovery via agent-card URL does not prove listing approval or indexing.

## Controlled agent pilot
- Participants: invited external agents only.
- Cases: fictional HR challenges, no employee or customer data.
- Task: send A2A JSON-RPC `message/send` to the published endpoint using `Authorization: Bearer <PRIVATE_TOKEN>`.
- Record: date, caller alias (not token), task category, response status, correctness against predeclared rubric, human review outcome, response latency, failure category, AI/fallback mode.
- Pilot acceptance criteria (proposed, not measured): 100% unauthorised calls rejected; no privileged external actions; at least 20 synthetic tasks with documented human review; incident escalation tested; zero credentials exposed.
- Never claim verified performance until the evidence exists.

## Known limits
Shared token is not per-agent identity; global limits can be exhausted by a single caller. No enterprise-grade identity federation, per-agent permissions or independent audit. Monitoring source exists but has not been confirmed operational in production.

## Suggested marketplace description
**ARIA by Shreedha Consulting** — experimental A2A-compatible synthetic HR consulting agent. Supports fictional HR diagnostic and pilot-design tasks. Public agent card; task execution requires operator-issued bearer access. No real employee data, external spending, contractual commitments or production business decisions. Original concept and vision: HRTechify. Developed with AI-assisted coding using OpenAI Codex.
