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

function renderQuotePreview(flutes) {
  const el = document.querySelector("#mill-quote-preview");
  if (!el) return;
  el.innerHTML = ["E", "B", "C"].map((id) => {
    const q = quoteCorrugatedBox({ l_mm: 168, w_mm: 140, h_mm: 100, flute: id, quantity: 500 }, flutes);
    return `<div class="qcell"><div class="k">${id}-Flute · 500× Mug Mailer</div><div class="v">$${q.unitUsd.toFixed(3)}/ea · $${q.totalUsd.toFixed(0)}</div></div>`;
  }).join("");
}

async function renderCatalog() {
  const tbody = document.querySelector("#mill-tbody");
  const status = document.querySelector("#rule-status");
  if (!tbody) return;
  const loaded = await loadMillFlutes();
  tbody.innerHTML = loaded.flutes.map(
    (f) => `<tr>
      <td><strong>${f.label}</strong></td>
      <td>${f.ect}</td>
      <td>${f.kerfMm} mm</td>
      <td><input type="number" step="0.05" min="0.5" max="10" data-rate="${f.id}" value="${f.sheetRateUsdPerM2.toFixed(2)}"/></td>
      <td><input type="number" step="10" min="50" max="5000" data-moq="${f.id}" value="${f.minOrderQty}"/></td>
    </tr>`
  ).join("");
  renderQuotePreview(loaded.flutes);
  if (status) {
    status.textContent = loaded.live
      ? `LIVE OVERRIDE ACTIVE (${loaded.updatedAt.slice(0, 19)}Z) — Kardus Studio reads this across origins on its next call.`
      : "Default public mill rates active. Edit & click Publish to push live rules across origins.";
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
