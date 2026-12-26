import {
  CARRIERS,
  FLUTES,
  PRESETS,
  computeDimWeight,
  generateDxf,
  generateFefcoSvg,
  optimizeBoxPareto,
  runBenchmark25,
} from "./fefco-core.js";
import { mountInteractiveBox3d } from "./box3d.js";
import { registerWebMcpTools } from "./webmcp.js";

const PEERS = [
  { name: "Kardus Mill", url: "https://mill.azzaky.web.id" },
  { name: "Kardus Carrier Rates", url: "https://carrier.azzaky.web.id" },
];

const SAMPLE_CSV = [
  "sku,style,flute,l_mm,w_mm,h_mm,actual_kg,carrier_id",
  "DRIP-BAG,0427,E,176,142,96,0.38,ups",
  "LAMP-BAR,0421,B,364,178,80,0.85,dhl",
  "HONEY-3J,0201,C,278,208,176,1.60,dhl",
].join("\n");

function readInitialSpec() {
  if (typeof location === "undefined") return PRESETS[0];
  const q = new URLSearchParams(location.search);
  const preset = PRESETS.find((p) => p.id === q.get("preset")) || PRESETS[0];
  const l = Number(q.get("l"));
  const w = Number(q.get("w"));
  const h = Number(q.get("h"));
  const style = q.get("style");
  const flute = q.get("flute");
  const carrier = q.get("carrier");
  return {
    ...preset,
    lMm: Number.isFinite(l) && l >= 40 && l <= 1200 ? Math.round(l) : preset.lMm,
    wMm: Number.isFinite(w) && w >= 30 && w <= 1000 ? Math.round(w) : preset.wMm,
    hMm: Number.isFinite(h) && h >= 20 && h <= 1000 ? Math.round(h) : preset.hMm,
    style: ["0201", "0421", "0427"].includes(style) ? style : preset.style,
    flute: FLUTES[flute] ? flute : preset.flute,
    carrierId: CARRIERS[carrier] ? carrier : preset.carrierId,
  };
}

const initial = readInitialSpec();
const state = {
  ...initial,
  baselineCostUsd: computeDimWeight(initial.lMm, initial.wMm, initial.hMm, initial.actualKg, initial.carrierId).estCostUsd,
  baselineDims: `${initial.lMm}×${initial.wMm}×${initial.hMm} mm`,
  ghostDims: null,
  shaved: false,
  foldRatio: 0.92,
  version: 1,
  lastCommit: null,
};

