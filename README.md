# Kardus

Live Studio: **https://kardus.azzaky.web.id** · Mill Peer: **https://mill.azzaky.web.id** · Carrier Peer: **https://carrier.azzaky.web.id** · Edge Router Health: **https://router.azzaky.web.id/health**

Parametric FEFCO (`0201`, `0421`, `0427`) dieline CAD & dimensional-weight (DIM-cliff) optimizer running across a three-origin Open Agentic Web — zero login, zero BYO API key required.

**Verified Benchmark (`benchmarks/dim-cliff-25.json`):** `24/25` e-commerce SKUs drop a billing tier · `-21.57%` average shipping savings · `$31,595` saved per 500-box run · `0.135 ms` median solver latency · `100%` valid FEFCO CAD geometry · `3/3` Stage 1 conformance PASS (`0 FAIL`, `0 WARN`).

![Kardus Studio Workbench after shaving 4 mm off the Ceramic Mug Mailer to drop from $9.55 to $7.40](assets/cover-studio.png)

## Why Kardus Exists

Shipping carriers bill on `max(actual_weight, volume / divisor)` rounded up to discrete weight steps. Shaving **3–4 mm** off a single box axis often drops a parcel into a cheaper billing tier (`$9.55 → $7.40` on a 500-unit mug run = **`$1,075` saved**).

Most packaging calculators are siloed spreadsheets. Kardus splits the real supply chain into **three independent Open Agentic Web origins** that discover each other, ask for visitor consent before every cross-origin call, and keep the CAD math deterministic in the browser:

1. **`kardus.azzaky.web.id`** (Studio): Parametric 2D SVG/DXF dieline CAD, interactive 2.5D folding box, Pareto DIM-cliff solver, 25-SKU benchmark, batch CSV optimizer, SHA-256 commit sealing, and 2-agent coordinator (`kardus_studio_agent` + `dieline_optimizer_specialist`).
2. **`mill.azzaky.web.id`** (Corrugated Mill Peer): Independent board stock schedule (`E`, `B`, `C` flute, ECT strength, kerf, MOQ, sheet rate) with live editable rates stored in `PeerRulesDO`.
3. **`carrier.azzaky.web.id`** (Parcel Freight Peer): Independent five-carrier DIM divisor schedule (`USPS`, `UPS`, `DHL`, `JNE`, `Pos Indonesia`) and billing-cliff staircase with live editable divisors.
4. **`router.azzaky.web.id`** (Publisher-Funded Edge Router): Cloudflare Worker (`gemini-2.5-flash`) with SQLite Durable Object daily caps (`RateLimiterDO`) and shared peer rules (`PeerRulesDO`), failing over gracefully to BYOK / Mozilla Otari if capped.

## Live Multi-Origin Agent Run

Real `gemini-2.5-flash` execution on `kardus.azzaky.web.id` after clicking **Quote Mill & Carrier** and approving both cross-origin consent cards (no API key entered by visitor):

![Kardus Studio live multi-origin quote from Kardus Mill and Kardus Carrier Rates](assets/studio-live-agent.png)

## Architecture

![Kardus three-origin Open Agentic Web architecture diagram](assets/architecture.png)

```mermaid
flowchart LR
  S["kardus.azzaky.web.id<br/>Studio CAD + 2-Agent Network"]
  M["mill.azzaky.web.id<br/>Corrugated Mill Peer"]
  C["carrier.azzaky.web.id<br/>Parcel Freight Peer"]
  R["router.azzaky.web.id<br/>CF Worker + SQLite DO"]
  O["BYOK / Mozilla Otari<br/>Failover on HTTP 429"]

  S -- "Consent Card + Bridge" --> M
  S -- "Consent Card + Bridge" --> C
  S -. "POST /v1/chat/completions" .-> R
  M -. "POST /peers/mill/rules" .-> R
  C -. "POST /peers/carrier/rules" .-> R
  R -. "429 fallback" .-> O
```

## Independent Peer Origins

| Kardus Mill (`mill.azzaky.web.id`) | Kardus Freight (`carrier.azzaky.web.id`) |
| --- | --- |
| ![Kardus Mill peer site with flute caliper rig and rate schedule](assets/mill-rig.png) | ![Kardus Freight peer site with weighbridge gantry and billing-cliff staircase](assets/carrier-rig.png) |

Edit a board rate on **Mill** (or a divisor on **Carrier**) and click **Publish rules**. On the next Studio query, the Mill/Carrier agent quotes the updated rate across origins immediately.

