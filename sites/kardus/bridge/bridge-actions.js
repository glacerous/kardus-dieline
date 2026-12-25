import { PRESETS, computeDimWeight } from "../js/fefco-core.js";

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
}
