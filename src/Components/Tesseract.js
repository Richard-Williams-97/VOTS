import { useEffect, useRef } from 'react';

/*
  A pixel-art tesseract (4D hypercube) rotating through the fourth dimension.
  It is drawn with hard 1px lines on a small canvas and scaled up without
  smoothing, so it stays crisp like the rest of the site.

  Edge colours:
    white       the "outer" cube  (w = +1)
    amber       the "inner" cube  (w = -1)
    dark amber  the edges joining the two cubes through the 4th dimension
*/

const FRAME = 100; // ms per frame: 10fps, sprite-style stepping
const STEP = 0.07; // radians turned per frame

// 16 corners of the hypercube: every combination of ±1 in x, y, z, w
const VERTICES = [];
for (let i = 0; i < 16; i++) {
  VERTICES.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
}

// 32 edges: corners that differ in exactly one coordinate
const EDGES = [];
for (let a = 0; a < 16; a++) {
  for (let bit = 0; bit < 4; bit++) {
    const b = a ^ (1 << bit);
    if (a < b) {
      const kind = bit === 3 ? 'link' : VERTICES[a][3] > 0 ? 'outer' : 'inner';
      EDGES.push([a, b, kind]);
    }
  }
}

// Rotate in the XW and YZ planes (the 4D turn), project 4D -> 3D -> 2D
function project([x, y, z, w], angle) {
  const a = angle;
  const b = angle * 0.5;
  // XW rotation: this is what turns the cubes inside out
  let x1 = x * Math.cos(a) - w * Math.sin(a);
  let w1 = x * Math.sin(a) + w * Math.cos(a);
  // ZW rotation, slower, for a more tumbling feel
  let z1 = z * Math.cos(b) - w1 * Math.sin(b);
  w1 = z * Math.sin(b) + w1 * Math.cos(b);
  // 4D perspective
  const k4 = 1 / (3 - w1);
  let px = x1 * k4, py = y * k4, pz = z1 * k4;
  // Fixed 3D viewing tilt so it reads as a box, not a flat square
  const tx = 0.6, ty = 0.45;
  let x2 = px * Math.cos(tx) + pz * Math.sin(tx);
  let z2 = -px * Math.sin(tx) + pz * Math.cos(tx);
  let y2 = py * Math.cos(ty) - z2 * Math.sin(ty);
  z2 = py * Math.sin(ty) + z2 * Math.cos(ty);
  // 3D perspective
  const k3 = 1 / (2.5 - z2);
  return [x2 * k3, y2 * k3];
}

// Largest extent over a full turn, so the shape never clips or pulses in size
const EXTENT = (() => {
  let max = 0;
  for (let i = 0; i < 180; i++) {
    const angle = (i / 180) * Math.PI * 4;
    for (const v of VERTICES) {
      const [x, y] = project(v, angle);
      max = Math.max(max, Math.abs(x), Math.abs(y));
    }
  }
  return max;
})();

function pixelLine(ctx, x0, y0, x1, y1) {
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let i = 0; i < 512; i++) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

export default function Tesseract({ size = 40, resolution, reverse = false, className = '', label }) {
  const canvasRef = useRef(null);
  const res = resolution || size;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = res;
    canvas.height = res;
    ctx.imageSmoothingEnabled = false;

    const css = getComputedStyle(document.documentElement);
    const colors = {
      outer: css.getPropertyValue('--paper').trim() || '#ffffff',
      inner: css.getPropertyValue('--accent').trim() || '#f5a524',
      link: css.getPropertyValue('--accent-dark').trim() || '#6b3d0a',
    };
    const scale = (res / 2 - 1) / EXTENT;
    const centre = (res - 1) / 2;
    const order = ['link', 'inner', 'outer']; // white drawn last, on top

    const draw = (angle) => {
      ctx.clearRect(0, 0, res, res);
      const pts = VERTICES.map((v) => {
        const [x, y] = project(v, angle);
        return [Math.round(centre + x * scale), Math.round(centre + y * scale)];
      });
      for (const kind of order) {
        ctx.fillStyle = colors[kind];
        for (const [a, b, k] of EDGES) {
          if (k === kind) pixelLine(ctx, pts[a][0], pts[a][1], pts[b][0], pts[b][1]);
        }
      }
    };

    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      draw(0.5);
      return undefined;
    }

    const dir = reverse ? -1 : 1;
    const start = performance.now();
    let lastFrame = -1;
    let raf;
    const tick = (now) => {
      const frame = Math.floor((now - start) / FRAME);
      if (frame !== lastFrame) {
        lastFrame = frame;
        draw(0.5 + dir * frame * STEP);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [res, reverse]);

  return (
    <canvas
      ref={canvasRef}
      className={`tesseract ${className}`.trim()}
      style={{ width: size, height: size }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
