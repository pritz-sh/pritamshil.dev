const MAGMA = [
  [0, [20, 8, 50]],
  [0.25, [90, 22, 130]],
  [0.5, [190, 50, 120]],
  [0.75, [252, 130, 80]],
  [1, [252, 240, 170]],
];
function magma(v) {
  for (let i = 1; i < MAGMA.length; i++) {
    const [p1, c1] = MAGMA[i];
    if (v <= p1) {
      const [p0, c0] = MAGMA[i - 1];
      const k = (v - p0) / (p1 - p0);
      return c0.map((c, j) => Math.round(c + (c1[j] - c) * k));
    }
  }
  return MAGMA[MAGMA.length - 1][1];
}
const LUT = Array.from({ length: 64 }, (_, i) => magma(i / 63));

export function startSpectrogram(canvas) {
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CELL = 7;
  let cols = [];
  let nCols = 0;
  let nBins = 0;
  let t = 0;
  let energy = 0.6;
  let target = 0.6;
  let hiss = 0;
  const buf = document.createElement('canvas');
  const bctx = buf.getContext('2d');
  let img = null;

  function column() {
    const col = new Float32Array(nBins);
    const syll = Math.max(0.3, 0.45 + Math.sin(t * 2.3) * 0.6 + Math.sin(t * 5.1) * 0.3);
    const voiced = Math.min(1, syll * 1.4) * energy;
    const f0 = 0.07 + 0.025 * Math.sin(t * 0.6) + 0.01 * Math.sin(t * 3.1);
    const F = [0.16 + 0.06 * Math.sin(t * 1.3), 0.38 + 0.1 * Math.sin(t * 0.9 + 1), 0.6 + 0.05 * Math.sin(t * 0.7 + 2)];
    if (Math.random() < 0.02 * energy) hiss = 1;
    hiss *= 0.8;
    for (let b = 0; b < nBins; b++) {
      const y = b / nBins;
      let formant = 0;
      for (let i = 0; i < 3; i++) formant += Math.exp(-((y - F[i]) ** 2) / (0.004 + i * 0.002)) * (1 - i * 0.22);
      const harmonic = 0.5 + 0.5 * Math.cos((2 * Math.PI * y) / f0);
      let v = voiced * (0.3 + 1.3 * formant) * (0.4 + 0.6 * harmonic) * (1 - y * 0.5);
      v += hiss * (y > 0.55 ? 0.6 * Math.random() : 0);
      v += Math.random() * 0.06;
      col[b] = Math.min(1, v);
    }
    t += 0.055;
    return col;
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nCols = Math.ceil(canvas.clientWidth / CELL) + 1;
    nBins = Math.min(90, Math.ceil(canvas.clientHeight / CELL));
    cols = Array.from({ length: nCols }, column);
    buf.width = nCols;
    buf.height = nBins;
    img = bctx.createImageData(nCols, nBins);
    draw();
  }

  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const px = img.data;
    for (let x = 0; x < cols.length; x++) {
      const col = cols[x];
      for (let b = 0; b < nBins; b++) {
        const v = col[b];
        const [r, g, bl] = LUT[Math.min(63, (v * 63) | 0)];
        const i = ((nBins - 1 - b) * nCols + x) * 4;
        const top = Math.min(1, (nBins - 1 - b) / (nBins * 0.18));
        const a = Math.min(1, Math.max(0, (v - 0.02) * 1.6)) * top;
        px[i] = r; px[i + 1] = g; px[i + 2] = bl; px[i + 3] = a * a * (3 - 2 * a) * 255;
      }
    }
    bctx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(buf, 0, h - nBins * CELL, nCols * CELL, nBins * CELL);
  }

  let last = 0;
  function frame(now) {
    if (now - last > 45) {
      last = now;
      energy += (target - energy) * 0.25;
      target += (0.6 - target) * 0.05;
      cols.shift();
      cols.push(column());
      draw();
    }
    requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  resize();
  if (!reduce) requestAnimationFrame(frame);

  return {
    setEnergy(v) { target = Math.max(target, Math.min(1, v)); },
  };
}
