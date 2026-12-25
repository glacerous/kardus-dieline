import { MILL_FLUTES, quoteCorrugatedBox } from "../js/mill-data.js";

export function registerActions(actions) {
  actions.register({
    name: "get_mill_catalog",
    description: "Read Kardus Mill corrugated board grades, flute thickness, kerf allowance, MOQ, and sheet rates per square meter.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({ mill: "Kardus Mill", flutes: MILL_FLUTES }),
  });
  actions.register({
    name: "quote_corrugated_box",
    description: "Calculate an independent corrugated board quote (unit USD, total USD, lead days, kerf) for box dimensions in mm, flute (E/B/C), and quantity.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["l_mm", "w_mm", "h_mm", "flute", "quantity"],
      properties: {
        l_mm: { type: "number", minimum: 40, maximum: 1200 },
        w_mm: { type: "number", minimum: 30, maximum: 1000 },
        h_mm: { type: "number", minimum: 20, maximum: 1000 },
        flute: { type: "string", enum: ["E", "B", "C"] },
        quantity: { type: "integer", minimum: 1, maximum: 100000 },
      },
    },
    execute: (args) => quoteCorrugatedBox(args),
  });
}
