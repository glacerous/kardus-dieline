/**
 * box3d.js — Zero-dependency interactive drag-to-orbit CSS 3D folding kraft carton
 * resting on the OLFA cutting mat with ISO 780 stenciling and physical tier stamp.
 */

const ISO_STENCIL_SVG = (dimsText, style) => `
<svg viewBox="0 0 120 44" class="box3d-stencil" aria-hidden="true">
  <text x="4" y="13" font-family="Chivo Mono, monospace" font-size="9" font-weight="700" fill="#2A1D12" letter-spacing="0.06em">KARDUS · ${style}</text>
  <text x="4" y="24" font-family="Chivo Mono, monospace" font-size="7.5" fill="#2A1D12" opacity="0.82">${dimsText}</text>
  <!-- ISO 780: This Way Up -->
  <g transform="translate(80,6)" fill="#2A1D12" opacity="0.82">
    <path d="M3,12 V4 L0,7 M3,4 L6,7" stroke="#2A1D12" stroke-width="1.4" fill="none"/>
    <path d="M11,12 V4 L8,7 M11,4 L14,7" stroke="#2A1D12" stroke-width="1.4" fill="none"/>
    <rect x="-1" y="14" width="16" height="1.6"/>
  </g>
  <!-- ISO 780: Fragile Glass -->
  <g transform="translate(102,6)" stroke="#2A1D12" stroke-width="1.2" fill="none" opacity="0.82">
    <path d="M2,1 H9 L8,7 C7.7,9 6.6,10 5.5,10 C4.4,10 3.3,9 3,7 Z"/>
    <line x1="5.5" y1="10" x2="5.5" y2="14.5"/>
    <line x1="3" y1="14.5" x2="8" y2="14.5"/>
  </g>
  <!-- Barcode block -->
  <g transform="translate(4,30)" fill="#2A1D12" opacity="0.72">
    <rect x="0" y="0" width="2" height="10"/><rect x="4" y="0" width="1" height="10"/>
    <rect x="7" y="0" width="3" height="10"/><rect x="12" y="0" width="1.5" height="10"/>
    <rect x="16" y="0" width="2.5" height="10"/><rect x="20" y="0" width="1" height="10"/>
    <rect x="23" y="0" width="2" height="10"/><rect x="27" y="0" width="3" height="10"/>
    <rect x="32" y="0" width="1" height="10"/><rect x="35" y="0" width="2" height="10"/>
    <rect x="39" y="0" width="1.5" height="10"/><rect x="43" y="0" width="2.5" height="10"/>
    <rect x="48" y="0" width="1" height="10"/><rect x="51" y="0" width="2" height="10"/>
  </g>
</svg>`;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function mountInteractiveBox3d(container) {
  if (!container) return { update() {} };

  container.innerHTML = `
    <div class="box3d-viewport" role="img" aria-label="Interactive 3D folding kraft cardboard box">
      <div class="box3d-stamp" data-stamp="ok">AT FLOOR TIER</div>
      <div class="box3d-stage">
        <div class="box3d-world">
          <div class="box3d-shadow"></div>
          <div class="box3d-base">
            <div class="box3d-face box3d-front"><div class="box3d-stencil-slot"></div></div>
            <div class="box3d-face box3d-back">
              <div class="box3d-face box3d-lid">
                <div class="box3d-face box3d-tuck"></div>
              </div>
            </div>
            <div class="box3d-face box3d-left">
              <div class="box3d-face box3d-flap-l"></div>
            </div>
            <div class="box3d-face box3d-right">
              <div class="box3d-face box3d-flap-r"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="box3d-caption"></div>
    </div>
  `;

  const viewport = container.querySelector(".box3d-viewport");
  const world = container.querySelector(".box3d-world");
  const shadow = container.querySelector(".box3d-shadow");
  const base = container.querySelector(".box3d-base");
  const front = container.querySelector(".box3d-front");
  const back = container.querySelector(".box3d-back");
  const left = container.querySelector(".box3d-left");
  const right = container.querySelector(".box3d-right");
  const lid = container.querySelector(".box3d-lid");
  const tuck = container.querySelector(".box3d-tuck");
  const flapL = container.querySelector(".box3d-flap-l");
  const flapR = container.querySelector(".box3d-flap-r");
  const stencilSlot = container.querySelector(".box3d-stencil-slot");
  const stamp = container.querySelector(".box3d-stamp");
  const caption = container.querySelector(".box3d-caption");

  let rx = -24;
  let ry = -34;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const applyOrbit = () => {
    world.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  };
  applyOrbit();

  viewport.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    viewport.setPointerCapture(e.pointerId);
    viewport.classList.add("dragging");
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    ry += (e.clientX - lastX) * 0.55;
    rx = clamp(rx - (e.clientY - lastY) * 0.45, -75, -8);
    lastX = e.clientX;
    lastY = e.clientY;
    applyOrbit();
  });
  const endDrag = () => {
    dragging = false;
    viewport.classList.remove("dragging");
  };
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  function update({ lMm = 168, wMm = 140, hMm = 100, flute = "E", style = "0427", foldRatio = 0.92, dimDriven = false, shaved = false }) {
    const maxD = Math.max(lMm, wMm, hMm, 40);
    const scale = 132 / maxD;
    const L = Math.max(38, Math.round(lMm * scale));
    const W = Math.max(34, Math.round(wMm * scale));
    const H = Math.max(26, Math.round(hMm * scale));
    const r = clamp(Number(foldRatio), 0, 1);

    // Wall & flap fold angles (base lies in XZ plane at y = 0)
    const wallT = clamp(r / 0.55, 0, 1);
    const wallDeg = wallT * 90;
    const flapT = clamp((r - 0.42) / 0.45, 0, 1);
    const flapDeg = flapT * 88;
    const lidT = clamp((r - 0.48) / 0.52, 0, 1);
    const lidDeg = -10 + lidT * 100;
    const tuckDeg = lidT * 88;
    const dustLen = Math.round(Math.min(W * 0.44, H * 0.58));
    const tuckLen = Math.round(Math.min(20, H * 0.34));

    const yOffset = Math.round(H * 0.32);
    base.style.width = `${L}px`;
    base.style.height = `${W}px`;
    base.style.transform = `translate3d(${-L / 2}px, ${yOffset}px, ${-W / 2}px) rotateX(90deg)`;

    shadow.style.width = `${L + 18}px`;
    shadow.style.height = `${W + 18}px`;
    shadow.style.transform = `translate3d(${-(L + 18) / 2}px, ${yOffset + 2}px, ${-(W + 18) / 2}px) rotateX(90deg)`;

    // Front wall hinged at bottom edge of base (y = W) -> folds UP (+Z in base local)
    front.style.width = `${L}px`;
    front.style.height = `${H}px`;
    front.style.top = `${W}px`;
    front.style.left = `0px`;
    front.style.transformOrigin = `50% 0%`;
    front.style.transform = `rotateX(${wallDeg.toFixed(1)}deg)`;

    // Back wall hinged at top edge of base (y = 0) -> folds UP (+Z in base local)
    back.style.width = `${L}px`;
    back.style.height = `${H}px`;
    back.style.top = `${-H}px`;
    back.style.left = `0px`;
    back.style.transformOrigin = `50% 100%`;
    back.style.transform = `rotateX(${-wallDeg.toFixed(1)}deg)`;

    // Left wall hinged at x = 0 -> folds UP (+Z in base local)
    left.style.width = `${H}px`;
    left.style.height = `${W}px`;
    left.style.left = `${-H}px`;
    left.style.top = `0px`;
    left.style.transformOrigin = `100% 50%`;
    left.style.transform = `rotateY(${wallDeg.toFixed(1)}deg)`;

    // Right wall hinged at x = L -> folds UP (+Z in base local)
    right.style.width = `${H}px`;
    right.style.height = `${W}px`;
    right.style.left = `${L}px`;
    right.style.top = `0px`;
    right.style.transformOrigin = `0% 50%`;
    right.style.transform = `rotateY(${-wallDeg.toFixed(1)}deg)`;

    // Dust flaps hinged at outer top edges of left/right walls -> fold inward
    flapL.style.width = `${dustLen}px`;
    flapL.style.height = `${W}px`;
    flapL.style.left = `${-dustLen}px`;
    flapL.style.top = `0px`;
    flapL.style.transformOrigin = `100% 50%`;
    flapL.style.transform = `rotateY(${flapDeg.toFixed(1)}deg)`;

    flapR.style.width = `${dustLen}px`;
    flapR.style.height = `${W}px`;
    flapR.style.left = `${H}px`;
    flapR.style.top = `0px`;
    flapR.style.transformOrigin = `0% 50%`;
    flapR.style.transform = `rotateY(${-flapDeg.toFixed(1)}deg)`;

    // Hinged lid on top of back wall + tuck lip on front edge of lid
    lid.style.width = `${L}px`;
    lid.style.height = `${W}px`;
    lid.style.top = `${-W}px`;
    lid.style.left = `0px`;
    lid.style.transformOrigin = `50% 100%`;
    lid.style.transform = `rotateX(${-lidDeg.toFixed(1)}deg)`;

    tuck.style.width = `${L}px`;
    tuck.style.height = `${tuckLen}px`;
    tuck.style.top = `${-tuckLen}px`;
    tuck.style.left = `0px`;
    tuck.style.transformOrigin = `50% 100%`;
    tuck.style.transform = `rotateX(${-tuckDeg.toFixed(1)}deg)`;

    const dimsText = `${Math.round(lMm)}×${Math.round(wMm)}×${Math.round(hMm)} mm`;
    stencilSlot.innerHTML = ISO_STENCIL_SVG(dimsText, style);

    if (shaved) {
      stamp.dataset.stamp = "saved";
      stamp.textContent = "TIER DROPPED";
    } else if (dimDriven) {
      stamp.dataset.stamp = "cliff";
      stamp.textContent = "OVER DIM CLIFF";
    } else {
      stamp.dataset.stamp = "ok";
      stamp.textContent = "AT FLOOR TIER";
    }

    caption.textContent = `${dimsText} · ${flute}-flute · Drag to orbit`;
  }

  return { update };
}