function currentSnapshot() {
  const dim = computeDimWeight(state.lMm, state.wMm, state.hMm, state.actualKg, state.carrierId);
  const dieline = generateFefcoSvg({
    style: state.style,
    lMm: state.lMm,
    wMm: state.wMm,
    hMm: state.hMm,
    flute: state.flute,
    ghostDims: state.ghostDims,
  });
  return {
    version: state.version,
    presetId: state.id,
    sku: state.sku,
    name: state.name,
    style: state.style,
    flute: state.flute,
    fluteLabel: (FLUTES[state.flute] || FLUTES.E).label,
    lMm: state.lMm,
    wMm: state.wMm,
    hMm: state.hMm,
    actualKg: state.actualKg,
    carrierId: state.carrierId,
    quantity: state.quantity,
    sheetWMm: dieline.sheetWMm,
    sheetHMm: dieline.sheetHMm,
    nesting: dieline.nesting,
    dielineValid: dieline.valid,
    dim,
    peers: PEERS,
    lastCommit: state.lastCommit,
  };
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

let box3d = null;

function render() {
  const snap = currentSnapshot();
  const mount2d = document.querySelector("#dieline-mount");
  if (mount2d) {
    mount2d.innerHTML = generateFefcoSvg({ ...state, ghostDims: state.ghostDims, theme: "studio" }).svg;
  }

  if (box3d) {
    box3d.update({
      lMm: state.lMm,
      wMm: state.wMm,
      hMm: state.hMm,
      flute: state.flute,
      style: state.style,
      foldRatio: state.foldRatio,
      dimDriven: snap.dim.dimDriven,
      shaved: state.shaved,
    });
  }

  const sheetEl = document.querySelector("#sheet-meta");
  if (sheetEl) {
    sheetEl.textContent = `FEFCO ${snap.style} · ${snap.flute}-Flute · Blank ${snap.sheetWMm}×${snap.sheetHMm} mm`;
  }

  const setVal = (sel, val) => {
    const el = document.querySelector(sel);
    if (el) el.value = String(val);
  };
  setVal("#inp-l", state.lMm);
  setVal("#inp-w", state.wMm);
  setVal("#inp-h", state.hMm);
  setVal("#inp-style", state.style);
  setVal("#inp-flute", state.flute);
  setVal("#inp-carrier", state.carrierId);
  setVal("#inp-fold", state.foldRatio);

  const setTxt = (sel, txt, cls) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.textContent = txt;
    if (cls) el.className = `v ${cls}`;
  };
  setTxt("#m-dim", `${snap.dim.dimKg.toFixed(2)} kg`, snap.dim.dimDriven ? "warn" : "ok");
  setTxt("#m-billable", `${snap.dim.billableKg.toFixed(2)} kg`);
  setTxt("#m-cost", `$${snap.dim.estCostUsd.toFixed(2)}`);
  setTxt(
    "#m-trim",
    snap.dim.trimToDropMm > 0 ? `-${snap.dim.trimToDropMm} mm (${snap.dim.trimAxis})` : "At floor",
    snap.dim.trimToDropMm > 0 ? "warn" : "ok"
  );
  setTxt("#m-yield", `${snap.nesting.perSheet}/sht (${snap.nesting.yieldPct}%)`);

  const deltaEl = document.querySelector("#delta-banner");
  if (deltaEl) {
    const saved = Math.round((state.baselineCostUsd - snap.dim.estCostUsd) * 100) / 100;
    if (saved > 0) {
      const pct = Math.round((saved / state.baselineCostUsd) * 1000) / 10;
      const saved500 = Math.round(saved * 500);
      deltaEl.className = "delta-banner saved";
      deltaEl.textContent = `SAVED -${pct}% · ${state.baselineDims} ($${state.baselineCostUsd.toFixed(2)}) -> ${state.lMm}×${state.wMm}×${state.hMm} mm ($${snap.dim.estCostUsd.toFixed(2)}) · $${saved500}/500 boxes`;
    } else {
      const opt = optimizeBoxPareto(state);
      deltaEl.className = "delta-banner";
      deltaEl.textContent = opt.canOptimize
        ? `CLIFF ALERT: -${opt.trimMm} mm (${opt.trimAxis}) drops $${opt.before.estCostUsd.toFixed(2)} -> $${opt.after.estCostUsd.toFixed(2)} (-${opt.savedPct}% · save $${opt.savedPer500Usd} / 500 boxes)`
        : `Optimal tier reached for ${snap.dim.carrierName}.`;
    }
  }

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.preset === state.id);
  });

  const shaveBtn = document.querySelector("#btn-shave");
  if (shaveBtn) {
    const opt = optimizeBoxPareto(state);
    shaveBtn.textContent = opt.canOptimize ? `Shave -${opt.trimMm} mm` : "Tier Optimal";
  }

  const log = document.querySelector("#commit-log");
  if (log && state.lastCommit) {
    log.textContent = `Sealed ${state.lastCommit.sku} · ${state.lastCommit.dims} · sha256:${state.lastCommit.sha256.slice(0, 12)}`;
  }
}

