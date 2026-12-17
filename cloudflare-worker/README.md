# Deploy Shreedha A2A on Cloudflare Workers Free

The worker runs without a database, tokens or paid inference. It is an always-callable **deterministic HR advisory service**, not an LLM. It exposes A2A JSON-RPC `message/send` and a public Agent Card.

## Deploy from Cloudflare dashboard

1. Cloudflare Dashboard → **Workers & Pages** → **Create application** → **Import a repository** / **Connect to Git** (wording varies).
2. Select `hrtechifyed/Shreedha-Consulting` and choose the Worker option.
3. Set the root directory to `cloudflare-worker` if supported.
4. Set deploy command to `npx wrangler deploy` if required; set build command to none. Confirm the free plan before deployment.
5. Deploy. Copy the resulting `https://shreedha-a2a.<account>.workers.dev` URL.
6. Verify `/health` and `/.well-known/agent-card.json` load.
7. Send a synthetic `message/send` JSON-RPC request to `/`. Use no real employee information.

If Git integration does not support this nested root, use Cloudflare's Worker editor to create a Worker and paste `src/index.js`; then deploy on the free plan.

The Worker does not store tasks or conversations. No payment or API key is configured. Public endpoint can be called by anyone; use rate limiting / Cloudflare security controls if abuse occurs. Responses are educational and rule-based.

## Example A2A request

```json
{"jsonrpc":"2.0","id":"example-1","method":"message/send","params":{"message":{"role":"user","messageId":"test-1","parts":[{"kind":"text","text":"A fictional company needs a better onboarding process."}]}}}
```

Once deployed, register the actual public Worker Agent Card URL with A2A directories that accept public registration. Do not register the GitHub Pages discovery profile as a live A2A endpoint.