## 25-SKU DIM-Cliff Benchmark

![Kardus 25-SKU deterministic benchmark tab](assets/benchmark-25.png)

Run reproducibly with `npm run bench`:

| Metric | Value |
| --- | --- |
| SKUs evaluated | `25` (across `USPS`, `UPS`, `DHL`, `JNE`, `Pos Indonesia`; styles `0201`, `0421`, `0427`) |
| Billing tier dropped | **`24 / 25`** (`96%`) |
| Average shipping savings | **`-21.57%`** |
| Total saved per 500-box run | **`$31,595`** |
| Valid FEFCO CAD geometry | **`100%`** |
| Median solver latency | **`0.135 ms`** |

## Open Agentic Web Conformance Map

Official `check_site.mjs --scripted-only` Stage 1 audit passes cleanly across all three domains (**0 FAIL, 0 WARN**):

| Artifact | Studio (`sites/kardus/`) | Mill (`sites/mill/`) | Carrier (`sites/carrier/`) |
| --- | --- | --- | --- |
| Manifest | `agent-manifest.json` | `agent-manifest.json` | `agent-manifest.json` |
| Network JSON | `kardus_studio.network.json` | `kardus_mill.network.json` | `kardus_carrier.network.json` |
| Agent HOCON | `kardus_studio.hocon` | `kardus_mill.hocon` | `kardus_carrier.hocon` |
| Action Bridge | `bridge/action-bridge.html` | `bridge/action-bridge.html` | `bridge/action-bridge.html` |
| A2A Agent Card | `.well-known/agent-card.json` | — | — |
| MCP Descriptor | `agent-mcp.json` | `agent-mcp.json` | `agent-mcp.json` |
| Browser Mount | `site.js` (`commit_production_spec` gate) | `site.js` | `site.js` |

Publisher-funded edge proxy & live peer state live in [`workers/oaw-cf-router/src/index.js`](workers/oaw-cf-router/src/index.js).

## Reusable MIT Packages

Two standalone modules extracted from this build for the Open Agentic Web community:

- **[`packages/fefco-dieline-core`](packages/fefco-dieline-core/README.md)** — Zero-dependency ESM FEFCO `0201`/`0421`/`0427` SVG/DXF generator, 2.5D folding box, sheet nesting calculator, and Pareto DIM-cliff solver.
- **[`workers/oaw-cf-router`](workers/oaw-cf-router/README.md)** — Drop-in Cloudflare Worker proxy with SQLite Durable Object daily caps (`RateLimiterDO`), bounded shared state (`PeerRulesDO`), static `/health`, CORS, and BYOK / Otari failover.

## Live vs Deterministic Disclosure

- **Live:** Three-origin OAW manifests/networks/action bridges, cross-origin consent cards, SQLite DO `PeerRulesDO` live rule edits, Cloudflare Worker proxy (`gemini-2.5-flash`), and BYOK / Mozilla Otari failover.
- **Deterministic (browser / zero-LLM):** FEFCO SVG & R12 DXF geometry, interactive 2.5D folding box, Pareto DIM-cliff solver, 25-SKU benchmark, batch CSV optimizer (max `32 KB` / `50` SKUs), and Web Crypto SHA-256 commit sealing.
- **Reference data note:** Carrier DIM divisors and base/step pricing use public reference schedules for planning and tier-cliff detection, not live parcel label-booking APIs.

## Local Development

```bash
npm test    # 9/9 unit tests (packages/fefco-dieline-core)
npm run bench  # Regenerates 25-SKU benchmark metrics
npm run build  # Rebuilds vendor runtime & .network.json for all 3 sites
```

No `.env` or API key is needed to run tests, benchmarks, or deterministic CAD features. To host your own LLM proxy, follow [`workers/oaw-cf-router/README.md`](workers/oaw-cf-router/README.md).

## Licenses & Attribution

- **Project code:** MIT License ([`LICENSE`](LICENSE)).
- **Open Agentic Web browser runtime:** Apache-2.0 (`vendor/wwaw/runtime/LICENSE.txt`, from [`cognizant-ai-labs/agentic-web`](https://github.com/cognizant-ai-labs/agentic-web)).
- **Self-hosted typography (SIL OFL 1.1):**
  - `BDO Grotesk` (`400–700`) — Lokal Container Tipografi
  - `Nyght Serif` (`300/400` upright on Mill) — Maksym Kobuzan / Tunera
