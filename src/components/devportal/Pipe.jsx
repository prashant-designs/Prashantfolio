import { useEffect, useRef } from 'react';
import { clamp, HUE } from './shared';

/* One thin pipe through the whole story. It enters under the opening, runs
   down the margins, changes sides between graphics, passes behind the big
   screens and has a joint at every chapter. It fills as the page is read.

   The page is some 40 screens tall, so nothing that size is painted: the
   route is kept as points in page coordinates, and a canvas the size of the
   view draws only the stretch on screen. y never decreases along the route,
   which is what lets a scroll position be turned into a length. */

const BEND = 30;

/* the corners of the route, read from the page itself */
function route(root) {
  const box = root.getBoundingClientRect();
  const at = (el) => { const r = el.getBoundingClientRect(); return { top: r.top - box.top, bottom: r.bottom - box.top, mid: (r.top + r.bottom) / 2 - box.top }; };
  const w = box.width;
  const edge = root.querySelector('.dpx-index').getBoundingClientRect().left - box.left;
  const L = edge - Math.min(56, edge / 2);
  const R = w - L;
  const pts = []; const joints = [];
  let x = w + 20;
  const cross = (y, to) => { pts.push([x, y], [to, y]); x = to; };

  root.querySelectorAll('.dpx-index, .dpx-head, .dpx-draft, .dpx-env .scr, .dpx-stitch, .dpx-end').forEach((el) => {
    const { top, mid } = at(el);
    const pad = parseFloat(getComputedStyle(el).paddingTop);
    const other = x === L ? R : L;
    if (el.matches('.dpx-index')) cross(top + pad * 0.45, L);
    else if (el.matches('.dpx-head')) {
      const n = el.querySelector('.dps-ch-n');
      if (n) joints.push([x, at(n).mid]); else cross(top + pad * 0.45, other);
    } else if (el.matches('.dpx-stitch')) {
      if (x === L) cross(top + pad * 0.4, R);
      cross(at(el.querySelector('.made')).bottom + 14, L);
    } else if (el.matches('.dpx-end')) {
      if (x === R) cross(top + pad * 0.5, L);
      const y = at(el.querySelector('h2')).top + 40;
      joints.push([L, y]); pts.push([L, y]);
    } else cross(mid, other);
  });
  return { pts, joints };
}

/* round the corners and measure the length along the way */
function lay({ pts, joints }) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1]; const [x, y] = pts[i]; const [nx, ny] = pts[i + 1];
    const a = Math.hypot(x - px, y - py); const b = Math.hypot(nx - x, ny - y);
    const r = Math.min(BEND, a / 2, b / 2);
    if (r < 1) continue;
    const s = [x + ((px - x) / a) * r, y + ((py - y) / a) * r]; const e = [x + ((nx - x) / b) * r, y + ((ny - y) / b) * r];
    for (let k = 0; k <= 8; k++) { const t = k / 8; const u = 1 - t; out.push([u * u * s[0] + 2 * u * t * x + t * t * e[0], u * u * s[1] + 2 * u * t * y + t * t * e[1]]); }
  }
  out.push(pts[pts.length - 1]);
  const len = [0];
  for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, len, joints };
}

/* length along the pipe at a height on the page */
function reach({ pts, len }, y) {
  if (y <= pts[0][1]) return 0;
  const i = pts.findIndex((p) => p[1] > y);
  if (i < 0) return len[len.length - 1];
  return len[i - 1] + (len[i] - len[i - 1]) * clamp((y - pts[i - 1][1]) / (pts[i][1] - pts[i - 1][1]));
}
function point({ pts, len }, l) {
  const i = Math.max(1, len.findIndex((v) => v >= l));
  const t = clamp((l - len[i - 1]) / Math.max(0.001, len[i] - len[i - 1]));
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
}

export default function Pipe() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; const ctx = c.getContext('2d');
    const root = c.closest('.dpx'); const panel = c.closest('.ovl-panel');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pipe = null; let w = 0; let h = 0; let head = null; let raf = 0;

    const measure = () => {
      w = root.clientWidth; h = panel.clientHeight;
      const d = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(w * d); c.height = Math.round(h * d);
      c.style.height = `${h}px`;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      pipe = lay(route(root));
    };

    /* the stretch from length a to b, moved by (dx, dy) */
    const trace = (a, b, dx, dy) => {
      ctx.beginPath();
      if (b <= a) return;
      const s = point(pipe, a); const e = point(pipe, b);
      ctx.moveTo(s[0] + dx, s[1] + dy);
      pipe.pts.forEach((p, i) => { if (pipe.len[i] > a && pipe.len[i] < b) ctx.lineTo(p[0] + dx, p[1] + dy); });
      ctx.lineTo(e[0] + dx, e[1] + dy);
    };
    const tube = (a, b, layers) => layers.forEach(([color, width, off]) => { trace(a, b, off, off); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); });

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const top = panel.getBoundingClientRect().top - root.getBoundingClientRect().top;
      const end = panel.scrollTop >= panel.scrollHeight - h - 4;
      const aim = reach(pipe, end ? Infinity : top + h * 0.62);
      if (head === null || still.matches || Math.abs(aim - head) > h * 5) head = aim; else head += (aim - head) * 0.11;
      ctx.clearRect(0, 0, w, h);
      const a = reach(pipe, top - 40); const b = reach(pipe, top + h + 40);
      if (b <= a) return;
      const k = w < 760 ? 0.72 : 1;
      const on = clamp(head, a, b);
      ctx.save(); ctx.translate(0, -top); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      tube(a, b, [['rgba(0,0,0,.05)', 9 * k, 5 * k], ['rgba(0,0,0,.06)', 5 * k, 4 * k], ['#C4C4CB', 6 * k, 0], ['#E9E9ED', 4 * k, -0.5 * k], ['#FFFFFF', 1.4 * k, -1.2 * k]]);
      tube(a, on, [['#111113', 6 * k, 0], ['#3C3C42', 3.6 * k, -0.6 * k], ['#8B8B93', 1.1 * k, -1.4 * k]]);
      /* what flows inside it, and the front of the flow */
      ctx.lineCap = 'round';
      if (!still.matches) {
        const gap = 620; const run = (now / 1000) * 190;
        for (let l = Math.ceil((a - run) / gap) * gap + run; l < on; l += gap) { trace(Math.max(a, l - 34), l, 0, 0); ctx.strokeStyle = HUE.green; ctx.lineWidth = 2.6 * k; ctx.stroke(); }
      }
      pipe.joints.forEach(([x, y]) => {
        if (y < top - 40 || y > top + h + 40) return;
        const full = reach(pipe, y) <= head + 2;
        ctx.beginPath(); ctx.arc(x + 2, y + 4, 10 * k, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 10 * k, 0, 7); ctx.fillStyle = full ? '#111113' : '#C4C4CB'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 5 * k, 0, 7); ctx.fillStyle = full ? HUE.green : '#fff'; ctx.fill();
      });
      if (head > a && head < b) {
        const [x, y] = point(pipe, head);
        ctx.beginPath(); ctx.arc(x, y, 12 * k, 0, 7); ctx.fillStyle = 'rgba(15,181,126,.16)'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 4.6 * k, 0, 7); ctx.fillStyle = HUE.green; ctx.fill();
      }
      ctx.restore();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root); ro.observe(panel);
    document.fonts?.ready.then(measure);
    raf = requestAnimationFrame(tick);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <div className="dpx-pipe" aria-hidden="true"><canvas ref={ref} /></div>;
}
