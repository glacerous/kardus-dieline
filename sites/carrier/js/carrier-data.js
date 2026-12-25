const RULES_URL = "https://router.azzaky.web.id/peers/carrier/rules";

export const DEFAULT_CARRIER_TARIFFS = [
  { id: "usps", name: "USPS Ground Advantage", divisorCm3PerKg: 6000, stepKg: 0.453592, baseUsd: 4.75, perStepUsd: 1.65 },
  { id: "ups", name: "UPS Ground", divisorCm3PerKg: 5000, stepKg: 0.453592, baseUsd: 7.4, perStepUsd: 2.15 },
  { id: "dhl", name: "DHL Express", divisorCm3PerKg: 5000, stepKg: 0.5, baseUsd: 14.5, perStepUsd: 4.2 },
  { id: "jne", name: "JNE Reguler", divisorCm3PerKg: 6000, stepKg: 1.0, baseUsd: 0.95, perStepUsd: 0.72 },
  { id: "pos_id", name: "Pos Indonesia", divisorCm3PerKg: 6000, stepKg: 1.0, baseUsd: 0.85, perStepUsd: 0.65 },
];

export const CARRIER_TARIFFS = DEFAULT_CARRIER_TARIFFS;

function mergeOverrides(overrides) {
  if (!overrides) return DEFAULT_CARRIER_TARIFFS.map((c) => ({ ...c }));
  return DEFAULT_CARRIER_TARIFFS.map((c) => {
    const o = overrides[c.id];
    if (!o) return { ...c };
    return {
      ...c,
      divisorCm3PerKg: Number.isFinite(Number(o.divisorCm3PerKg)) ? Number(o.divisorCm3PerKg) : c.divisorCm3PerKg,
    };
  });
}

export async function loadCarrierTariffs() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2000);
    const res = await fetch(RULES_URL, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return { carriers: DEFAULT_CARRIER_TARIFFS.map((c) => ({ ...c })), updatedAt: null, live: false };
    const data = await res.json();
    return { carriers: mergeOverrides(data.overrides), updatedAt: data.updatedAt || null, live: Boolean(data.overrides) };
  } catch {
    return { carriers: DEFAULT_CARRIER_TARIFFS.map((c) => ({ ...c })), updatedAt: null, live: false };
  }
}

export async function saveCarrierOverrides(overrides) {
  const res = await fetch(RULES_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ overrides }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function resetCarrierOverrides() {
  const res = await fetch(RULES_URL, { method: "DELETE" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function evaluateDimCliff({ l_mm, w_mm, h_mm, weight_kg = 0.5, carrier_id = "dhl" }, tariffs = DEFAULT_CARRIER_TARIFFS) {
  const carrier = tariffs.find((c) => c.id === carrier_id) || tariffs[2];
  const L = Math.max(10, Number(l_mm) || 168);
  const W = Math.max(10, Number(w_mm) || 140);
  const H = Math.max(10, Number(h_mm) || 100);
  const actualKg = Math.max(0.01, Number(weight_kg) || 0.5);

  const volumeCm3 = (L * W * H) / 1000;
  const dimKg = volumeCm3 / carrier.divisorCm3PerKg;
  const steps = Math.max(1, Math.ceil(Math.max(actualKg, dimKg) / carrier.stepKg));
  const billableKg = Math.round(steps * carrier.stepKg * 100) / 100;
  const estCostUsd = Math.round((carrier.baseUsd + Math.max(0, steps - 1) * carrier.perStepUsd) * 100) / 100;

  let trimAxis = "l_mm";
  let trimToDropMm = 0;
  const prevStepKg = (steps - 1) * carrier.stepKg;
  if (steps > 1 && dimKg > actualKg && prevStepKg >= actualKg) {
    const targetVolCm3 = prevStepKg * carrier.divisorCm3PerKg;
    const opts = [
      { axis: "l_mm", trim: Math.ceil(L - (targetVolCm3 * 1000) / (W * H)) },
      { axis: "w_mm", trim: Math.ceil(W - (targetVolCm3 * 1000) / (L * H)) },
      { axis: "h_mm", trim: Math.ceil(H - (targetVolCm3 * 1000) / (L * W)) },
    ].filter((x) => x.trim > 0);
    opts.sort((a, b) => a.trim - b.trim);
    if (opts.length > 0) {
      trimAxis = opts[0].axis;
      trimToDropMm = opts[0].trim;
    }
  }

  return {
    ok: true,
    carrier: carrier.name,
    carrierId: carrier.id,
    divisorCm3PerKg: carrier.divisorCm3PerKg,
    volumeCm3: Math.round(volumeCm3 * 100) / 100,
    dimKg: Math.round(dimKg * 100) / 100,
    actualKg: Math.round(actualKg * 100) / 100,
    dimDriven: dimKg > actualKg,
    billableKg,
    estCostUsd,
    nextLowerCliffKg: steps > 1 ? Math.round(prevStepKg * 100) / 100 : billableKg,
    trimAxis,
    trimToDropMm,
  };
}
