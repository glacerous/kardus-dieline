# fefco-dieline-core

Zero-dependency ESM library for parametric corrugated box CAD (`FEFCO 0201`, `0421`, `0427`), 2.5D folding isometric preview, mill-sheet nesting yield, and multi-objective Pareto dimensional-weight (DIM-cliff) optimization. Runs identically in Node.js and the browser.

## Install / Import

No build step or runtime dependencies. Copy `packages/fefco-dieline-core/index.js` into any web app or import directly from this repo:

```js
import {
  computeDimWeight,
  optimizeBoxPareto,
  generateFefcoSvg,
  generateDxf,
  generateIsometricBoxSvg,
  runBenchmark25,
} from "./packages/fefco-dieline-core/index.js";

const opt = optimizeBoxPareto({
  style: "0427",
  lMm: 168,
  wMm: 140,
  hMm: 100,
  flute: "E",
  actualKg: 0.42,
  carrierId: "ups",
  quantity: 500,
});

console.log(opt.trimAxis, opt.trimMm, opt.before.estCostUsd, "->", opt.after.estCostUsd);
// hMm 4 9.55 -> 7.4

const { svg, sheetWMm, sheetHMm, nesting } = generateFefcoSvg({
  style: "0427",
  ...opt.optimizedDims,
  flute: opt.suggestedFlute,
  ghostDims: { lMm: 168, wMm: 140, hMm: 100 },
  theme: "studio",
});

const dxf = generateDxf({ style: "0427", ...opt.optimizedDims, flute: "E" });
```

## Exports

| Export | Type | Description |
| --- | --- | --- |
| `FLUTES` | Object | `E` (1.5 mm), `B` (3.0 mm), `C` (4.0 mm) thickness, kerf, ECT, max kg, and rate per m² |
| `CARRIERS` | Object | Reference divisors and tier increments for `usps`, `ups`, `dhl`, `jne`, `pos_id` |
| `PRESETS` | Array | 3 real SKU presets (`ceramic-mug`, `cold-brew-12`, `mech-keyboard`) |
| `BENCHMARK_SKUS_25` | Array | 25 e-commerce SKUs across 5 carriers and 3 FEFCO styles |
| `outerDimsFromInner(l, w, h, flute)` | Function | Adds 2× flute thickness + kerf clearance |
| `computeSheetNesting(sheetW, sheetH)` | Function | 0°/90° grid nesting yield on a `2400×1200 mm` stock sheet |
| `computeDimWeight(l, w, h, kg, carrier)` | Function | Computes volume, DIM kg, billable step, cost, and min single-axis trim |
| `optimizeBoxPareto(spec)` | Function | Evaluates single-axis trims across valid flutes minimizing landed cost |
| `generateFefcoSvg(spec)` | Function | Closed 2D SVG dieline with dimension arrows, creases, ghost overlay, and nesting yield |
| `generateDxf(spec)` | Function | ASCII R12 DXF with separate `CUT` and `CREASE` layers |
| `generateIsometricBoxSvg(spec)` | Function | 2.5D isometric folding carton with status bezel and platen scale |
| `runBenchmark25()` | Function | Runs all 25 SKUs with wall-clock median solver timing |

## Test & Benchmark

```bash
npm test   # node --test packages/fefco-dieline-core/test/*.test.mjs (9/9 pass)
npm run bench
```

## License

MIT — see root [`LICENSE`](../../LICENSE).
