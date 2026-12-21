import * as THREE from "three";

const cachedSets = {};

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function finalizeTexture(canvas, { srgb = false, repeatX = 1, repeatY = 1 } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Weathered Scottish ashlar masonry color + height bump textures.
 */
export function getStoneTextures(repeatX = 3, repeatY = 2) {
  const key = `stone-${repeatX}-${repeatY}`;
  if (cachedSets[key]) return cachedSets[key];

  const size = 256;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  cCtx.fillStyle = "#5c5347";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#353535";
  bCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rowH = size / rows;
  const colW = size / cols;

  let seed = 17;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 ? colW * 0.5 : 0;
    for (let c = -1; c <= cols; c += 1) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const tone = 82 + Math.floor(rand() * 26);
      const warm = Math.floor(rand() * 10);
      cCtx.fillStyle = `rgb(${tone + warm}, ${tone - 3}, ${tone - 13})`;
      cCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

      const heightVal = 155 + Math.floor(rand() * 80);
      bCtx.fillStyle = `rgb(${heightVal}, ${heightVal}, ${heightVal})`;
      bCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

      for (let g = 0; g < 18; g += 1) {
        const gx = bx + 3 + rand() * (colW - 6);
        const gy = by + 3 + rand() * (rowH - 6);
        cCtx.fillStyle = rand() > 0.5 ? "rgba(28, 23, 18, 0.14)" : "rgba(235, 224, 200, 0.08)";
        cCtx.fillRect(gx, gy, 3, 2);
      }
    }
  }

  cachedSets[key] = {
    map: finalizeTexture(colorCanvas, { srgb: true, repeatX, repeatY }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false, repeatX, repeatY }),
  };
  return cachedSets[key];
}

/**
 * Overlapping Highland slate roof shingles.
 */
