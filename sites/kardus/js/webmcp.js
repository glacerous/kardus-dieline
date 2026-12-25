/**
 * Progressive WebMCP registration for browsers implementing navigator.modelContext.
 */
export function registerWebMcpTools(page) {
  const mc = typeof navigator !== "undefined" ? navigator.modelContext : null;
  if (!mc || typeof mc.registerTool !== "function") return false;
  try {
    mc.registerTool({
      name: "kardus_inspect_box",
      description: "Read current FEFCO box dimensions, flute, carrier, DIM weight, and nesting yield.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => page.getState(),
    });
    mc.registerTool({
      name: "kardus_optimize_pareto",
      description: "Compute optimal single-axis mm trim and flute downgrade to drop a carrier billing tier.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => page.computeOptimization(),
    });
    mc.registerTool({
      name: "kardus_apply_box_spec",
      description: "Update the live Kardus 2D/2.5D box dimensions, FEFCO style, flute, or carrier.",
      inputSchema: {
        type: "object",
        properties: {
          l_mm: { type: "number" },
          w_mm: { type: "number" },
          h_mm: { type: "number" },
          style: { type: "string", enum: ["0201", "0421", "0427"] },
          flute: { type: "string", enum: ["E", "B", "C"] },
          carrier_id: { type: "string", enum: ["usps", "ups", "dhl", "jne", "pos_id"] },
        },
      },
      execute: async (args) => page.applyBoxSpec(args),
    });
    return true;
  } catch {
    return false;
  }
}
