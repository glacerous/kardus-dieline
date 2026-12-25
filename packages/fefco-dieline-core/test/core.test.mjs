import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  PRESETS,
  computeDimWeight,
  generateDxf,
  generateFefcoSvg,
  generateIsometricBoxSvg,
  optimizeBoxForCliff,
  outerDimsFromInner,
} from "../index.js";

describe("fefco-dieline-core", () => {
  it("computes outer dims from flute thickness and kerf", () => {
    const out = outerDimsFromInner(100, 80, 60, "B");
    assert.deepEqual(out, { lMm: 108, wMm: 88, hMm: 68 });
  });

  it("all 3 presets are DIM-driven and drop a carrier billing tier when optimized", () => {
    for (const p of PRESETS) {
      const opt = optimizeBoxForCliff(p);
      assert.equal(opt.before.dimDriven, true, `${p.id} should be DIM-driven`);
      assert.equal(opt.cliffDropped, true, `${p.id} should drop a tier`);
      assert.ok(opt.savedUsdPerParcel > 0, `${p.id} should save money`);
      assert.ok(opt.trimMm > 0 && opt.trimMm <= 20, `${p.id} trim should be realistic (${opt.trimMm} mm)`);
    }
  });

  it("generates valid closed SVG for FEFCO 0201, 0421, and 0427", () => {
    for (const style of ["0201", "0421", "0427"]) {
      const res = generateFefcoSvg({ style, lMm: 220, wMm: 160, hMm: 90, flute: "B" });
      assert.equal(res.valid, true);
      assert.ok(res.svg.includes(`data-fefco="${style}"`));
      assert.ok(res.svg.includes("#B83A24"));
      assert.ok(res.svg.includes("#1F568B"));
      assert.ok(res.svg.includes(" Z"));
    }
  });

  it("exports valid R12 DXF with CUT and CREASE layers", () => {
    const dxf = generateDxf({ style: "0421", lMm: 364, wMm: 178, hMm: 80, flute: "B" });
    assert.ok(dxf.startsWith("0\nSECTION\n2\nENTITIES"));
    assert.ok(dxf.includes("\n8\nCUT\n"));
    assert.ok(dxf.includes("\n8\nCREASE\n"));
    assert.ok(dxf.endsWith("0\nEOF"));
  });

  it("renders 2.5D isometric kraft carton SVG at arbitrary fold ratio", () => {
    const closed = generateIsometricBoxSvg({ lMm: 168, wMm: 140, hMm: 100, flute: "E", foldRatio: 1 });
    assert.ok(closed.includes('data-iso="true"'));
    assert.ok(closed.includes('data-fold="1.00"'));
    const open = generateIsometricBoxSvg({ lMm: 168, wMm: 140, hMm: 100, flute: "E", foldRatio: 0.25 });
    assert.ok(open.includes('data-fold="0.25"'));
  });
});
