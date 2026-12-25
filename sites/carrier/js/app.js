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

async function renderTariffs() {
  const tbody = document.querySelector("#carrier-tbody");
  const status = document.querySelector("#rule-status");
  if (!tbody) return;
  const loaded = await loadCarrierTariffs();
  tbody.innerHTML = loaded.carriers.map(
    (c) => `<tr>
      <td>${c.name}</td>
      <td><input type="number" step="100" min="2000" max="10000" data-div="${c.id}" value="${c.divisorCm3PerKg}" style="width:82px;font-family:inherit"/></td>
      <td>${c.stepKg.toFixed(2)} kg</td>
      <td>$${c.baseUsd.toFixed(2)}</td>
      <td>+$${c.perStepUsd.toFixed(2)}</td>
    </tr>`
  ).join("");
  if (status) {
    status.textContent = loaded.live
      ? `Live override active (updated ${loaded.updatedAt}). Kardus reads this across origins on its next call.`
      : "Showing default public carrier divisors. Edit and click Publish to test cross-origin rule updates.";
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
