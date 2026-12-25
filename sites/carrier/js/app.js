import { evaluateDimCliff, loadCarrierTariffs, resetCarrierOverrides, saveCarrierOverrides } from "./carrier-data.js";
import { renderCarrierHero } from "./carrier-art.js?v=2";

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
  const sx = (v) => 52 + (v / maxVol) * 638;
  const sy = (cost) => 124 - (cost / maxCost) * 100;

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

  // Soft pale-cobalt highlight bands right before DHL 0.5 kg cliffs
  const cliffVol = dhl.divisorCm3PerKg * dhl.stepKg;
  const bands = [];
  for (let n = 1; n * cliffVol < maxVol; n++) {
    const cx = sx(n * cliffVol);
    bands.push(`<rect x="${(cx - 9).toFixed(1)}" y="24" width="11" height="100" fill="#D9E4F5" fill-opacity="0.65"/>`);
  }

  el.innerHTML = `<svg viewBox="0 0 720 156" class="chart-svg" role="img" aria-label="Volumetric billing cliff staircase chart">
    ${bands.join("")}
    <line x1="52" y1="24" x2="52" y2="124" stroke="#9AA8C2" stroke-width="1"/>
    <line x1="52" y1="124" x2="690" y2="124" stroke="#9AA8C2" stroke-width="1"/>
    <line x1="52" y1="${sy(15)}" x2="690" y2="${sy(15)}" stroke="rgba(11,61,145,0.12)" stroke-dasharray="3 4"/>
    <line x1="52" y1="${sy(25)}" x2="690" y2="${sy(25)}" stroke="rgba(11,61,145,0.12)" stroke-dasharray="3 4"/>
    <path d="${stepPath(dhl)}" fill="none" stroke="#D14933" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="${stepPath(ups)}" fill="none" stroke="#0B3D91" stroke-width="2" stroke-dasharray="6 4" stroke-linejoin="round"/>
    <text x="44" y="128" text-anchor="end" font-family="BDO Grotesk, system-ui, sans-serif" font-size="10.5" fill="#526079">$0</text>
    <text x="44" y="${sy(15) + 4}" text-anchor="end" font-family="BDO Grotesk, system-ui, sans-serif" font-size="10.5" fill="#526079">$15</text>
    <text x="44" y="${sy(25) + 4}" text-anchor="end" font-family="BDO Grotesk, system-ui, sans-serif" font-size="10.5" fill="#526079">$25</text>
    <text x="371" y="146" text-anchor="middle" font-family="BDO Grotesk, system-ui, sans-serif" font-size="11" fill="#526079">Parcel volume (0 → 15,000 cm³) · Coral: DHL (/${dhl.divisorCm3PerKg}) · Cobalt dash: UPS (/${ups.divisorCm3PerKg}) · Shaded: cliff zones</text>
  </svg>`;
}

let lastDhlDivisor = 5000;

async function renderTariffs() {
  const tbody = document.querySelector("#carrier-tbody");
  const status = document.querySelector("#rule-status");
  const liveBadge = document.querySelector("#wb-live-badge");
  if (!tbody) return;
  const loaded = await loadCarrierTariffs();
  const dhlRow = loaded.carriers.find((c) => c.id === "dhl");
  if (dhlRow) lastDhlDivisor = dhlRow.divisorCm3PerKg;
  renderCarrierHero(document.querySelector("#carrier-hero-canvas"), lastDhlDivisor);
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
  if (liveBadge) {
    liveBadge.textContent = loaded.live ? "Live override" : "Standard divisors";
  }
  if (status) {
    status.textContent = loaded.live
      ? `Live override active (${loaded.updatedAt.slice(0, 19)}Z) — Kardus Studio reads these divisors on its next call.`
      : "Default public carrier divisors active. Edit values and click Publish divisors to update across origins.";
  }
}

if (typeof document !== "undefined") {
  const heroCanvas = document.querySelector("#carrier-hero-canvas");
  const drawHero = () => renderCarrierHero(heroCanvas, lastDhlDivisor);
  drawHero();
  window.addEventListener("resize", drawHero);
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
