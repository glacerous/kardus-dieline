/**
 * oaw-cf-router — Publisher-funded OpenAI-compatible proxy + SQLite DO peer rules store
 * for Open Agentic Web sites. Enforces daily global + per-IP caps, model allowlist,
 * max_tokens clamp, and CORS headers on OPTIONS and all error replies.
 */

const ALLOWED_STATIC_ORIGINS = new Set([
  "https://kardus.azzaky.web.id",
  "https://mill.azzaky.web.id",
  "https://carrier.azzaky.web.id",
]);

function resolveAllowOrigin(origin) {
  if (!origin) return "*";
  if (ALLOWED_STATIC_ORIGINS.has(origin)) return origin;
  if (/^https:\/\/[a-z0-9-]+\.pages\.dev$/i.test(origin)) return origin;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return origin;
  return "";
}

function corsHeaders(origin) {
  const allow = resolveAllowOrigin(origin);
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (allow) headers["Access-Control-Allow-Origin"] = allow;
  return headers;
}

function plainError(status, message, origin) {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      ...corsHeaders(origin),
    },
  });
}

function jsonReply(payload, status, origin) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(origin),
    },
  });
}

function sanitizePeerOverrides(peer, input) {
  if (!input || typeof input !== "object") return null;
  if (peer === "mill") {
    const out = {};
    for (const id of ["E", "B", "C"]) {
      const row = input[id];
      if (!row || typeof row !== "object") continue;
      const rate = Number(row.sheetRateUsdPerM2);
      const moq = Number(row.minOrderQty);
      if (Number.isFinite(rate) && rate >= 0.5 && rate <= 10 && Number.isFinite(moq) && moq >= 50 && moq <= 5000) {
        out[id] = { sheetRateUsdPerM2: Math.round(rate * 100) / 100, minOrderQty: Math.round(moq) };
      }
    }
    return Object.keys(out).length ? out : null;
  }
  if (peer === "carrier") {
    const out = {};
    for (const id of ["usps", "ups", "dhl", "jne", "pos_id"]) {
      const row = input[id];
      if (!row || typeof row !== "object") continue;
      const div = Number(row.divisorCm3PerKg);
      if (Number.isFinite(div) && div >= 2000 && div <= 10000) {
        out[id] = { divisorCm3PerKg: Math.round(div) };
      }
    }
    return Object.keys(out).length ? out : null;
  }
  return null;
}

export class RateLimiterDO {
  constructor(ctx) {
    this.ctx = ctx;
    this.ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS counters (key TEXT PRIMARY KEY, count INTEGER NOT NULL)"
    );
  }

  async fetch(request) {
    const { day, ip, globalCap, ipCap } = await request.json();
    const gKey = `g:${day}`;
    const iKey = `ip:${day}:${ip}`;

    const readCount = (key) => {
      const rows = this.ctx.storage.sql
        .exec("SELECT count FROM counters WHERE key = ?", key)
        .toArray();
      return rows.length ? Number(rows[0].count) : 0;
    };

    const gCount = readCount(gKey);
    if (gCount >= globalCap) {
      return Response.json({ allowed: false, scope: "global", count: gCount });
    }
    const iCount = readCount(iKey);
    if (iCount >= ipCap) {
      return Response.json({ allowed: false, scope: "ip", count: iCount });
    }

    this.ctx.storage.sql.exec(
      "INSERT INTO counters (key, count) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET count = count + 1",
      gKey
    );
    this.ctx.storage.sql.exec(
      "INSERT INTO counters (key, count) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET count = count + 1",
      iKey
    );
    return Response.json({ allowed: true, globalCount: gCount + 1, ipCount: iCount + 1 });
  }
}

