import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  PRESETS,
  computeSheetNesting,
  generateDxf,
  generateFefcoSvg,
  generateIsometricBoxSvg,
  optimizeBoxPareto,
  outerDimsFromInner,
  runBenchmark25,
} from "../index.js";

describe("fefco-dieline-core", () => {
  it("computes outer dims from flute thickness and kerf", () => {
    const out = outerDimsFromInner(100, 80, 60, "B");
    assert.deepEqual(out, { lMm: 108, wMm: 88, hMm: 68 });
  });

  it("computes 2400x1200 mm sheet nesting yield", () => {
    const nest = computeSheetNesting(368, 412);
    assert.ok(nest.perSheet > 0);
    assert.ok(nest.yieldPct > 0 && nest.yieldPct <= 100);
    assert.equal(Math.round((nest.yieldPct + nest.wastePct) * 100) / 100, 100);
  });

  it("all 3 presets are DIM-driven and drop a carrier billing tier under Pareto solver", () => {
    for (const p of PRESETS) {
      const opt = optimizeBoxPareto(p);
      assert.equal(opt.before.dimDriven, true, `${p.id} should be DIM-driven`);
      assert.equal(opt.cliffDropped, true, `${p.id} should drop a tier`);
      assert.ok(opt.savedUsdPerParcel > 0, `${p.id} should save money`);
      assert.ok(opt.paretoCandidates.length >= 1);
    }
  });

  it("generates blueprint 2D SVG with dimension arrows, title block, and ghost trim diff", () => {
    for (const style of ["0201", "0421", "0427"]) {
      const res = generateFefcoSvg({
        style,
        lMm: 220,
        wMm: 160,
        hMm: 90,
        flute: "B",
        ghostDims: { lMm: 226, wMm: 160, hMm: 90 },
      });
      assert.equal(res.valid, true);
      assert.ok(res.svg.includes(`data-fefco="${style}"`));
      assert.ok(res.svg.includes("blank width"));
      assert.ok(res.svg.toUpperCase().includes("TRIMMED"));
      assert.ok(res.svg.toUpperCase().includes("/SHT"));
    }
  });

  it("exports valid R12 DXF with CUT and CREASE layers", () => {
    const dxf = generateDxf({ style: "0421", lMm: 364, wMm: 178, hMm: 80, flute: "B" });
    assert.ok(dxf.startsWith("0\nSECTION\n2\nENTITIES"));
    assert.ok(dxf.includes("\n8\nCUT\n"));
    assert.ok(dxf.includes("\n8\nCREASE\n"));
    assert.ok(dxf.endsWith("0\nEOF"));
  });

  it("renders 2.5D isometric carton with volumetric tier wireframe", () => {
    const cliff = generateIsometricBoxSvg({ lMm: 168, wMm: 140, hMm: 100, flute: "E", foldRatio: 0.9, dimDriven: true, shaved: false });
    assert.ok(cliff.includes("OVER DIM CLIFF"));
    const ok = generateIsometricBoxSvg({ lMm: 162, wMm: 140, hMm: 100, flute: "E", foldRatio: 0.9, dimDriven: false, shaved: true });
    assert.ok(ok.includes("UNDER TIER CLIFF"));
  });

  it("supports cutting-mat SVG theme while keeping default print-ready", () => {
    const mat = generateFefcoSvg({ style: "0427", lMm: 168, wMm: 140, hMm: 100, flute: "E", theme: "mat" });
    assert.ok(mat.svg.includes('data-theme="mat"'));
    assert.ok(mat.svg.includes('stroke="#FFFFFF"'));
    assert.ok(mat.svg.includes('stroke="#FFD400"'));
    const paper = generateFefcoSvg({ style: "0427", lMm: 168, wMm: 140, hMm: 100, flute: "E" });
    assert.ok(!paper.svg.includes('data-theme="mat"'));
    assert.ok(paper.svg.includes('stroke="#C63D1F"'));
  });

  it("supports studio architectural SVG theme with charcoal cut and cobalt crease", () => {
    const studio = generateFefcoSvg({ style: "0427", lMm: 168, wMm: 140, hMm: 100, flute: "E", theme: "studio" });
    assert.ok(studio.svg.includes('data-theme="studio"'));
    assert.ok(studio.svg.includes('stroke="#1C241E"'));
    assert.ok(studio.svg.includes('stroke="#2B5EA7"'));
    assert.ok(studio.svg.includes("Plus Jakarta Sans"));
  });

  it("runs 25-SKU benchmark with 100% valid geometry and sub-20ms median latency", () => {
    const bench = runBenchmark25();
    assert.equal(bench.summary.totalSkus, 25);
    assert.equal(bench.summary.dielineValidPct, 100);
    assert.ok(bench.summary.cliffDrops >= 15, `expected >=15 cliff drops, got ${bench.summary.cliffDrops}`);
    assert.ok(bench.summary.medianSolverMs < 20, `expected <20ms median, got ${bench.summary.medianSolverMs}`);
  });
});
