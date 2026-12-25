import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runBenchmark25 } from "../packages/fefco-dieline-core/index.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(ROOT, "benchmarks");
await mkdir(outDir, { recursive: true });

const result = runBenchmark25();
const clean = {
  generatedAt: new Date().toISOString(),
  summary: result.summary,
  rows: result.rows.map(({ raw, ...rest }) => rest),
};
await writeFile(path.join(outDir, "dim-cliff-25.json"), JSON.stringify(clean, null, 2));

console.log("=== 25-SKU DIM-Cliff Benchmark ===");
console.log(JSON.stringify(result.summary, null, 2));
