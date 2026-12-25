/**
 * carrier-art.js — Zero-dependency Retina procedural risograph stippled
 * parcel-freight horizon for Kardus Freight: 4x4 Bayer ordered halftone
 * transition (#0B3D91 -> #F5EFE4), ascending volumetric parcel boxes, and
 * dotted air-freight trajectory arcs.
 */

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function isoBox(ox, oy, x, y, z) {
  return [ox + (x - y) * 0.866, oy + (x + y) * 0.45 - z];
}

function drawStippledFace(ctx, pts, step, density, color) {
  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.clip();

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }

  ctx.fillStyle = color;
  let row = 0;
  for (let y = minY; y <= maxY; y += step) {
    let col = 0;
    for (let x = minX; x <= maxX; x += step) {
      const thresh = (BAYER4[row % 4][col % 4] + 0.5) / 16;
      if (density > thresh) {
        ctx.fillRect(x, y, step * 0.62, step * 0.62);
      }
      col++;
    }
    row++;
  }
  ctx.restore();
}

function drawParcelBox(ctx, cx, cy, w, d, h) {
  const b00 = isoBox(cx, cy, -w / 2, -d / 2, 0);
  const b10 = isoBox(cx, cy, w / 2, -d / 2, 0);
  const b11 = isoBox(cx, cy, w / 2, d / 2, 0);
  const b01 = isoBox(cx, cy, -w / 2, d / 2, 0);
  const t00 = isoBox(cx, cy, -w / 2, -d / 2, h);
  const t10 = isoBox(cx, cy, w / 2, -d / 2, h);
  const t11 = isoBox(cx, cy, w / 2, d / 2, h);
  const t01 = isoBox(cx, cy, -w / 2, d / 2, h);

  // Soft stippled ground shadow
  const sh = [
    [b01[0] + 6, b01[1] + 2],
    [b11[0] + 14, b11[1] + 5],
    [b10[0] + 18, b10[1] + 4],
    [b00[0] + 10, b00[1] + 1],
  ];
  drawStippledFace(ctx, sh, 3.2, 0.34, "rgba(11, 61, 145, 0.35)");

  // Base clean fill for crisp museum-print edges
  const fillFace = (pts, fill) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "#0B3D91";
    ctx.lineWidth = 1.25;
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  // Left sunlit wall
  fillFace([t01, t11, b11, b01], "#FAF5EB");
  drawStippledFace(ctx, [t01, t11, b11, b01], 3.2, 0.14, "#0B3D91");

  // Right shaded wall with denser Bayer stippling
  fillFace([t10, t11, b11, b10], "#EFE5D2");
  drawStippledFace(ctx, [t10, t11, b11, b10], 3.0, 0.48, "#0B3D91");

  // Top face
  fillFace([t00, t10, t11, t01], "#FFFDF8");

  // Center packing-tape seam across top
  const mA = isoBox(cx, cy, 0, -d / 2, h);
  const mB = isoBox(cx, cy, 0, d / 2, h);
  ctx.beginPath();
  ctx.moveTo(mA[0], mA[1]);
  ctx.lineTo(mB[0], mB[1]);
  ctx.strokeStyle = "rgba(11, 61, 145, 0.38)";
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Return top center anchor for air-freight trajectory arcs
  return isoBox(cx, cy, 0, 0, h);
}

export function renderCarrierHero(canvas, dhlDivisor = 5000) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.round(rect.width));
  const h = Math.max(180, Math.round(rect.height));
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Fill pure warm sand base (exact match to page body #F5EFE4 -> zero seam)
  ctx.fillStyle = "#F5EFE4";
  ctx.fillRect(0, 0, w, h);

  // Ordered 4x4 Bayer halftone sky transitioning #0B3D91 -> #F5EFE4
  const cell = 3;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  ctx.fillStyle = "#0B3D91";
  for (let r = 0; r < rows; r++) {
    const ny = r / rows;
    if (ny > 0.96) continue;
    for (let c = 0; c < cols; c++) {
      const nx = c / cols;
      // Smooth diagonal bias: keep left headline + subtitle solidly deep royal cobalt (#0B3D91)
      const leftProtect = Math.max(0, 1 - nx / 0.62);
      const startY = 0.36 + leftProtect * 0.58;
      const span = 0.50 - leftProtect * 0.28;
      const density = 1 - Math.max(0, Math.min(1, (ny - startY) / span));
      if (density >= 0.99) {
        ctx.fillRect(c * cell, r * cell, cell, cell);
      } else {
        const thresh = (BAYER4[r % 4][c % 4] + 0.5) / 16;
        if (density > thresh) {
          ctx.fillRect(c * cell, r * cell, cell - 0.35, cell - 0.35);
        }
      }
    }
  }

  // Stippled perspective volumetric grid lines receding across the sand floor
  ctx.save();
  ctx.strokeStyle = "rgba(11, 61, 145, 0.16)";
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 6]);
  for (let i = 0; i < 6; i++) {
    const y = h * 0.68 + i * (h * 0.062);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();

  // 5 ascending isometric shipping parcel boxes (spacing gently reacts to dhlDivisor)
  const divFactor = Math.max(0.85, Math.min(1.18, 5000 / (Number(dhlDivisor) || 5000)));
  const scale = Math.min(1.08, Math.max(0.65, w / 1280));
  const specs = [
    { x: 0.48, y: 0.87, w: 22, d: 20, h: 16 },
    { x: 0.57, y: 0.85, w: 30, d: 26, h: 24 },
    { x: 0.67, y: 0.84, w: 38, d: 34, h: 34 },
    { x: 0.78, y: 0.83, w: 48, d: 42, h: 46 },
    { x: 0.90, y: 0.82, w: 58, d: 50, h: 58 },
  ];

  const anchors = specs.map((s) =>
    drawParcelBox(ctx, w * s.x, h * s.y, s.w * scale * divFactor, s.d * scale, s.h * scale)
  );

  // Graceful dotted parabolic air-freight trajectory arcs between tiers
  ctx.save();
  ctx.strokeStyle = "rgba(255, 253, 248, 0.88)";
  ctx.lineWidth = 1.4;
  ctx.setLineDash([3, 5]);
  for (let i = 0; i < anchors.length - 1; i++) {
    const [x1, y1] = anchors[i];
    const [x2, y2] = anchors[i + 1];
    const cx = (x1 + x2) / 2;
    const cy = Math.min(y1, y2) - (26 + i * 11) * scale;
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 4);
    ctx.quadraticCurveTo(cx, cy, x2, y2 - 4);
    ctx.stroke();

    // Small beacon dot at each parcel tier top
    ctx.setLineDash([]);
    ctx.fillStyle = "#D14933";
    ctx.beginPath();
    ctx.arc(x1, y1 - 4, 2.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.setLineDash([3, 5]);
  }
  const last = anchors[anchors.length - 1];
  ctx.setLineDash([]);
  ctx.fillStyle = "#D14933";
  ctx.beginPath();
  ctx.arc(last[0], last[1] - 4, 3.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
