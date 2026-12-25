import { App } from "./js/app.js";

export class AssistantMount {
  static GREETING = "I inspect the live FEFCO dieline, consult Kardus Mill and Carrier Rates across origins, trim DIM-weight cliffs, and update the CAD canvas.";

  static DIALOGS = {
    commit_production_spec: {
      title: "Commit production box spec?",
      sentence: "Kardus will lock this box specification for production export on this page.",
      confirm: "Commit spec",
      decline: "Keep editing",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      status.textContent = "Paid by Kardus (no key needed). Or add your own key / Connect with Otari in settings.";
      const first = document.querySelector("#ns-msgs .ns-msg.bot");
      if (first) first.textContent = AssistantMount.GREETING;
      return booted.engine;
    } catch (error) {
      status.textContent = "Assistant unavailable. Manual CAD controls still work offline.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    if (items.length === 1 && items[0].origin === pageOrigin && items[0].action === "commit_production_spec") {
      const check = App.page.checkCommit(items[0].arguments || {});
      if (!check.ok) throw new Error(check.reason);
      const snap = App.page.getState();
      const args = items[0].arguments || {};
      const lines = [
        AssistantMount.DIALOGS.commit_production_spec.title,
        "",
        `Destination: ${pageOrigin} (production spec log)`,
        `SKU: ${args.sku}`,
        `Dimensions: ${snap.lMm}×${snap.wMm}×${snap.hMm} mm (${snap.flute}-flute, FEFCO ${snap.style})`,
        `Carrier: ${snap.dim.carrierName} — $${snap.dim.estCostUsd.toFixed(2)} (${snap.dim.billableKg.toFixed(2)} kg billable)`,
        `Version: ${args.expectedVersion}`,
      ];
      return window.confirm(lines.join("\n"));
    }
    return AssistantMount.defaultReview ? AssistantMount.defaultReview(items) : false;
  }
}

AssistantMount.start();