export class PeerRulesDO {
  constructor(ctx) {
    this.ctx = ctx;
    this.ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS peer_rules (peer TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL)"
    );
  }

  async fetch(request) {
    const url = new URL(request.url);
    const peer = url.searchParams.get("peer") || "";

    if (request.method === "GET") {
      const rows = this.ctx.storage.sql
        .exec("SELECT payload, updated_at FROM peer_rules WHERE peer = ?", peer)
        .toArray();
      if (!rows.length) return Response.json({ overrides: null, updatedAt: null });
      return Response.json({ overrides: JSON.parse(rows[0].payload), updatedAt: rows[0].updated_at });
    }

    if (request.method === "DELETE") {
      this.ctx.storage.sql.exec("DELETE FROM peer_rules WHERE peer = ?", peer);
      return Response.json({ ok: true, overrides: null, updatedAt: null });
    }

    const data = await request.json();
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      "INSERT INTO peer_rules (peer, payload, updated_at) VALUES (?, ?, ?) ON CONFLICT(peer) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at",
      peer,
      JSON.stringify(data.overrides),
      now
    );
    return Response.json({ ok: true, overrides: data.overrides, updatedAt: now });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Static health check registered BEFORE CORS/auth/method guards (zero DO/upstream calls).
    if (url.pathname === "/health" && request.method === "GET") {
      return new Response(
        JSON.stringify({ ok: true, service: "oaw-cf-router", version: "1.1.0" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    // Live cross-origin peer rule override endpoints (mill / carrier)
    const peerMatch = url.pathname.match(/^\/peers\/(mill|carrier)\/rules$/);
    if (peerMatch) {
      const peer = peerMatch[1];
      const stub = env.PEER_RULES.get(env.PEER_RULES.idFromName("peers"));
      if (request.method === "GET") {
        const res = await stub.fetch(`https://peers/rules?peer=${peer}`);
        return jsonReply(await res.json(), 200, origin);
      }
      if (request.method === "DELETE") {
        const res = await stub.fetch(`https://peers/rules?peer=${peer}`, { method: "DELETE" });
        return jsonReply(await res.json(), 200, origin);
      }
      if (request.method === "POST") {
        const allow = resolveAllowOrigin(origin);
        if (origin && !allow) return plainError(403, "Origin not permitted.", origin);
        const text = await request.text();
        if (text.length > 8192) return plainError(413, "Payload too large.", origin);
        let parsed;
        try { parsed = JSON.parse(text); } catch { return plainError(400, "Invalid JSON.", origin); }
        const sanitized = sanitizePeerOverrides(peer, parsed?.overrides ?? parsed);
        if (!sanitized) return plainError(400, "No valid bounded overrides provided.", origin);
        const res = await stub.fetch(`https://peers/rules?peer=${peer}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ overrides: sanitized }),
        });
        return jsonReply(await res.json(), 200, origin);
      }
      return plainError(405, "Method not allowed.", origin);
    }

    const allowedModels = String(env.ALLOWED_MODELS || "gemini-2.5-flash")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (url.pathname === "/v1/models" && request.method === "GET") {
      return jsonReply(
        {
          object: "list",
          data: allowedModels.map((id) => ({ id, object: "model", owned_by: "kardus-router" })),
        },
        200,
        origin
      );
    }

    if (url.pathname !== "/v1/chat/completions" || request.method !== "POST") {
      return plainError(404, "Not found.", origin);
    }

    if (!env.GEMINI_API_KEY) {
      return plainError(503, "Router key is not configured on this server.", origin);
    }

    const allow = resolveAllowOrigin(origin);
    if (origin && !allow) {
      return plainError(403, "Origin not permitted on this router.", origin);
    }

    const rawText = await request.text();
    if (rawText.length > 128 * 1024) {
      return plainError(413, "Request payload exceeds 128 KB limit.", origin);
    }

    let body;
    try {
      body = JSON.parse(rawText);
    } catch {
      return plainError(400, "Invalid JSON body.", origin);
    }

    const model = String(body?.model || allowedModels[0]);
    if (!allowedModels.includes(model)) {
      return plainError(
        400,
        `Model "${model}" is not allowed. Use one of: ${allowedModels.join(", ")}.`,
        origin
      );
    }

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const day = new Date().toISOString().slice(0, 10);
    const limiterId = env.RATE_LIMITER.idFromName("global");
    const limiterResp = await env.RATE_LIMITER.get(limiterId).fetch("https://limiter/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        day,
        ip,
        globalCap: Number(env.DAILY_GLOBAL_CAP || 800),
        ipCap: Number(env.PER_IP_DAILY_CAP || 80),
      }),
    });
    const gate = await limiterResp.json();
    if (!gate.allowed) {
      return plainError(
        429,
        "Today's free allowance on Kardus is used up. Add your own key or click Connect with Otari in AI model settings.",
        origin
      );
    }

    const maxTokensCap = Number(env.MAX_TOKENS || 1536);
    const forwarded = {
      ...body,
      model,
      max_tokens: Math.min(Number(body?.max_tokens) || maxTokensCap, maxTokensCap),
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const upstream = await fetch(`${env.UPSTREAM_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.GEMINI_API_KEY}`,
        },
        body: JSON.stringify(forwarded),
        signal: controller.signal,
      });

      const respHeaders = new Headers(upstream.headers);
      respHeaders.delete("content-length");
      respHeaders.delete("content-encoding");
      for (const [k, v] of Object.entries(corsHeaders(origin))) {
        respHeaders.set(k, v);
      }
      if (!upstream.ok) {
        const errText = await upstream.text();
        return plainError(
          upstream.status,
          `Upstream model error (HTTP ${upstream.status}). Add your own key or Connect with Otari in AI model settings. ${errText.slice(0, 120)}`,
          origin
        );
      }
      return new Response(upstream.body, { status: upstream.status, headers: respHeaders });
    } catch (err) {
      const msg = err?.name === "AbortError" ? "Upstream model timed out after 20s." : "Upstream model connection failed.";
      return plainError(504, msg, origin);
    } finally {
      clearTimeout(timer);
    }
  },
};
