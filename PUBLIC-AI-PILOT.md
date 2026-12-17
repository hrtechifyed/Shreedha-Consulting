# ARIA public AI learner pilot — implementation and transparent limits

ARIA stands for **Agent Resources Intelligence Architecture**. It is a Shreedha Consulting learning experiment associated with HRTechify, not a commercial or production service.

## Public experience

The redesigned [guided tour](https://hrtechifyed.github.io/Shreedha-Consulting/guided-tour.html) asks three fictional multiple-choice questions. When the visitor requests a report, it calls a public server-side endpoint:

- **GET** `https://shreedha-a2a.hrtechifyed.workers.dev/public/status` — reports whether the public AI feature is configured and enabled.
- **POST** `https://shreedha-a2a.hrtechifyed.workers.dev/public/try` with JSON `{"choices":[0,1,2]}` — attempts one real Cloudflare Workers AI inference call. Valid values are integers 0, 1 or 2 for each of exactly three choices.

No visitor account or private task token is required. The public endpoint **does not accept free-form prompts**, files, real HR records or arbitrary agent commands.

Results are truthfully labelled:

- `mode:"live-ai"`, `generated:true` means the response came from a completed hosted Workers AI inference call.
- A request failure, disabled service or exhausted quota does **not** fake a generated report. The page separately labels and displays a prepared educational example.
- Neither kind of report evaluates a real organisation, person, agent inventory, costs or work performance.

## Owner usage notifications and visitor privacy

When a visitor submits a guided ARIA AI experiment, the product owner receives **periodic aggregate usage alerts**, not an immediate message containing individual submissions. The monitoring checks usage counters approximately hourly and posts a GitHub notification when it detects new accepted requests. This covers submitted public AI experiments, **not simple page views**.

The notification includes only aggregate counts and timestamps. It does **not** include visitors' names, email addresses, IP addresses, selections or prompts. A temporary hashed network identifier is retained in the server-side daily quota system to enforce fair usage. Cloudflare necessarily processes connection metadata to serve requests; do not claim that no provider ever processes technical metadata.

The public site informs visitors of this before they start, and links to this documentation.

## Homepage introductory video

The ARIA homepage embeds a film from the owner's Google Drive. As a privacy-conscious alternative, the player automatically prefers a locally hosted `ARIA3_web_720p.mp4` file if that file is uploaded to the root of the public GitHub Pages repository. Until one of those options is public, the video may not play for anonymous visitors. The film is an introduction to the idea, not proof of live agent-orchestration capabilities.

## Resource, privacy and security controls

The public endpoint is separate from the existing protected `/`, `/workflow` and `/aria` task routes. Their private bearer token stays server-side and is never included in the public website.

Controls are **server enforced**:

1. A Cloudflare rate-limit binding, 2 public attempts per 60 seconds per network identifier.
2. A SQLite-backed Durable Object, holding a **shared global cap of 30 accepted requests per UTC day** across all Cloudflare regions, as well as **2 accepted requests per hashed network identifier per UTC day**. A per-user identity cannot be guaranteed without accounts; shared networks can share limits.
3. Fail closed if a required limiter, quota object, Workers AI binding or explicit public feature flag is missing.
4. Input is a fixed array of three choices. Hosted inference produces suggestions for an entirely fictional scenario. No action-taking tools or external access are exposed.

The Worker necessarily receives Cloudflare's connection metadata. It hashes the network address before using it to enforce limits; the quota store contains only a daily counter and hashed identifiers, not raw IP addresses, prompts or personal records. Old counters are overwritten when the UTC day changes. No request content or IP address is written to application security logs.

There is no absolute guarantee against abuse, cost, hallucinations, downtime, or the model provider's own quotas. Cloudflare's short-window binding is per location; the Durable Object gives the experiment a shared daily cap. An optional WAF/bot protection layer may be added later.

If Cloudflare Workers AI reports a free-quota exhaustion, visitors are told **“Please try again tomorrow”**, without promising the provider's exact reset time. If the short-window limit is hit, the page correctly asks them to retry later rather than claiming the daily allowance is exhausted.

## Deployment and activation

**Committing the GitHub code only deploys the static GitHub Pages interface. It does not necessarily deploy the Cloudflare Worker.**

The server implementation lives in `cloudflare-worker/src/index.js`; required bindings and the SQLite Durable Object migration are in `cloudflare-worker/wrangler.toml`.

Before enabling public inference, the Cloudflare operator must:

1. Verify Workers AI billing/free-tier allowances and configure appropriate account spending limits. Although visitors do not pay, Cloudflare may charge the account if paid usage is enabled. Do not promise zero infrastructure cost without checking.
2. Confirm the Cloudflare Worker still has a configured `ARIA_TASK_TOKEN` secret, `AI` binding, and private task rate-limit bindings. Do not publish the token.
3. Add GitHub Actions repository secrets `CLOUDFLARE_API_TOKEN` (with necessary Worker edit permissions) and `CLOUDFLARE_ACCOUNT_ID`. Never place credentials in repository files, chat, or website JavaScript.
4. In GitHub Actions, manually run **“Deploy ARIA public Worker (manual approval)”**. This tests the public endpoint code, deploys the Cloudflare Worker and checks that `/public/status` reports `ready:true`, while the original A2A route still rejects unauthenticated requests.
5. Run a test through the guided site and inspect the result's label. A genuine generated result must come with `mode:"live-ai"`. If a deployment is blocked, the site continues to show the clearly labelled prepared example.

The Cloudflare release identifier for this change is `0.6.0-public-trial`. The CI workflow `.github/workflows/aria-public-trial-tests.yml` tests the public route, validation, daily quota, fail-closed behavior, and private-route protection.

## Verified rollout — 17 December 2026

A GitHub Actions end-to-end smoke test confirmed the Cloudflare Worker returned `/public/status` with `ready:true` and version `0.6.0-public-trial`. A real anonymous `POST /public/try` using fictional choices `[0,1,0]` returned HTTP 200, `mode:"live-ai"`, `generated:true`, and generated text.

The safety CI suite passed all nine tests and Wrangler's deployment dry-run validated the bundle and bindings. This confirms the public model route works, but **does not** prove constant availability, accurate AI answers, the site's appearance on every device, exact production enforcement during heavy traffic, or zero Cloudflare account charges. Quota controls were tested through mocks rather than exhaustion of the live shared budget.

Evidence: [GitHub Actions public AI safety tests](https://github.com/hrtechifyed/Shreedha-Consulting/actions/runs/50058917748).

Do not infer live AI success solely from `/public/status`: check that a generated report explicitly returns `mode:"live-ai"`. The guided page transparently labels the fallback when the model cannot run.
