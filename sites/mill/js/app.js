import { loadMillFlutes, quoteCorrugatedBox, resetMillOverrides, saveMillOverrides } from "./mill-data.js";

export class App {
  static page = {
    async getCatalog() {
      const loaded = await loadMillFlutes();
      return {
        mill: "Kardus Mill",
        origin: typeof location !== "undefined" ? location.origin : "https://mill.azzaky.web.id",
        liveOverride: loaded.live,
        updatedAt: loaded.updatedAt,
        flutes: loaded.flutes,
      };
    },
    async quote(args) {
      const loaded = await loadMillFlutes();
      return { ...quoteCorrugatedBox(args, loaded.flutes), liveOverride: loaded.live };
    },
  };
}

let selectedFlute = "E";

function fluteProfileSvg(id) {
  const amp = id === "C" ? 13 : id === "B" ? 9 : 4.5;
  const step = id === "C" ? 14 : id === "B" ? 11 : 7;
  const cy = 24;
  const topY = cy - amp - 3;
  const botY = cy + amp + 1.5;
  let d = `M 4 ${cy + amp}`;
  for (let x = 4; x < 172; x += step) {
    d += ` Q ${x + step / 2} ${cy - amp - (id === "E" ? 1 : 3)} ${x + step} ${cy + amp}`;
  }
  return `<svg viewBox="0 0 180 48" class="swatch-svg" aria-hidden="true">
    <rect x="4" y="${topY - 3}" width="172" height="3.5" fill="#D4A877" stroke="#5A391B" stroke-width="0.9"/>
    <path d="${d}" fill="none" stroke="#7A4F28" stroke-width="${id === "C" ? 2.1 : id === "B" ? 1.8 : 1.4}" stroke-linejoin="round"/>
    <rect x="4" y="${botY}" width="172" height="3.5" fill="#B88A5B" stroke="#5A391B" stroke-width="0.9"/>
  </svg>`;
}

function renderSwatches(flutes) {
  const el = document.querySelector("#flute-swatches");
  if (!el) return;
  el.innerHTML = flutes.map((f) => {
    const q = quoteCorrugatedBox({ l_mm: 168, w_mm: 140, h_mm: 100, flute: f.id, quantity: 500 }, flutes);
    const active = f.id === selectedFlute ? " selected" : "";
    return `<button type="button" class="swatch-card${active}" data-swatch="${f.id}">
      <div class="swatch-top">
        <span class="swatch-grade">${f.id}-FLUTE</span>
        <span class="swatch-caliper">${f.thicknessMm.toFixed(1)} mm</span>
      </div>
      ${fluteProfileSvg(f.id)}
      <div class="swatch-meta">${f.ect} · kerf ${f.kerfMm} mm · MOQ ${f.minOrderQty}</div>
      <div class="swatch-quote">500× mug: $${q.unitUsd.toFixed(3)}/ea · $${q.totalUsd.toFixed(0)}</div>
    </button>`;
  }).join("");

  el.querySelectorAll("[data-swatch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedFlute = btn.dataset.swatch;
      el.querySelectorAll(".swatch-card").forEach((c) => c.classList.toggle("selected", c.dataset.swatch === selectedFlute));
      document.querySelectorAll("#mill-tbody tr").forEach((tr) => tr.classList.toggle("selected", tr.dataset.rowFlute === selectedFlute));
    });
  });
}

async function renderCatalog() {
  const tbody = document.querySelector("#mill-tbody");
  const status = document.querySelector("#rule-status");
  const stamp = document.querySelector("#mill-stamp");
  if (!tbody) return;
  const loaded = await loadMillFlutes();
  renderSwatches(loaded.flutes);

  tbody.innerHTML = loaded.flutes.map(
    (f) => `<tr data-row-flute="${f.id}" class="${f.id === selectedFlute ? "selected" : ""}">
      <td><strong>${f.label}</strong></td>
      <td>${f.ect}</td>
      <td>${f.kerfMm} mm</td>
      <td><input type="number" step="0.05" min="0.5" max="10" data-rate="${f.id}" value="${f.sheetRateUsdPerM2.toFixed(2)}"/></td>
      <td><input type="number" step="10" min="50" max="5000" data-moq="${f.id}" value="${f.minOrderQty}"/></td>
    </tr>`
  ).join("");

  if (stamp) {
    stamp.textContent = loaded.live ? "LIVE OVERRIDE" : "STANDARD MILL RATES";
    stamp.classList.toggle("live", loaded.live);
  }
  if (status) {
    status.textContent = loaded.live
      ? `Live override active (${loaded.updatedAt.slice(0, 19)}Z) — Kardus Studio pulls these rates on its next call.`
      : "Standard public mill rates active. Edit values and click Publish to push live across origins.";
  }
}

if (typeof document !== "undefined") {
  renderCatalog();
  document.querySelector("#btn-save-mill")?.addEventListener("click", async () => {
    const status = document.querySelector("#rule-status");
    const overrides = {};
    for (const id of ["E", "B", "C"]) {
      const rate = Number(document.querySelector(`[data-rate="${id}"]`)?.value);
      const moq = Number(document.querySelector(`[data-moq="${id}"]`)?.value);
      overrides[id] = { sheetRateUsdPerM2: rate, minOrderQty: moq };
    }
    try {
      await saveMillOverrides(overrides);
      await renderCatalog();
    } catch (err) {
      if (status) status.textContent = `Save failed: ${err.message}`;
    }
  });
  document.querySelector("#btn-reset-mill")?.addEventListener("click", async () => {
    await resetMillOverrides();
    await renderCatalog();
  });
}
