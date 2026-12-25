/**
 * mill-art.js — Zero-dependency Retina procedural architectural sculpture
 * for Kardus Mill: kraft paper master reels + cascading E/B/C fluted
 * corrugated paperboard slabs on a transparent canvas over pure #FFFFFF.
 */

function isoPt(ox, oy, x, y, z) {
  return [ox + (x - y) * 0.866, oy + (x + y) * 0.46 - z];
}

function fillPoly(ctx, pts, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

function drawCorrugatedSlab(ctx, ox, oy, x0, y0, w, d, h, topCol, sideCol, frontCol, strokeCol, fluteKind, lift = 0) {
  const z0 = lift;
  const z1 = h + lift;
  const p00t = isoPt(ox, oy, x0, y0, z1);
  const p10t = isoPt(ox, oy, x0 + w, y0, z1);
  const p11t = isoPt(ox, oy, x0 + w, y0 + d, z1);
  const p01t = isoPt(ox, oy, x0, y0 + d, z1);
  const p01b = isoPt(ox, oy, x0, y0 + d, z0);
  const p11b = isoPt(ox, oy, x0 + w, y0 + d, z0);
  const p10b = isoPt(ox, oy, x0 + w, y0, z0);

  // Soft cast shadow on plane below
  ctx.save();
  const sOff = 5 + lift * 0.4;
  const s00 = isoPt(ox, oy, x0 + sOff, y0 + sOff, 0);
  const s10 = isoPt(ox, oy, x0 + w + sOff, y0 + sOff, 0);
  const s11 = isoPt(ox, oy, x0 + w + sOff, y0 + d + sOff, 0);
  const s01 = isoPt(ox, oy, x0 + sOff, y0 + d + sOff, 0);
  fillPoly(ctx, [s00, s10, s11, s01], "rgba(62, 46, 28, 0.08)", null);
  ctx.restore();

  // Left-front face (flute cross-section exposed)
  fillPoly(ctx, [p01t, p11t, p11b, p01b], frontCol, strokeCol, 1);

  // Right-side face
  fillPoly(ctx, [p10t, p11t, p11b, p10b], sideCol, strokeCol, 1);

  // Exposed sinusoidal corrugated flute arches inside front cut bevel
  if (fluteKind) {
    const pitch = fluteKind === "C" ? 11 : fluteKind === "B" ? 8 : 5;
    const count = Math.max(4, Math.floor(w / pitch));
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= count * 2; i++) {
      const t = i / (count * 2);
      const wave = i % 2 === 0 ? 0.22 : 0.78;
      const [px, py] = isoPt(ox, oy, x0 + t * w, y0 + d, z0 + h * wave);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = "#5B3D20";
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = fluteKind === "C" ? 1.5 : fluteKind === "B" ? 1.2 : 0.9;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Subtle top & bottom liner edge rules
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    const l1a = isoPt(ox, oy, x0, y0 + d, z0 + h * 0.16);
    const l1b = isoPt(ox, oy, x0 + w, y0 + d, z0 + h * 0.16);
    ctx.moveTo(l1a[0], l1a[1]);
    ctx.lineTo(l1b[0], l1b[1]);
    const l2a = isoPt(ox, oy, x0, y0 + d, z0 + h * 0.84);
    const l2b = isoPt(ox, oy, x0 + w, y0 + d, z0 + h * 0.84);
    ctx.moveTo(l2a[0], l2a[1]);
    ctx.lineTo(l2b[0], l2b[1]);
    ctx.stroke();
    ctx.restore();
  }

  // Top sunlit face
  fillPoly(ctx, [p00t, p10t, p11t, p01t], topCol, strokeCol, 0.9);
}

function drawKraftReel(ctx, cx, cy, rx, ry, bodyH, tone = "warm") {
  // Soft shadow ellipse
  ctx.save();
  ctx.fillStyle = "rgba(62, 46, 28, 0.1)";
  ctx.beginPath();
  ctx.ellipse(cx + 8, cy + bodyH + 6, rx * 1.06, ry * 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cylinder body gradient
  const grad = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
  if (tone === "warm") {
    grad.addColorStop(0, "#D8B68A");
    grad.addColorStop(0.32, "#E4C9A4");
    grad.addColorStop(0.75, "#BC8F5F");
    grad.addColorStop(1, "#9B7042");
  } else {
    grad.addColorStop(0, "#C7A376");
    grad.addColorStop(0.35, "#D9B98E");
    grad.addColorStop(0.78, "#AD8152");
    grad.addColorStop(1, "#8D6238");
  }

  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.lineTo(cx - rx, cy + bodyH);
  ctx.ellipse(cx, cy + bodyH, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(cx + rx, cy);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(91, 61, 32, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Top face of wound paper reel
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#EAD6B8";
  ctx.fill();
  ctx.strokeStyle = "rgba(91, 61, 32, 0.42)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Concentric wound paper wrap rings
  for (let i = 1; i <= 5; i++) {
    const f = 0.36 + i * 0.11;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * f, ry * f, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(122, 82, 42, 0.24)";
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }

  // Hollow cardboard core
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.28, ry * 0.28, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#6E4A29";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, rx * 0.2, ry * 0.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#4B311A";
  ctx.fill();
}

export function renderMillHero(canvas, selectedFlute = "E") {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.round(rect.width));
  const h = Math.max(180, Math.round(rect.height));
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Anchor sculpture in center-right leaving 0..38% clean pure #FFFFFF for typography
  const scale = Math.min(1.12, Math.max(0.68, w / 1280));
  const ox = Math.max(w * 0.56, w - 580 * scale);
  const oy = h * 0.58;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // Two sculptural unbleached kraft master reels behind the board stack
  drawKraftReel(ctx, 18, -110, 48, 17, 134, "dark");
  drawKraftReel(ctx, 108, -76, 56, 20, 118, "warm");

  // 5 staggered isometric corrugated paperboard slabs (live lift on selectedFlute)
  const liftE = selectedFlute === "E" ? 11 : 0;
  const liftB = selectedFlute === "B" ? 11 : 0;
  const liftC = selectedFlute === "C" ? 11 : 0;

  // Base wide E-Flute unbleached kraft sheet
  drawCorrugatedSlab(ctx, 0, 42, -90, 20, 310, 160, 12, "#E3C9A3", "#AE8254", "#C89B6B", "rgba(91,61,32,0.28)", "E", liftE);

  // Layer 2: Muted botanical sage-dyed linerboard
  drawCorrugatedSlab(ctx, 0, 42, -32, 34, 270, 138, 13, "#96A890", "#63755E", "#B69168", "rgba(58,72,54,0.28)", "E", 0);

  // Layer 3: Natural B-Flute kraft sheet
  drawCorrugatedSlab(ctx, 0, 42, 22, 42, 240, 120, 17, "#D9B88C", "#A4784B", "#C09161", "rgba(91,61,32,0.3)", "B", 18 + liftB);

  // Layer 4: Soft steel-slate stock slab
  drawCorrugatedSlab(ctx, 0, 42, 64, 48, 210, 106, 15, "#8EA3B0", "#5B7180", "#AF875C", "rgba(50,66,76,0.28)", "B", 38);

  // Layer 5: Terracotta clay heavy C-Flute structural slab
  drawCorrugatedSlab(ctx, 0, 42, 104, 52, 186, 94, 22, "#CE8262", "#9A553A", "#C49566", "rgba(86,44,28,0.32)", "C", 56 + liftC);

  ctx.restore();
}
