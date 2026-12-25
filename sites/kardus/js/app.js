import {
  CARRIERS,
  FLUTES,
  PRESETS,
  computeDimWeight,
  generateDxf,
  generateFefcoSvg,
  generateIsometricBoxSvg,
  optimizeBoxForCliff,
} from "./fefco-core.js";

const PEERS = [
  { name: "Kardus Mill", url: "https://mill.azzaky.web.id" },
  { name: "Kardus Carrier Rates", url: "https://carrier.azzaky.web.id" },
];

function initialPreset() {
  if (typeof location !== "undefined") {
    const id = new URLSearchParams(location.search).get("preset");
    const hit = PRESETS.find((p) => p.id === id);
    if (hit) return hit;
  }
  return PRESETS[0];
}

const initial = initialPreset();
const state = {
  ...initial,
  baselineCostUsd: computeDimWeight(initial.lMm, initial.wMm, initial.hMm, initial.actualKg, initial.carrierId).estCostUsd,
  baselineDims: `${initial.lMm}×${initial.wMm}×${initial.hMm} mm`,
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

function render() {
  const snap = currentSnapshot();
  const mount2d = document.querySelector("#dieline-mount");
  if (mount2d) mount2d.innerHTML = generateFefcoSvg(state).svg;

  const mountIso = document.querySelector("#iso-mount");
  if (mountIso) {
    mountIso.innerHTML = generateIsometricBoxSvg({
      lMm: state.lMm,
      wMm: state.wMm,
      hMm: state.hMm,
      flute: state.flute,
      foldRatio: state.foldRatio,
    });
  }

  const sheetEl = document.querySelector("#sheet-meta");
  if (sheetEl) {
    sheetEl.textContent = `FEFCO ${snap.style} · ${snap.flute}-Flute · Sheet ${snap.sheetWMm} × ${snap.sheetHMm} mm`;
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

  const deltaEl = document.querySelector("#delta-banner");
  if (deltaEl) {
    const saved = Math.round((state.baselineCostUsd - snap.dim.estCostUsd) * 100) / 100;
    if (saved > 0) {
      const pct = Math.round((saved / state.baselineCostUsd) * 1000) / 10;
      const saved500 = Math.round(saved * 500);
      deltaEl.className = "delta-banner saved";
      deltaEl.textContent = `Before ${state.baselineDims} ($${state.baselineCostUsd.toFixed(2)}) -> Now ${state.lMm}×${state.wMm}×${state.hMm} mm ($${snap.dim.estCostUsd.toFixed(2)}) · -${pct}% shipping · Save $${saved500} / 500 boxes`;
    } else {
      const opt = optimizeBoxForCliff(state);
      deltaEl.className = "delta-banner";
      deltaEl.textContent = opt.canOptimize
        ? `Ready to shave: -${opt.trimMm} mm (${opt.trimAxis}) drops $${opt.before.estCostUsd.toFixed(2)} -> $${opt.after.estCostUsd.toFixed(2)} (-${opt.savedPct}% · $${opt.savedPer500Usd} / 500 boxes)`
        : `Optimal tier reached for ${snap.dim.carrierName}.`;
    }
  }

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.preset === state.id);
  });

  const log = document.querySelector("#commit-log");
  if (log && state.lastCommit) {
    log.textContent = `Committed ${state.lastCommit.sku} (${state.lastCommit.dims}) · $${state.lastCommit.estCostUsd.toFixed(2)}`;
  }
}

export class App {
  static page = {
    getState() {
      return currentSnapshot();
    },
    computeOptimization() {
      return optimizeBoxForCliff(state);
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
      const nextL = args.l_mm !== undefined ? Math.max(40, Math.min(1200, Math.round(Number(args.l_mm)))) : state.lMm;
      const nextW = args.w_mm !== undefined ? Math.max(30, Math.min(1000, Math.round(Number(args.w_mm)))) : state.wMm;
      const nextH = args.h_mm !== undefined ? Math.max(20, Math.min(1000, Math.round(Number(args.h_mm)))) : state.hMm;
      const nextStyle = ["0201", "0421", "0427"].includes(args.style) ? args.style : state.style;
      const nextFlute = FLUTES[args.flute] ? args.flute : state.flute;
      const nextCarrier = CARRIERS[args.carrier_id] ? args.carrier_id : state.carrierId;
      Object.assign(state, { lMm: nextL, wMm: nextW, hMm: nextH, style: nextStyle, flute: nextFlute, carrierId: nextCarrier });
      state.version += 1;
      render();
      return { ok: true, state: currentSnapshot() };
    },
    commitProductionSpec(args) {
      const check = App.page.checkCommit(args);
      if (!check.ok) return check;
      const snap = currentSnapshot();
      state.lastCommit = {
        sku: String(args.sku).trim(),
        dims: `${snap.lMm}×${snap.wMm}×${snap.hMm} mm (${snap.flute}-flute)`,
        carrier: snap.dim.carrierName,
        estCostUsd: snap.dim.estCostUsd,
        committedAt: new Date().toISOString(),
      };
      state.version += 1;
      render();
      return { ok: true, receipt: state.lastCommit, version: state.version };
    },
  };
}

function loadPreset(p) {
  Object.assign(state, p, {
    baselineCostUsd: computeDimWeight(p.lMm, p.wMm, p.hMm, p.actualKg, p.carrierId).estCostUsd,
    baselineDims: `${p.lMm}×${p.wMm}×${p.hMm} mm`,
    lastCommit: null,
  });
  state.version += 1;
  if (typeof history !== "undefined") {
    const url = new URL(location.href);
    url.searchParams.set("preset", p.id);
    history.replaceState(null, "", url);
  }
  render();
}

function bindUi() {
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS.find((x) => x.id === btn.dataset.preset);
      if (p) loadPreset(p);
    });
  });

  document.querySelector("#btn-reset")?.addEventListener("click", () => {
    const p = PRESETS.find((x) => x.id === state.id) || PRESETS[0];
    loadPreset(p);
  });

  document.querySelector("#btn-shave")?.addEventListener("click", () => {
    const opt = optimizeBoxForCliff(state);
    if (opt.canOptimize) {
      state.lMm = opt.optimizedDims.lMm;
      state.wMm = opt.optimizedDims.wMm;
      state.hMm = opt.optimizedDims.hMm;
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

  const wire = (sel, key, parse) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.addEventListener("input", () => {
      state[key] = parse(el.value);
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
  bindUi();
  render();
}
