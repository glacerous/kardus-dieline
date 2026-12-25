import { App } from "./js/app.js";

export function registerActions(actions) {
  actions.register({
    name: "inspect_box",
    description: "Read the current FEFCO box dimensions, flute, carrier, sheet size, DIM weight, billable tier, and spec version on the drafting canvas. Call before answering or committing.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => App.page.getState(),
  });

  actions.register({
    name: "apply_box_spec",
    description: "Update the live 2D FEFCO dieline dimensions (l_mm, w_mm, h_mm), style (0201/0427), flute (E/B/C), or carrier (usps/ups/dhl/jne/pos_id). Returns updated state and new version.",
    effect: "write",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        l_mm: { type: "number", minimum: 40, maximum: 1200, description: "Length in mm" },
        w_mm: { type: "number", minimum: 30, maximum: 1000, description: "Width in mm" },
        h_mm: { type: "number", minimum: 20, maximum: 1000, description: "Height in mm" },
        style: { type: "string", enum: ["0201", "0427"], description: "FEFCO style code" },
        flute: { type: "string", enum: ["E", "B", "C"], description: "Corrugated flute grade" },
        carrier_id: { type: "string", enum: ["usps", "ups", "dhl", "jne", "pos_id"], description: "Parcel carrier" },
      },
    },
    execute: (args) => App.page.applyBoxSpec(args),
  });

  actions.register({
    name: "commit_production_spec",
    description: "Commit the current box specification as a production record. Call website_inspect_box first in the same turn to obtain expectedVersion. Browser asks the visitor to confirm with SKU and dimensions.",
    effect: "irreversible",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["sku", "expectedVersion"],
      properties: {
        sku: { type: "string", minLength: 1, maxLength: 64, description: "SKU identifier to lock" },
        expectedVersion: { type: "integer", minimum: 0, description: "Current version from website_inspect_box" },
      },
    },
    execute: (args) => App.page.commitProductionSpec(args),
  });
}
