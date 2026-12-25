import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeDimWeight, generateFefcoSvg, outerDimsFromInner } from "../index.js";

describe("fefco-dieline-core", () => {
  it("computes outer dims from flute thickness and kerf", () => {
    const out = outerDimsFromInner(100, 80, 60, "B");
    assert.deepEqual(out, { lMm: 108, wMm: 88, hMm: 68 });
  });

  it("detects DHL DIM cliff trim to drop a tier", () => {
    const res = computeDimWeight(356, 172, 62, 1.15, "dhl");
    assert.equal(res.dimDriven, false);
    const dimHeavy = computeDimWeight(356, 220, 100, 1.1, "dhl");
    assert.equal(dimHeavy.dimDriven, true);
    assert.ok(dimHeavy.trimToDropMm > 0);
  });

  it("generates valid closed SVG for FEFCO 0201 and 0427", () => {
    const rsc = generateFefcoSvg({ style: "0201", lMm: 274, wMm: 204, hMm: 162, flute: "C" });
    assert.equal(rsc.valid, true);
    assert.ok(rsc.svg.includes('data-fefco="0201"'));
    assert.ok(rsc.svg.includes("Z"));

    const mailer = generateFefcoSvg({ style: "0427", lMm: 132, wMm: 112, hMm: 108, flute: "E" });
    assert.equal(mailer.valid, true);
    assert.ok(mailer.svg.includes('data-fefco="0427"'));
    assert.ok(mailer.svg.includes("#B83A24"));
    assert.ok(mailer.svg.includes("#1F568B"));
  });
});
