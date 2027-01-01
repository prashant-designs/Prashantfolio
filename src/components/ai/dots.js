/* One field of dots plays every part in the AI Assistance story: loose data,
   five separate screens, the assistant, six ports, then whatever shape an
   answer takes.

   A shape is a function (i, n, w, h, t) that returns where dot i belongs, how
   big it is, its colour and how solid it is. Every dot eases towards its place
   in the current shape at its own speed, so a change of shape can be
   interrupted or run backwards at any point. */

export const AQUA = [63, 200, 232];
export const RED = [255, 81, 71];
export const GREEN = [39, 211, 162];
const TAU = Math.PI * 2;
/* evenly spread, without the clumps of a random scatter */
const even = (i, step) => (i * step) % 1;

/* repeatable scatter */
export const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- shapes for the scroll scenes (light dots on black) ---------- */
const WHITE = [255, 255, 255];

export const scatter = (i, n, w, h, t) => ({
  x: rnd(i, 1) * w + Math.sin(t * 0.3 + i) * 10,
  y: rnd(i, 2) * h + Math.cos(t * 0.26 + i * 1.7) * 10,
  r: 1 + rnd(i, 3) * 1.6,
  c: WHITE,
  a: 0.18 + rnd(i, 4) * 0.6,
});

/* the five screens a customer had to visit, in order */
export const STOPS = [[0.17, 0.14], [0.76, 0.2], [0.24, 0.47], [0.8, 0.56], [0.42, 0.82]];
export const stopSize = (w, h) => Math.min(w, h) * 0.085;
export const stops = (i, n, w, h, t) => {
  const [x, y] = STOPS[i % 5];
  const r = Math.sqrt(rnd(i, 5)) * stopSize(w, h);
  const th = rnd(i, 6) * TAU + t * 0.12;
  return { x: x * w + Math.cos(th) * r, y: y * h + Math.sin(th) * r, r: 1.5, c: WHITE, a: 0.35 + rnd(i, 4) * 0.5 };
};

/* the assistant: a turning sphere */
export const orb = (i, n, w, h, t) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const ring = Math.sqrt(1 - y * y);
  const th = i * 2.399963 + t * 0.35;
  const z = ring * Math.sin(th);
  const R = Math.min(w, h) * 0.33 * (1 + Math.sin(t * 1.3 + y * 3) * 0.025);
  const deep = (z + 1) / 2;
  return { x: w / 2 + ring * Math.cos(th) * R, y: h * 0.47 + (y + z * 0.18) * R, r: 0.9 + deep * 1.7, c: i % 3 ? AQUA : WHITE, a: 0.14 + deep * 0.8 };
};

/* the six sample ports, worst first */
export const PORTS = ['Bengaluru DC1', 'Mumbai DC2', 'Chennai DC1', 'Hyderabad DC1', 'Delhi DC1', 'Pune DC1'];
export function portAt(k, w, h) {
  const cols = w < 420 ? 2 : 3;
  const rows = 6 / cols;
  const col = k % cols;
  const row = Math.floor(k / cols);
  return [((col + 0.5) / cols) * w, h * (rows === 2 ? 0.27 + row * 0.42 : 0.14 + row * 0.33), Math.min(w / cols, h / rows) * (rows === 2 ? 0.27 : 0.25)];
}
export const ports = (i, n, w, h, t) => {
  const k = i % 6;
  const [x, y, R] = portAt(k, w, h);
  const j = Math.floor(i / 6);
  const r = R * Math.sqrt((j + 0.5) / (n / 6));
  const th = j * 2.399963 + t * (k ? 0.08 : -0.2);
  /* Bengaluru is the one that keeps dropping */
  const drop = k ? 1 : 1 + Math.max(0, Math.sin(t * 2.4)) ** 8 * 0.28;
  return { x: x + Math.cos(th) * r * drop, y: y + Math.sin(th) * r * drop, r: 1.8, c: k ? GREEN : RED, a: k ? 0.7 : 0.95 };
};

/* ---------- shapes an answer can take (dark dots on white) ---------- */
const INK = [29, 29, 31];
const SOFT = [174, 174, 178];
const DEEP_RED = [217, 45, 32];
const DEEP_AQUA = [14, 143, 173];

/* a card's worth of room in the middle of the canvas */
const frame = (w, h, ratio) => { const W = Math.min(w * 0.94, h * 0.86 * ratio); const H = W / ratio; return [(w - W) / 2, (h - H) / 2, W, H]; };
/* a point u of the way round a rectangle */
function round(u, x, y, w, h) {
  let d = u * 2 * (w + h);
  if (d < w) return [x + d, y];
  d -= w; if (d < h) return [x + w, y + d];
  d -= h; if (d < w) return [x + w - d, y + h];
  return [x, y + h - (d - w)];
}
/* j counts the dots inside one block, so each block fills evenly */
const bar = (j, x, y, w, h) => [x + even(j, 0.7548777) * w, y + even(j, 0.5698403) * h];
const dot = ([x, y], c = INK, a = 0.85, r = 1.8) => ({ x, y, r, c, a });

