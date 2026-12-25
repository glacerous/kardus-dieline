import { CARRIER_TARIFFS, evaluateDimCliff } from "./carrier-data.js";

export class App {
  static page = {
    getTariffs() {
      return {
        service: "Kardus Carrier Rate Engine",
        origin: typeof location !== "undefined" ? location.origin : "https://carrier.azzaky.web.id",
        carriers: CARRIER_TARIFFS,
      };
    },
    evaluate(args) {
      return evaluateDimCliff(args);
    },
  };
}

function renderTariffs() {
  const tbody = document.querySelector("#carrier-tbody");
  if (!tbody) return;
  tbody.innerHTML = CARRIER_TARIFFS.map(
    (c) => `<tr><td>${c.name}</td><td>${c.divisorCm3PerKg}</td><td>${c.stepKg.toFixed(2)} kg</td><td>$${c.baseUsd.toFixed(2)}</td><td>+$${c.perStepUsd.toFixed(2)}</td></tr>`
  ).join("");
}

if (typeof document !== "undefined") {
  renderTariffs();
}
