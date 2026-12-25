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
  const sy = (cost) => 126 - (cost / maxCost) * 100;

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

  // Highlight subtle yellow bands right before DHL 0.5 kg volume cliffs
  const cliffVol = dhl.divisorCm3PerKg * dhl.stepKg;
  const bands = [];
  for (let n = 1; n * cliffVol < maxVol; n++) {
    const cx = sx(n * cliffVol);
    bands.push(`<rect x="${(cx - 10).toFixed(1)}" y="24" width="12" height="102" fill="#FFF4B8"/>`);
  }

  el.innerHTML = `<svg viewBox="0 0 720 156" class="chart-svg" role="img" aria-label="Volumetric billing cliff staircase chart">
    ${bands.join("")}
    <line x1="56" y1="24" x2="56" y2="126" stroke="#0A0A0A" stroke-width="2"/>
    <line x1="56" y1="126" x2="686" y2="126" stroke="#0A0A0A" stroke-width="2"/>
    <line x1="56" y1="${sy(15)}" x2="686" y2="${sy(15)}" stroke="#0A0A0A" stroke-opacity="0.25" stroke-dasharray="3 3"/>
    <line x1="56" y1="${sy(25)}" x2="686" y2="${sy(25)}" stroke="#0A0A0A" stroke-opacity="0.25" stroke-dasharray="3 3"/>
    <path d="${stepPath(dhl)}" fill="none" stroke="#E12D1E" stroke-width="2.6"/>
    <path d="${stepPath(ups)}" fill="none" stroke="#0A0A0A" stroke-width="2.2" stroke-dasharray="7 4"/>
    <text x="50" y="129" text-anchor="end" font-family="Chivo Mono, monospace" font-size="9.5" font-weight="700" fill="#0A0A0A">$0</text>
    <text x="50" y="${sy(15) + 3}" text-anchor="end" font-family="Chivo Mono, monospace" font-size="9.5" font-weight="700" fill="#0A0A0A">$15</text>
    <text x="50" y="${sy(25) + 3}" text-anchor="end" font-family="Chivo Mono, monospace" font-size="9.5" font-weight="700" fill="#0A0A0A">$25</text>
    <text x="370" y="146" text-anchor="middle" font-family="Chivo Mono, monospace" font-size="9.5" font-weight="700" fill="#0A0A0A">VOLUME 0 → 15,000 cm³ · RED: DHL (/${dhl.divisorCm3PerKg}) · BLACK DASH: UPS (/${ups.divisorCm3PerKg}) · YELLOW: CLIFF ZONES</text>
  </svg>`;
}

async function renderTariffs() {
  const tbody = document.querySelector("#carrier-tbody");
  const status = document.querySelector("#rule-status");
  const liveBadge = document.querySelector("#wb-live-badge");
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
  if (liveBadge) {
    liveBadge.textContent = loaded.live ? "LIVE OVERRIDE ACTIVE" : "STANDARD DIVISORS";
  }
  if (status) {
    status.textContent = loaded.live
      ? `LIVE OVERRIDE (${loaded.updatedAt.slice(0, 19)}Z) — Kardus Studio reads these divisors on its next call.`
      : "Default public carrier divisors active. Edit and click PUBLISH DIVISORS to push live across origins.";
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
