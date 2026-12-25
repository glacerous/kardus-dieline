import { PRESETS, computeDimWeight, generateFefcoSvg } from "../js/fefco-core.js";

export function registerActions(actions) {
  actions.register({
    name: "inspect_box",
    description: "Read the default Kardus FEFCO box presets and sample DIM-weight evaluation (read-only).",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({
      studio: "Kardus",
      presets: PRESETS.map((p) => ({
        ...p,
        dim: computeDimWeight(p.lMm, p.wMm, p.hMm, p.actualKg, p.carrierId),
      })),
    }),
  });

  actions.register({
    name: "render_dieline_link",
    description: "Build a shareable URL opening a custom FEFCO box dieline in Kardus Studio with sheet nesting yield and DIM-weight analysis.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["l_mm", "w_mm", "h_mm"],
      properties: {
        l_mm: { type: "number", minimum: 40, maximum: 1200 },
        w_mm: { type: "number", minimum: 30, maximum: 1000 },
        h_mm: { type: "number", minimum: 20, maximum: 1000 },
        style: { type: "string", enum: ["0201", "0421", "0427"] },
        flute: { type: "string", enum: ["E", "B", "C"] },
        carrier_id: { type: "string", enum: ["usps", "ups", "dhl", "jne", "pos_id"] },
      },
    },
    execute: (args) => {
      const style = args.style || "0427";
      const flute = args.flute || "E";
      const carrierId = args.carrier_id || "ups";
      const l = Math.round(args.l_mm);
      const w = Math.round(args.w_mm);
      const h = Math.round(args.h_mm);
      const dieline = generateFefcoSvg({ style, lMm: l, wMm: w, hMm: h, flute });
      const dim = computeDimWeight(l, w, h, 0.5, carrierId);
      const url = `https://kardus.azzaky.web.id/?l=${l}&w=${w}&h=${h}&style=${style}&flute=${flute}&carrier=${carrierId}`;
      return { shareUrl: url, sheetWMm: dieline.sheetWMm, sheetHMm: dieline.sheetHMm, nesting: dieline.nesting, dim };
    },
  });
}
