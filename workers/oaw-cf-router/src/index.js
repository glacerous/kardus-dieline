/**
 * oaw-cf-router — Publisher-funded OpenAI-compatible proxy for Open Agentic Web sites.
 * Enforces SQLite Durable Object daily global + per-IP caps, model allowlist,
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
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Static health check registered BEFORE CORS/auth/method guards (zero DO/upstream calls).
    if (url.pathname === "/health" && request.method === "GET") {
      return new Response(
        JSON.stringify({ ok: true, service: "oaw-cf-router", version: "1.0.0" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const allowedModels = String(env.ALLOWED_MODELS || "gemini-2.5-flash")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (url.pathname === "/v1/models" && request.method === "GET") {
      return new Response(
        JSON.stringify({
          object: "list",
          data: allowedModels.map((id) => ({ id, object: "model", owned_by: "kardus-router" })),
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders(origin) } }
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

    // Durable global daily + per-IP rate limit (ignores any browser Authorization header).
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
