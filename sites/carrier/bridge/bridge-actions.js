import { evaluateDimCliff, loadCarrierTariffs } from "../js/carrier-data.js";

export function registerActions(actions) {
  actions.register({
    name: "get_carrier_tariffs",
    description: "Read public parcel carrier volumetric divisors (cm³/kg), billing step increments, and base rate schedules.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => {
      const loaded = await loadCarrierTariffs();
      return { service: "Kardus Carrier Rate Engine", liveOverride: loaded.live, carriers: loaded.carriers };
    },
  });
  actions.register({
    name: "evaluate_dim_cliff",
    description: "Compute dimensional weight, billable tier, estimated USD rate, and minimum mm trim needed to drop one billing tier.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["l_mm", "w_mm", "h_mm", "weight_kg", "carrier_id"],
      properties: {
        l_mm: { type: "number", minimum: 10, maximum: 2000 },
        w_mm: { type: "number", minimum: 10, maximum: 2000 },
        h_mm: { type: "number", minimum: 10, maximum: 2000 },
        weight_kg: { type: "number", minimum: 0.01, maximum: 100 },
        carrier_id: { type: "string", enum: ["usps", "ups", "dhl", "jne", "pos_id"] },
      },
    },
    execute: async (args) => {
      const loaded = await loadCarrierTariffs();
      return { ...evaluateDimCliff(args, loaded.carriers), liveOverride: loaded.live };
    },
  });
}
