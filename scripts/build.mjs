import { cp, mkdir, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RUNTIME_SRC = path.join(ROOT, "vendor/wwaw/runtime");
const BUILD_NET = path.join(ROOT, "vendor/wwaw/scripts/build_network.mjs");
const CORE_SRC = path.join(ROOT, "packages/fefco-dieline-core/index.js");

const SITES = [
  { dir: "sites/kardus", hocon: "kardus_studio.hocon" },
  { dir: "sites/mill", hocon: "kardus_mill.hocon" },
  { dir: "sites/carrier", hocon: "kardus_carrier.hocon" },
];

for (const site of SITES) {
  const siteDir = path.join(ROOT, site.dir);
  const runtimeDest = path.join(siteDir, "runtime");
  await rm(runtimeDest, { recursive: true, force: true });
  await cp(RUNTIME_SRC, runtimeDest, { recursive: true });
  if (site.dir === "sites/kardus") {
    await cp(CORE_SRC, path.join(siteDir, "js/fefco-core.js"));
  }
  const { stdout, stderr } = await execFileAsync(process.execPath, [
    BUILD_NET,
    path.join(siteDir, site.hocon),
    "--manifest",
    path.join(siteDir, "agent-manifest.json"),
    "--runtime",
    runtimeDest,
  ]);
  if (site.dir === "sites/kardus") {
    const wk = path.join(siteDir, ".well-known");
    await mkdir(wk, { recursive: true });
    await cp(path.join(siteDir, "static-well-known/agent-card.json"), path.join(wk, "agent-card.json"));
  }
  console.log(`\n=== ${site.dir} ===\n${stdout.trim()}`);
  if (stderr.trim()) console.error(stderr.trim());
}