function renderBenchmark() {
  const sumEl = document.querySelector("#bench-summary");
  const tbody = document.querySelector("#bench-tbody");
  if (!sumEl || !tbody) return;
  const bench = runBenchmark25();
  const s = bench.summary;
  sumEl.innerHTML = [
    ["Cliff Drops", `${s.cliffDrops}/${s.totalSkus}`, "ok"],
    ["Avg Savings", `-${s.avgSavedPct}%`, "ok"],
    ["Total $/500", `$${s.totalSavedPer500Usd.toLocaleString()}`, "ok"],
    ["Valid CAD", `${s.dielineValidPct}%`, "ok"],
    ["Median Solver", `${s.medianSolverMs} ms`, ""],
  ]
    .map(([k, v, cls]) => `<div class="rd"><span class="k">${k}</span><span class="v ${cls}">${v}</span></div>`)
    .join("");

  tbody.innerHTML = bench.rows
    .map(
      (r, idx) => `<tr class="clickable" data-bidx="${idx}">
        <td><strong>${r.sku}</strong></td>
        <td>${r.style} · ${r.flute}</td>
        <td>${r.carrierId.toUpperCase()}</td>
        <td>${r.beforeDims} ($${r.beforeUsd.toFixed(2)})</td>
        <td>${r.afterDims} ($${r.afterUsd.toFixed(2)})</td>
        <td>${r.trimLabel}</td>
        <td class="${r.savedPct > 0 ? "saved-cell" : ""}">${r.savedPct > 0 ? `-${r.savedPct}%` : "0%"}</td>
        <td>$${r.savedPer500Usd}</td>
        <td>${r.yieldPct}%</td>
      </tr>`
    )
    .join("");

  tbody.querySelectorAll("tr.clickable").forEach((tr) => {
    tr.addEventListener("click", () => {
      const row = bench.rows[Number(tr.dataset.bidx)];
      if (!row) return;
      loadSpec({ ...row.raw, id: "custom", quantity: 500 });
      switchTab("cad");
    });
  });
}