export function getSlateRoofTextures(repeatX = 4, repeatY = 2) {
  const key = `slate-${repeatX}-${repeatY}`;
  if (cachedSets[key]) return cachedSets[key];

  const size = 256;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  cCtx.fillStyle = "#222731";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#505050";
  bCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 8;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r += 1) {
    const off = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c += 1) {
      const x = c * colW + off;
      const y = r * rowH;
      const shade = 34 + ((r * 7 + c * 11) % 16);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 13})`;
      cCtx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);

      const hVal = 140 + ((r * 13 + c * 5) % 80);
      bCtx.fillStyle = `rgb(${hVal}, ${hVal}, ${hVal})`;
      bCtx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);
    }
  }

  cachedSets[key] = {
    map: finalizeTexture(colorCanvas, { srgb: true, repeatX, repeatY }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false, repeatX, repeatY }),
  };
  return cachedSets[key];
}

/**
 * Brushed antique brass with celestial tick graduations.
 */
export function getBrassTextures(repeatX = 4, repeatY = 1) {
  const key = `brass-${repeatX}-${repeatY}`;
  if (cachedSets[key]) return cachedSets[key];

  const w = 256;
  const h = 128;
  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  const grad = cCtx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "#c89a28");
  grad.addColorStop(0.5, "#e7c667");
  grad.addColorStop(1, "#c89a28");
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = "#c8c8c8";
  bCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < w; i += 8) {
    const tall = i % 32 === 0;
    const len = tall ? 28 : 14;
    cCtx.fillStyle = "rgba(58, 42, 10, 0.45)";
    cCtx.fillRect(i, 6, 2, len);
    cCtx.fillRect(i, h - len - 6, 2, len);

    bCtx.fillStyle = "#555555";
    bCtx.fillRect(i, 6, 2, len);
    bCtx.fillRect(i, h - len - 6, 2, len);
  }

  cCtx.strokeStyle = "rgba(255, 248, 220, 0.18)";
  for (let y = 0; y < h; y += 3) {
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(w, y);
    cCtx.stroke();
  }

  cachedSets[key] = {
    map: finalizeTexture(colorCanvas, { srgb: true, repeatX, repeatY }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false, repeatX, repeatY }),
  };
  return cachedSets[key];
}

/**
 * Rich elder/holly carved wood grain texture + bump map.
 */
export function getWoodTextures() {
  const key = "elder-wood";
  if (cachedSets[key]) return cachedSets[key];

  const size = 256;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  cCtx.fillStyle = "#4b3320";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#999999";
  bCtx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 4) {
    const shade = Math.sin(x * 0.25) * 14 + Math.cos(x * 0.6) * 8;
    const r = Math.max(25, Math.min(120, Math.floor(72 + shade)));
    const g = Math.max(15, Math.min(90, Math.floor(47 + shade * 0.65)));
    const b = Math.max(10, Math.min(60, Math.floor(28 + shade * 0.4)));
    cCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    cCtx.fillRect(x, 0, 3, size);

    const hVal = Math.floor(135 + shade * 2.2);
    bCtx.fillStyle = `rgb(${hVal}, ${hVal}, ${hVal})`;
    bCtx.fillRect(x, 0, 3, size);
  }

  cachedSets[key] = {
    map: finalizeTexture(colorCanvas, { srgb: true, repeatX: 1, repeatY: 2 }),
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false, repeatX: 1, repeatY: 2 }),
  };
  return cachedSets[key];
}

/**
 * Subtle twill wool weave bump map for Hogwarts cloaks & scarves.
 */
export function getFabricBumpTexture(repeatX = 4, repeatY = 4) {
  const key = `fabric-${repeatX}-${repeatY}`;
  if (cachedSets[key]) return cachedSets[key];

  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#909090";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#d0d0d0";
  ctx.lineWidth = 2;
  for (let i = -size; i < size * 2; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  ctx.strokeStyle = "#626262";
  ctx.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i + 3, 0);
    ctx.lineTo(i - size + 3, size);
    ctx.stroke();
  }

  cachedSets[key] = finalizeTexture(canvas, { srgb: false, repeatX, repeatY });
  return cachedSets[key];
}

/**
 * Painted 512x512 Harry Potter portrait UV texture & bump map designed for
 * LatheGeometry(..., -Math.PI, Math.PI * 2) where u=0.5 is dead-center front (+Z).
 */
export function getHarryFaceTextures() {
  if (cachedSets["harry-face"]) return cachedSets["harry-face"];

  const w = 512;
  const h = 512;
  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const ctx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  // Warm natural skin gradient balanced against ACES Filmic lighting so facial tones never wash out
  const skinGrad = ctx.createLinearGradient(0, 0, 0, h);
  skinGrad.addColorStop(0, "#ca8e6e");
  skinGrad.addColorStop(0.45, "#dda584");
  skinGrad.addColorStop(0.78, "#d59b79");
  skinGrad.addColorStop(1, "#ba8364");
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, w, h);

  // Subtle side-jaw, temple & neck shadow for sculptural facial depth
  const sideShadow = ctx.createLinearGradient(0, 0, w, 0);
  sideShadow.addColorStop(0, "rgba(102, 58, 38, 0.34)");
  sideShadow.addColorStop(0.32, "rgba(102, 58, 38, 0.14)");
  sideShadow.addColorStop(0.5, "rgba(255, 224, 200, 0.08)");
  sideShadow.addColorStop(0.68, "rgba(102, 58, 38, 0.14)");
  sideShadow.addColorStop(1, "rgba(102, 58, 38, 0.34)");
  ctx.fillStyle = sideShadow;
  ctx.fillRect(0, 0, w, h);

  // Cheekbone & wind-flushed warmth (at u = 0.5 +- 0.065, v ~ 0.40 => canvas y ~ 0.60*h)
  for (const cx of [w * 0.435, w * 0.565]) {
    const cg = ctx.createRadialGradient(cx, h * 0.595, 2, cx, h * 0.595, 24);
    cg.addColorStop(0, "rgba(204, 102, 88, 0.34)");
    cg.addColorStop(1, "rgba(204, 102, 88, 0)");
    ctx.fillStyle = cg;
    ctx.fillRect(cx - 28, h * 0.54, 56, 56);
  }

  for (const ex of [w * 0.452, w * 0.548]) {
    const og = ctx.createRadialGradient(ex, h * 0.50, 2, ex, h * 0.50, 18);
    og.addColorStop(0, "rgba(128, 86, 68, 0.32)");
    og.addColorStop(1, "rgba(128, 86, 68, 0)");
    ctx.fillStyle = og;
    ctx.fillRect(ex - 20, h * 0.45, 40, 40);

    ctx.strokeStyle = "rgba(92, 58, 42, 0.58)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ex, h * 0.505, 11, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.fillStyle = "#f7f3ee";
    ctx.beginPath();
    ctx.ellipse(ex, h * 0.505, 10, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#166534";
    ctx.beginPath();
    ctx.arc(ex, h * 0.505, 5.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b1912";
    ctx.beginPath();
    ctx.arc(ex, h * 0.505, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex + 1.8, h * 0.499, 1.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1d1714";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ex, h * 0.509, 10.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  ctx.strokeStyle = "#261d17";
  ctx.lineWidth = 3.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.425, h * 0.464);
  ctx.quadraticCurveTo(w * 0.455, h * 0.452, w * 0.478, h * 0.462);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w * 0.522, h * 0.462);
  ctx.quadraticCurveTo(w * 0.545, h * 0.452, w * 0.575, h * 0.464);
  ctx.stroke();

  const drawBolt = (targetCtx, color, width) => {
    targetCtx.strokeStyle = color;
    targetCtx.lineWidth = width;
    targetCtx.lineJoin = "miter";
    targetCtx.lineCap = "round";
    targetCtx.beginPath();
    targetCtx.moveTo(w * 0.532, h * 0.352);
    targetCtx.lineTo(w * 0.519, h * 0.385);
    targetCtx.lineTo(w * 0.533, h * 0.388);
    targetCtx.lineTo(w * 0.517, h * 0.425);
    targetCtx.stroke();
  };
  drawBolt(ctx, "#a34636", 2.4);
  drawBolt(bCtx, "#383838", 3.0);

  ctx.fillStyle = "rgba(145, 92, 70, 0.35)";
  ctx.beginPath();
  ctx.ellipse(w * 0.491, h * 0.615, 2.5, 1.5, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.509, h * 0.615, 2.5, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#b56c5b";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(w * 0.474, h * 0.692);
  ctx.quadraticCurveTo(w * 0.5, h * 0.706, w * 0.526, h * 0.692);
  ctx.stroke();

  ctx.fillStyle = "rgba(182, 108, 92, 0.38)";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.701, 10, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const crownGrad = ctx.createLinearGradient(0, 0, 0, h * 0.25);
  crownGrad.addColorStop(0, "#1c1714");
  crownGrad.addColorStop(0.6, "rgba(28, 23, 20, 0.4)");
  crownGrad.addColorStop(1, "rgba(28, 23, 20, 0)");
  ctx.fillStyle = crownGrad;
  ctx.fillRect(0, 0, w, h * 0.26);

  const map = finalizeTexture(colorCanvas, { srgb: true, repeatX: 1, repeatY: 1 });
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  const bumpMap = finalizeTexture(bumpCanvas, { srgb: false, repeatX: 1, repeatY: 1 });
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  cachedSets["harry-face"] = { map, bumpMap };
  return cachedSets["harry-face"];
}

/**
 * Woven wool Gryffindor crimson & gold striped scarf texture.
 */
export function getGryffindorScarfTextures(repeatX = 5, repeatY = 1) {
  const key = `scarf-${repeatX}-${repeatY}`;
  if (cachedSets[key]) return cachedSets[key];

  const w = 256;
  const h = 128;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#6e090c";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#d3a625";
  ctx.fillRect(88, 0, 22, h);
  ctx.fillRect(126, 0, 22, h);

  for (let y = 0; y < h; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.09)";
    ctx.fillRect(0, y, w, 2);
  }

  cachedSets[key] = {
    map: finalizeTexture(canvas, { srgb: true, repeatX, repeatY }),
    bumpMap: getFabricBumpTexture(repeatX * 2, repeatY * 2),
  };
  return cachedSets[key];
}
