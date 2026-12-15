import { useEffect, useRef } from 'react';
import blackhole from '../Images/blackhole.png';

/*
  Black hole page transition, drawn on a low-resolution canvas that is
  scaled up with nearest-neighbour so every particle is a hard pixel.

  Timeline ("full" mode, used when changing pages):
    PULL     page spirals into the centre, debris streams in, hole spins up
    SWALLOW  the event horizon grows until it covers the whole screen
    --> onSwap(): the new page is mounted behind the black screen
    REVEAL   an iris opens from the centre to show the new page

  "arrive" mode (first page load) plays only the REVEAL.
*/

const PX = 4; // CSS pixels per canvas pixel
const FRAME = 50; // ms per animation frame: 20fps, like a sprite
export const PULL = 650;
export const SWALLOW = 300;
export const REVEAL = 450;

// Debris is mostly white with the site's accent colour, read from the CSS variables
function debrisColors() {
  const css = getComputedStyle(document.documentElement);
  const white = css.getPropertyValue('--paper').trim() || '#ffffff';
  const accent = css.getPropertyValue('--accent').trim() || '#f5a524';
  return [white, white, white, white, accent, accent, accent];
}

// Fill every row of a pixel circle. `fn(x, y, width)` is called once per row.
function forEachRow(cx, cy, r, fn) {
  if (r <= 0) return;
  const top = Math.ceil(cy - r);
  const bottom = Math.floor(cy + r);
  for (let y = top; y <= bottom; y++) {
    const dy = y + 0.5 - cy;
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
    fn(cx - half, y, half * 2);
  }
}

// Pixel ring between radius r and r + 1 (the glowing edge, without blur)
function drawRim(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  const outer = r + 1;
  const top = Math.ceil(cy - outer);
  const bottom = Math.floor(cy + outer);
  for (let y = top; y <= bottom; y++) {
    const dy = y + 0.5 - cy;
    const ho = Math.floor(Math.sqrt(Math.max(0, outer * outer - dy * dy)));
    const hi = r * r - dy * dy > 0 ? Math.floor(Math.sqrt(r * r - dy * dy)) : -1;
    if (hi < 0) {
      ctx.fillRect(cx - ho, y, ho * 2, 1);
    } else if (ho > hi) {
      ctx.fillRect(cx - ho, y, ho - hi, 1);
      ctx.fillRect(cx + hi, y, ho - hi, 1);
    }
  }
}

// Pixel line (Bresenham) so debris leaves crisp streaks
function pixelLine(ctx, x0, y0, x1, y1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let i = 0; i < 64; i++) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function makeParticles(w, h, maxR) {
  const colors = debrisColors();
  const count = Math.min(260, Math.floor((w * h) / 140));
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      a: Math.random() * Math.PI * 2,
      r: maxR * (0.2 + Math.random() * 0.95),
      color: colors[Math.floor(Math.random() * colors.length)],
      // Stagger the starts so the vortex builds up instead of appearing all at once
      delay: Math.floor(Math.random() * 8),
    });
  }
  return list;
}

export default function BlackholeTransition({ mode = 'full', onSwap, onDone }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const onSwapRef = useRef(onSwap);
  const onDoneRef = useRef(onDone);
  onSwapRef.current = onSwap;
  onDoneRef.current = onDone;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const w = Math.ceil(window.innerWidth / PX);
    const h = Math.ceil(window.innerHeight / PX);
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = `${w * PX}px`;
    canvas.style.height = `${h * PX}px`;
    ctx.imageSmoothingEnabled = false;

    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    const maxR = Math.ceil(Math.hypot(cx, cy)) + 2;
    const particles = mode === 'full' ? makeParticles(w, h, maxR) : [];

    const offset = mode === 'arrive' ? PULL + SWALLOW : 0;
    const total = PULL + SWALLOW + REVEAL;
    const start = performance.now() - offset;
    let swapped = mode === 'arrive';
    let lastFrame = -1;
    let raf;

    const stepParticles = () => {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const px = cx + Math.cos(p.a) * p.r;
        const py = cy + Math.sin(p.a) * p.r;
        if (p.delay > 0) {
          // Waiting debris sits still as a single pixel, like a star about to be caught
          p.delay--;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
          continue;
        }
        // Spin faster and fall faster the closer it gets
        p.a -= 2.4 / Math.sqrt(Math.max(p.r, 4));
        p.r = p.r * 0.86 - 0.5;
        if (p.r < 3) { particles.splice(i, 1); continue; }
        ctx.fillStyle = p.color;
        pixelLine(ctx, px, py, cx + Math.cos(p.a) * p.r, cy + Math.sin(p.a) * p.r);
      }
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);

      if (t < PULL + SWALLOW) {
        stepParticles();
        if (t >= PULL) {
          // Event horizon swallows the screen (ease-in)
          const p = Math.min(1, (t - PULL) / SWALLOW);
          const r = Math.round(maxR * p * p);
          ctx.fillStyle = '#000';
          forEachRow(cx, cy, r, (x, y, width) => ctx.fillRect(x, y, width, 1));
          drawRim(ctx, cx, cy, r, '#ffffff');
        }
        return;
      }

      if (!swapped) {
        swapped = true;
        if (imgRef.current) imgRef.current.style.display = 'none';
        onSwapRef.current && onSwapRef.current();
      }

      // Iris opens on the new page (ease-out)
      const p = Math.min(1, (t - PULL - SWALLOW) / REVEAL);
      const r = Math.round(maxR * (1 - (1 - p) * (1 - p)));
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      forEachRow(cx, cy, r, (x, y, width) => ctx.clearRect(x, y, width, 1));
      if (p < 1) drawRim(ctx, cx, cy, r, '#ffffff');
    };

    const tick = (now) => {
      const frame = Math.floor((now - start) / FRAME);
      if (frame !== lastFrame) {
        lastFrame = frame;
        draw(frame * FRAME);
      }
      if (now - start >= total) {
        onDoneRef.current && onDoneRef.current();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [mode]);

  return (
    <div className="blackhole-overlay" aria-hidden="true">
      {mode === 'full' && <img ref={imgRef} src={blackhole} alt="" className="blackhole-img" />}
      <canvas ref={canvasRef} className="blackhole-canvas" />
    </div>
  );
}