function parseBatchInput(raw) {
  if (raw.length > 32 * 1024) throw new Error("Input exceeds 32 KB limit.");
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("Paste CSV lines or a JSON array first.");
  let rows;
  if (trimmed.startsWith("[")) {
    rows = JSON.parse(trimmed);
  } else {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim());
    const start = lines[0].toLowerCase().includes("sku") ? 1 : 0;
    rows = lines.slice(start).map((line) => {
      const [sku, style, flute, l, w, h, kg, carrier] = line.split(",").map((s) => s.trim());
      return { sku, style, flute, lMm: Number(l), wMm: Number(w), hMm: Number(h), actualKg: Number(kg), carrierId: carrier };
    });
  }
  if (!Array.isArray(rows) || rows.length === 0) throw new Error("No SKU rows found.");
  if (rows.length > 50) throw new Error("Maximum 50 SKUs per batch.");
  for (const r of rows) {
    if (!Number.isFinite(r.lMm) || r.lMm <= 0 || !Number.isFinite(r.wMm) || r.wMm <= 0 || !Number.isFinite(r.hMm) || r.hMm <= 0 || !Number.isFinite(r.actualKg) || r.actualKg <= 0) {
      throw new Error(`Invalid dimensions or weight for SKU "${r.sku || "?"}" — expected sku,style,flute,l_mm,w_mm,h_mm,actual_kg,carrier_id.`);
    }
  }
  return rows;
}

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${name}`));
}

function loadSpec(spec) {
  Object.assign(state, spec, {
    baselineCostUsd: computeDimWeight(spec.lMm, spec.wMm, spec.hMm, spec.actualKg, spec.carrierId).estCostUsd,
    baselineDims: `${spec.lMm}×${spec.wMm}×${spec.hMm} mm`,
    ghostDims: null,
    shaved: false,
    lastCommit: null,
  });
  state.version += 1;
  render();
}

export class App {
  static page = {
    getState() {
      return currentSnapshot();
    },
    computeOptimization() {
      return optimizeBoxPareto(state);
    },
    buildDielineLink(args = {}) {
      const style = ["0201", "0421", "0427"].includes(args.style) ? args.style : state.style;
      const flute = FLUTES[args.flute] ? args.flute : state.flute;
      const carrierId = CARRIERS[args.carrier_id] ? args.carrier_id : state.carrierId;
      const l = Math.max(40, Math.min(1200, Math.round(Number(args.l_mm ?? state.lMm))));
      const w = Math.max(30, Math.min(1000, Math.round(Number(args.w_mm ?? state.wMm))));
      const h = Math.max(20, Math.min(1000, Math.round(Number(args.h_mm ?? state.hMm))));
      const dieline = generateFefcoSvg({ style, lMm: l, wMm: w, hMm: h, flute });
      const dim = computeDimWeight(l, w, h, state.actualKg, carrierId);
      const shareUrl = `https://kardus.azzaky.web.id/?l=${l}&w=${w}&h=${h}&style=${style}&flute=${flute}&carrier=${carrierId}`;
      return { shareUrl, sheetWMm: dieline.sheetWMm, sheetHMm: dieline.sheetHMm, nesting: dieline.nesting, dim };
    },
    checkCommit(args) {
      if (args.expectedVersion !== state.version) {
        return { ok: false, reason: `Spec changed (version ${state.version}); inspect box again before committing.`, field: "expectedVersion" };
      }
      if (!args.sku || String(args.sku).trim().length === 0) {
        return { ok: false, reason: "SKU is required.", field: "sku" };
      }
      return { ok: true };
    },
    applyBoxSpec(args = {}) {
      const prevDims = { lMm: state.lMm, wMm: state.wMm, hMm: state.hMm };
      const nextL = args.l_mm !== undefined ? Math.max(40, Math.min(1200, Math.round(Number(args.l_mm)))) : state.lMm;
      const nextW = args.w_mm !== undefined ? Math.max(30, Math.min(1000, Math.round(Number(args.w_mm)))) : state.wMm;
      const nextH = args.h_mm !== undefined ? Math.max(20, Math.min(1000, Math.round(Number(args.h_mm)))) : state.hMm;
      const nextStyle = ["0201", "0421", "0427"].includes(args.style) ? args.style : state.style;
      const nextFlute = FLUTES[args.flute] ? args.flute : state.flute;
      const nextCarrier = CARRIERS[args.carrier_id] ? args.carrier_id : state.carrierId;
      Object.assign(state, {
        lMm: nextL,
        wMm: nextW,
        hMm: nextH,
        style: nextStyle,
        flute: nextFlute,
        carrierId: nextCarrier,
        ghostDims: prevDims,
        shaved: computeDimWeight(nextL, nextW, nextH, state.actualKg, nextCarrier).estCostUsd < state.baselineCostUsd,
      });
      state.version += 1;
      render();
      return { ok: true, state: currentSnapshot() };
    },
    async commitProductionSpec(args) {
      const check = App.page.checkCommit(args);
      if (!check.ok) return check;
      const snap = currentSnapshot();
      const canonical = JSON.stringify({
        sku: String(args.sku).trim(),
        style: snap.style,
        flute: snap.flute,
        dims: [snap.lMm, snap.wMm, snap.hMm],
        carrier: snap.carrierId,
        estCostUsd: snap.dim.estCostUsd,
        version: state.version,
      });
      const sha256 = await sha256Hex(canonical);
      state.lastCommit = {
        sku: String(args.sku).trim(),
        dims: `${snap.lMm}×${snap.wMm}×${snap.hMm} mm (${snap.flute}-flute)`,
        carrier: snap.dim.carrierName,
        estCostUsd: snap.dim.estCostUsd,
        sha256,
        committedAt: new Date().toISOString(),
      };
      state.version += 1;
      render();
      return { ok: true, receipt: state.lastCommit, version: state.version };
    },
  };
}

