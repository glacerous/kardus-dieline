import { App } from "./js/app.js";

export function registerActions(actions) {
  actions.register({
    name: "get_mill_catalog",
    description: "Read Kardus Mill corrugated board grades, flute thickness, kerf allowance, MOQ, and sheet rates per square meter.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => App.page.getCatalog(),
  });
  actions.register({
    name: "quote_corrugated_box",
    description: "Calculate an independent corrugated board quote (unit USD, total USD, lead days, kerf) for box dimensions in mm, flute (E/B/C), and quantity.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["l_mm", "w_mm", "h_mm", "flute", "quantity"],
      properties: {
        l_mm: { type: "number", minimum: 40, maximum: 1200, description: "Length in mm" },
        w_mm: { type: "number", minimum: 30, maximum: 1000, description: "Width in mm" },
        h_mm: { type: "number", minimum: 20, maximum: 1000, description: "Height in mm" },
        flute: { type: "string", enum: ["E", "B", "C"], description: "Flute grade" },
        quantity: { type: "integer", minimum: 1, maximum: 100000, description: "Order quantity" },
      },
    },
    execute: (args) => App.page.quote(args),
  });
}
