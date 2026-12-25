import { evaluateDimCliff, loadCarrierTariffs, resetCarrierOverrides, saveCarrierOverrides } from "./carrier-data.js";

export class App {
  static page = {
    async getTariffs() {
      const loaded = await loadCarrierTariffs();
      return {
        service: "Kardus Carrier Rate Engine",
        origin: typeof location !== "undefined" ? location.origin : "https://carrier.azzaky.web.id",
        liveOverride: loaded.live,
        updatedAt: loaded.updatedAt,
        carriers: loaded.carriers,
      };
    },
    async evaluate(args) {
      const loaded = await loadCarrierTariffs();
      return { ...evaluateDimCliff(args, loaded.carriers), liveOverride: loaded.live };
    },
  };
}

function renderCliffChart(carriers) {
  const el = document.querySelector("#cliff-chart-mount");
  if (!el) return;
  const dhl = carriers.find((c) => c.id === "dhl") || carriers[2];
  const ups = carriers.find((c) => c.id === "ups") || carriers[1];
  const maxVol = 15000;
  const maxCost = 36;
  const sx = (v) => 56 + (v / maxVol) * 630;
  const sy = (cost) => 128 - (cost / maxCost) * 102;

  const stepPath = (c) => {
    const pts = [];
    for (let v = 0; v <= maxVol; v += 250) {
      const dimKg = v / c.divisorCm3PerKg;
      const steps = Math.max(1, Math.ceil(dimKg / c.stepKg));
      const cost = Math.min(maxCost, c.baseUsd + Math.max(0, steps - 1) * c.perStepUsd);
      pts.push(`${sx(v).toFixed(1)},${sy(cost).toFixed(1)}`);
    }
    return `M ${pts.join(" L ")}`;
  };

  el.innerHTML = `<svg viewBox="0 0 720 158" class="chart-svg" role="img" aria-label="Volumetric billing cliff staircase chart">
    <line x1="56" y1="26" x2="56" y2="128" stroke="#131B24" stroke-width="1.2"/>
    <line x1="56" y1="128" x2="686" y2="128" stroke="#131B24" stroke-width="1.2"/>
    <line x1="56" y1="${sy(15)}" x2="686" y2="${sy(15)}" stroke="#C3CED9" stroke-dasharray="3 3"/>
    <line x1="56" y1="${sy(25)}" x2="686" y2="${sy(25)}" stroke="#C3CED9" stroke-dasharray="3 3"/>
    <path d="${stepPath(dhl)}" fill="none" stroke="#B83A24" stroke-width="2.2"/>
    <path d="${stepPath(ups)}" fill="none" stroke="#16324F" stroke-width="2" stroke-dasharray="6 3"/>
    <text x="50" y="131" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#4B5B6B">$0</text>
    <text x="50" y="${sy(15) + 3}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#4B5B6B">$15</text>
    <text x="50" y="${sy(25) + 3}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#4B5B6B">$25</text>
    <text x="370" y="147" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#4B5B6B">PARCEL VOLUME (0 → 15,000 cm³) · RED: DHL (/${dhl.divisorCm3PerKg}) · NAVY: UPS (/${ups.divisorCm3PerKg})</text>
    <text x="686" y="18" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="#16324F">ORIGIN: carrier.azzaky.web.id · BRIDGE: *</text>
  </svg>`;
}

async function renderTariffs() {
  const tbody = document.querySelector("#carrier-tbody");
  const status = document.querySelector("#rule-status");
  if (!tbody) return;
  const loaded = await loadCarrierTariffs();
  tbody.innerHTML = loaded.carriers.map(
    (c) => `<tr>
      <td><strong>${c.name}</strong></td>
      <td><input type="number" step="100" min="2000" max="10000" data-div="${c.id}" value="${c.divisorCm3PerKg}"/></td>
      <td>${c.stepKg.toFixed(2)} kg</td>
      <td>$${c.baseUsd.toFixed(2)}</td>
      <td>+$${c.perStepUsd.toFixed(2)}</td>
    </tr>`
  ).join("");
  renderCliffChart(loaded.carriers);
  if (status) {
    status.textContent = loaded.live
      ? `LIVE OVERRIDE ACTIVE (${loaded.updatedAt.slice(0, 19)}Z) — Kardus Studio reads this across origins on its next call.`
      : "Default public carrier divisors active. Edit & click Publish to push live rules across origins.";
  }
}

if (typeof document !== "undefined") {
  renderTariffs();
  document.querySelector("#btn-save-carrier")?.addEventListener("click", async () => {
    const status = document.querySelector("#rule-status");
    const overrides = {};
    for (const id of ["usps", "ups", "dhl", "jne", "pos_id"]) {
      const div = Number(document.querySelector(`[data-div="${id}"]`)?.value);
      overrides[id] = { divisorCm3PerKg: div };
    }
    try {
      await saveCarrierOverrides(overrides);
      await renderTariffs();
    } catch (err) {
      if (status) status.textContent = `Save failed: ${err.message}`;
    }
  });
  document.querySelector("#btn-reset-carrier")?.addEventListener("click", async () => {
    await resetCarrierOverrides();
    await renderTariffs();
  });
}