function bindUi() {
  document.querySelectorAll(".tab").forEach((t) => {
    t.addEventListener("click", () => switchTab(t.dataset.tab));
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      loadSpec(p);
      if (typeof history !== "undefined") {
        const u = new URL(location.href);
        u.search = `?preset=${p.id}`;
        history.replaceState(null, "", u);
      }
      switchTab("cad");
    });
  });

  document.querySelector("#btn-reset")?.addEventListener("click", () => {
    const p = PRESETS.find((x) => x.id === state.id) || PRESETS[0];
    loadSpec(p);
  });

  document.querySelector("#btn-shave")?.addEventListener("click", () => {
    const opt = optimizeBoxPareto(state);
    if (opt.canOptimize) {
      state.ghostDims = { lMm: state.lMm, wMm: state.wMm, hMm: state.hMm };
      state.lMm = opt.optimizedDims.lMm;
      state.wMm = opt.optimizedDims.wMm;
      state.hMm = opt.optimizedDims.hMm;
      state.shaved = true;
      state.version += 1;
      render();
    }
  });

  document.querySelector("#btn-svg")?.addEventListener("click", () => {
    downloadFile(`kardus-${state.sku}-${state.style}.svg`, generateFefcoSvg(state).svg, "image/svg+xml");
  });

  document.querySelector("#btn-dxf")?.addEventListener("click", () => {
    downloadFile(`kardus-${state.sku}-${state.style}.dxf`, generateDxf(state), "application/dxf");
  });

  document.querySelector("#btn-share")?.addEventListener("click", async () => {
    const { shareUrl } = App.page.buildDielineLink();
    try {
      await navigator.clipboard.writeText(shareUrl);
      const b = document.querySelector("#btn-share");
      if (b) {
        const old = b.textContent;
        b.textContent = "Copied";
        setTimeout(() => { b.textContent = old; }, 1200);
      }
    } catch {
      window.prompt("Share link:", shareUrl);
    }
  });

  document.querySelector("#btn-sample-csv")?.addEventListener("click", () => {
    const el = document.querySelector("#batch-input");
    if (el) el.value = SAMPLE_CSV;
  });

  document.querySelector("#btn-run-batch")?.addEventListener("click", () => {
    const raw = document.querySelector("#batch-input")?.value || "";
    const status = document.querySelector("#batch-status");
    const out = document.querySelector("#batch-out");
    try {
      const rows = parseBatchInput(raw);
      const opts = rows.map((r) => ({ sku: r.sku || "SKU", opt: optimizeBoxPareto(r) }));
      const totalSaved = Math.round(opts.reduce((s, x) => s + x.opt.savedPer500Usd, 0));
      if (status) status.textContent = `Optimized ${opts.length} SKU(s) locally — total savings $${totalSaved} / 500 boxes each.`;
      if (out) {
        out.innerHTML = `<table class="data-table"><thead><tr><th>SKU</th><th>Trim</th><th>Before</th><th>After</th><th>Saved</th></tr></thead><tbody>${opts
          .map(
            (x) => `<tr><td>${x.sku}</td><td>${x.opt.trimMm ? `-${x.opt.trimMm} mm` : "0 mm"}</td><td>$${x.opt.before.estCostUsd.toFixed(2)}</td><td>$${x.opt.after.estCostUsd.toFixed(2)}</td><td class="${x.opt.savedPct > 0 ? "saved-cell" : ""}">${x.opt.savedPct > 0 ? `-${x.opt.savedPct}%` : "0%"}</td></tr>`
          )
          .join("")}</tbody></table>`;
      }
    } catch (err) {
      if (status) status.textContent = `Error: ${err.message}`;
      if (out) out.innerHTML = "";
    }
  });

  const wire = (sel, key, parse) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.addEventListener("input", () => {
      state[key] = parse(el.value);
      state.ghostDims = null;
      state.shaved = false;
      state.version += 1;
      render();
    });
  };
  wire("#inp-l", "lMm", (v) => Math.max(40, Math.min(1200, Math.round(Number(v) || 168))));
  wire("#inp-w", "wMm", (v) => Math.max(30, Math.min(1000, Math.round(Number(v) || 140))));
  wire("#inp-h", "hMm", (v) => Math.max(20, Math.min(1000, Math.round(Number(v) || 100))));
  wire("#inp-style", "style", (v) => v);
  wire("#inp-flute", "flute", (v) => v);
  wire("#inp-carrier", "carrierId", (v) => v);
  wire("#inp-fold", "foldRatio", (v) => Math.max(0, Math.min(1, Number(v))));

  document.querySelectorAll("[data-chip]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const inp = document.querySelector("#ns-input");
      const send = document.querySelector("#ns-send");
      if (!inp || !send) return;
      inp.value = chip.dataset.chip;
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      send.click();
    });
  });
}

if (typeof document !== "undefined") {
  box3d = mountInteractiveBox3d(document.querySelector("#iso-mount"));
  bindUi();
  render();
  renderBenchmark();
  registerWebMcpTools(App.page);
}
