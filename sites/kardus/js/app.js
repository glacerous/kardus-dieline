import { CARRIERS, FLUTES, PRESETS, computeDimWeight, generateFefcoSvg } from "./fefco-core.js";

const state = {
  ...PRESETS[0],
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
    lastCommit: state.lastCommit,
  };
}

function render() {
  const snap = currentSnapshot();
  const mount = document.querySelector("#dieline-mount");
  if (mount) {
    const dieline = generateFefcoSvg(state);
    mount.innerHTML = dieline.svg;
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
      const nextStyle = args.style === "0201" || args.style === "0427" ? args.style : state.style;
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

function bindUi() {
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      Object.assign(state, p);
      state.version += 1;
      render();
    });
  });

  const wire = (sel, key, parse) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.addEventListener("change", () => {
      state[key] = parse(el.value);
      state.version += 1;
      render();
    });
  };
  wire("#inp-l", "lMm", (v) => Math.max(40, Math.min(1200, Math.round(Number(v) || 132))));
  wire("#inp-w", "wMm", (v) => Math.max(30, Math.min(1000, Math.round(Number(v) || 112))));
  wire("#inp-h", "hMm", (v) => Math.max(20, Math.min(1000, Math.round(Number(v) || 108))));
  wire("#inp-style", "style", (v) => v);
  wire("#inp-flute", "flute", (v) => v);
  wire("#inp-carrier", "carrierId", (v) => v);

  const optBtn = document.querySelector("#btn-shave");
  if (optBtn) {
    optBtn.addEventListener("click", () => {
      const dim = computeDimWeight(state.lMm, state.wMm, state.hMm, state.actualKg, state.carrierId);
      if (dim.trimToDropMm > 0) {
        state[dim.trimAxis] = Math.max(40, state[dim.trimAxis] - dim.trimToDropMm);
        state.version += 1;
        render();
      }
    });
  }
}

if (typeof document !== "undefined") {
  bindUi();
  render();
}