export const table = (i, n, w, h) => {
  const [X, Y, W, H] = frame(w, h, 1.7);
  const k = i % 12;
  const row = Math.floor(k / 3);
  const col = k % 3;
  const wide = [0.26, [0.12, 0.2, 0.26, 0.28][row], 0.13][col];
  return dot(bar(Math.floor(i / 12), X + [0, 0.42, 0.86][col] * W, Y + H * (0.05 + row * 0.27), wide * W, H * 0.085), row === 0 && col ? DEEP_RED : INK, col ? 0.85 : 0.6);
};

export const trend = (i, n, w, h, t) => {
  const [X, Y, W, H] = frame(w, h, 1.7);
  const u = rnd(i, 7);
  const dip = Math.exp(-(((u - 0.3) / 0.035) ** 2)) + Math.exp(-(((u - 0.68) / 0.035) ** 2));
  if (i % 5 === 0) return dot([X + (Math.round(u * 44) / 44) * W, Y + H * 0.42], SOFT, 0.9, 1.5);
  return dot([X + u * W, Y + H * (0.2 + dip * 0.68) + Math.sin(u * 40 + t) * 2 + (rnd(i, 8) - 0.5) * 7], dip > 0.34 ? DEEP_RED : INK);
};

export const ticket = (i, n, w, h, t) => {
  const [X, Y, W, H] = frame(w, h, 1.7);
  const k = i % 10;
  if (k < 4) return dot(round(even(i, 0.618034), X, Y, W, H), INK, 0.6, 1.5);
  if (k < 5) return dot([X + W * (0.12 + rnd(i, 7) * 0.76), Y + H * 0.42 + (rnd(i, 8) - 0.5) * 2], SOFT, 0.9, 1.4);
  if (k < 8) {
    const s = Math.floor(i / 10) % 5;
    const r = Math.sqrt(rnd(i, 7)) * H * 0.075 * (s ? 0.8 : 1.15 + Math.sin(t * 3) * 0.08);
    const th = rnd(i, 8) * TAU;
    return dot([X + W * (0.12 + s * 0.19) + Math.cos(th) * r, Y + H * 0.42 + Math.sin(th) * r], s ? SOFT : DEEP_AQUA, 1);
  }
  return dot(bar(Math.floor(i / 20) * 2 + k, X + W * (i % 20 < 10 ? 0.1 : 0.55), Y + H * 0.72, W * 0.28, H * 0.06), INK, 0.7);
};

export const report = (i, n, w, h) => {
  const [X, Y, W, H] = frame(w, h, 0.78);
  const k = i % 10;
  if (k < 4) return dot(round(even(i, 0.618034), X, Y, W, H), INK, 0.6, 1.5);
  if (k < 7) { const l = Math.floor(i / 10) % 4; return dot(bar(Math.floor(i / 40) * 3 + k, X + W * 0.13, Y + H * (0.12 + l * 0.09), W * [0.42, 0.74, 0.68, 0.5][l], H * 0.028), INK, l ? 0.5 : 0.95); }
  const b = Math.floor(i / 10) % 5;
  const tall = [0.2, 0.29, 0.24, 0.32, 0.36][b];
  return dot(bar(Math.floor(i / 50) * 3 + k, X + W * (0.13 + b * 0.155), Y + H * (0.9 - tall), W * 0.1, H * tall), b === 4 ? DEEP_AQUA : INK, 0.8);
};

/* ---------- the field ---------- */
export function makeField(n) {
  const at = [];
  /* shape: what to become. near: the pointer, or null */
  return function draw(g, w, h, t, dt, still, shape, near) {
    for (let i = 0; i < n; i += 1) {
      const to = shape(i, n, w, h, t);
      let d = at[i];
      if (!d || still) { d = { x: to.x, y: to.y, r: to.r, a: to.a, c: [...to.c] }; at[i] = d; }
      const k = 1 - Math.exp(-dt * (2.6 + rnd(i, 9) * 4.4));
      let tx = to.x;
      let ty = to.y;
      if (near && !still) {
        const dx = tx - near[0];
        const dy = ty - near[1];
        const m = Math.hypot(dx, dy) || 1;
        if (m < 90) { tx += (dx / m) * (90 - m) * 0.55; ty += (dy / m) * (90 - m) * 0.55; }
      }
      d.x += (tx - d.x) * k; d.y += (ty - d.y) * k; d.r += (to.r - d.r) * k; d.a += (to.a - d.a) * k;
      for (let q = 0; q < 3; q += 1) d.c[q] += (to.c[q] - d.c[q]) * k;
      g.fillStyle = `rgba(${d.c[0] | 0},${d.c[1] | 0},${d.c[2] | 0},${d.a.toFixed(3)})`;
      g.beginPath(); g.arc(d.x, d.y, d.r, 0, TAU); g.fill();
    }
  };
}

/* ---------- canvas helpers ---------- */
export const small = typeof window !== 'undefined' && window.innerWidth < 760;
export const FONT = "'Inter Tight', sans-serif";

/* a line of text that never runs off the canvas */
export function label(g, w, text, x, y, color, font, align = 'center') {
  g.font = font; g.fillStyle = color; g.textAlign = 'left';
  const tw = g.measureText(text).width;
  g.fillText(text, Math.min(Math.max(0, w - tw), Math.max(0, align === 'center' ? x - tw / 2 : x)), y);
}
