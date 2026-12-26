# oaw-cf-router

Publisher-funded, OpenAI-compatible Cloudflare Worker proxy and shared live rules store for Open Agentic Web (OAW) sites. Built so judges and first-time visitors can run your agent network immediately with zero API key setup, while keeping your upstream key secret and bounded.

## What It Provides

- **Zero-key inference proxy (`POST /v1/chat/completions`):** Forwards requests to any OpenAI-compatible upstream (configured here for Google Gemini `gemini-2.5-flash` / `gemini-2.5-flash-lite`), keeps `GEMINI_API_KEY` solely as a Worker secret, enforces model allowlist, `128 KB` payload cap, `max_tokens` clamp, and `20s` upstream timeout.
- **Durable global + per-IP daily caps (`RateLimiterDO`):** SQLite-backed Durable Object (`new_sqlite_classes`, free-plan safe) enforcing `DAILY_GLOBAL_CAP` and `PER_IP_DAILY_CAP`. When capped (`HTTP 429`), the plain-text error tells visitors to add their own key or click **Connect with Otari** in AI model settings.
- **Bounded cross-origin live state (`PeerRulesDO`):** SQLite-backed Durable Object storing validated rule overrides (`GET`, `POST`, `DELETE` `/peers/:peer/rules`, max `8 KB`) so independent peer origins can publish live rate changes read by callers across origins.
- **Static zero-DB health endpoint (`GET /health`):** Registered before CORS, auth, and method guards. Never touches Durable Objects or upstream APIs.
- **CORS on every response:** Includes `OPTIONS` preflight, success replies, and error replies (`400`/`403`/`413`/`429`/`504`) so browser agent runtimes read actionable messages cleanly.

## Deploy in 3 Commands

Prerequisites: Node.js 20+, Cloudflare account (no credit card required for free Workers + SQLite DOs), and `wrangler` authenticated.

```bash
cd workers/oaw-cf-router

# 1. Edit wrangler.toml: set routes (or workers_dev = true) and ALLOWED_STATIC_ORIGINS in src/index.js
# 2. Store your upstream API key as a Worker secret (never commit it)
npx wrangler secret put GEMINI_API_KEY

# 3. Deploy Worker + SQLite Durable Object migrations
npx wrangler deploy
```

Verify deployment:

```bash
curl https://<your-router-domain>/health
# {"ok":true,"service":"oaw-cf-router","version":"1.1.0"}
```

## Configuration (`wrangler.toml`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `UPSTREAM_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai` | OpenAI-compatible upstream base URL |
| `ALLOWED_MODELS` | `gemini-2.5-flash,gemini-2.5-flash-lite` | Comma-separated model allowlist |
| `MAX_TOKENS` | `1536` | Hard ceiling clamped on every request |
| `DAILY_GLOBAL_CAP` | `800` | Global daily request cap across all IPs |
| `PER_IP_DAILY_CAP` | `80` | Per-IP daily request cap (`CF-Connecting-IP`) |
| `GEMINI_API_KEY` | *(secret)* | Upstream bearer key set via `wrangler secret put` |

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Static JSON liveness check (zero DO or upstream hits) |
| `GET` | `/v1/models` | Lists allowed models |
| `POST` | `/v1/chat/completions` | Rate-limited, allowlisted OpenAI-compatible proxy |
| `GET` | `/peers/{mill\|carrier}/rules` | Reads live JSON overrides for peer origin |
| `POST` | `/peers/{mill\|carrier}/rules` | Validates and stores bounded overrides (`Origin`-checked) |
| `DELETE` | `/peers/{mill\|carrier}/rules` | Resets peer overrides back to defaults |

## License

MIT — see root [`LICENSE`](../../LICENSE).
