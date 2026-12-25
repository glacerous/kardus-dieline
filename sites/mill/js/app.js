import { MILL_FLUTES, quoteCorrugatedBox } from "./mill-data.js";

export class App {
  static page = {
    getCatalog() {
      return {
        mill: "Kardus Mill",
        origin: typeof location !== "undefined" ? location.origin : "https://mill.azzaky.web.id",
        flutes: MILL_FLUTES,
      };
    },
    quote(args) {
      return quoteCorrugatedBox(args);
    },
  };
}

function renderCatalog() {
  const tbody = document.querySelector("#mill-tbody");
  if (!tbody) return;
  tbody.innerHTML = MILL_FLUTES.map(
    (f) => `<tr><td>${f.label}</td><td>${f.ect}</td><td>${f.kerfMm} mm</td><td>$${f.sheetRateUsdPerM2.toFixed(2)}/m²</td><td>${f.minOrderQty}</td></tr>`
  ).join("");
}

if (typeof document !== "undefined") {
  renderCatalog();
}
