import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, cx, HUE, mix, span } from './shared';

/* The connector you pick up and push into the customer's monitoring screen.

   A 3D layer over the page, in page pixels: anything at z = 0 lands exactly
   on the DOM behind it. The camera sits high and looks straight ahead (a
   shifted lens), so the screen stays flat while the floor in front of it
   opens up. The plug always points at the screen (-z); its cable is a rope
   of points with weight, stiffness, a floor to lie on and a fixed length.

   modes: rest (on the floor), held, dock (finding the socket), in, pull. */

const D = 1500; // camera distance
const N = 46; // cable points
const TAIL = 110; // plug face to cable, before scaling
const G = 3000;

const smooth = (t) => t * t * (3 - 2 * t);

function label() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const x = c.getContext('2d');
  x.font = '700 62px "Inter Tight", Inter, sans-serif'; x.fillStyle = '#1D1D1F'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('Polarin', 128, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function pulses() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 1;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.36, '#000'); g.addColorStop(0.42, '#fff'); g.addColorStop(0.48, '#777'); g.addColorStop(0.72, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 1);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(7, 1);
  return t;
}

function rounded(w, h, r, P = THREE.Shape) {
  const s = new P(); const a = w / 2; const b = h / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
  s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const mesh = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; };

function buildPlug() {
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f6, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x232327, roughness: 0.62 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc4c8cf, roughness: 0.26, metalness: 1 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0ac4b, roughness: 0.3, metalness: 1 });
  const led = new THREE.MeshBasicMaterial({ color: 0xb4b4ba });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(44, 19, 40, 4, 4), steel, 0, 0, -8));
  for (let i = -2; i <= 2; i += 1) g.add(mesh(new RoundedBoxGeometry(4.4, 1.4, 17, 2, 0.6), gold, i * 7.6, 9.6, -16, false));
  g.add(mesh(new RoundedBoxGeometry(58, 28, 8, 4, 4), rubber, 0, 0, 3));
  g.add(mesh(new RoundedBoxGeometry(68, 36, 64, 7, 12), shell, 0, 0, 37));
  [-1, 1].forEach((s) => { for (let i = 0; i < 4; i += 1) g.add(mesh(new RoundedBoxGeometry(3, 20, 4, 2, 1.4), rubber, s * 34, 0, 30 + i * 8, false)); });
  const text = mesh(new THREE.PlaneGeometry(46, 17.2), new THREE.MeshBasicMaterial({ map: label(), transparent: true }), 0, 18.2, 42, false);
  text.rotation.x = -Math.PI / 2; g.add(text);
  g.add(mesh(new RoundedBoxGeometry(24, 1.6, 4, 2, 0.7), led, 0, 18, 18, false));
  const prof = [[0, 66], [15, 66]];
  for (let i = 0; i < 6; i += 1) { const r = 14.6 - i * 1.15; const z = 68 + i * 6.6; prof.push([r, z], [r, z + 4], [r - 2.6, z + 4.4], [r - 2.6, z + 6.4]); }
  prof.push([7.4, 109], [0, 109]);
  const boot = new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 28); boot.rotateX(Math.PI / 2);
  g.add(mesh(boot, rubber));
  return { g, led };
}

function buildSocket() {
  const g = new THREE.Group();
  const plate = rounded(82, 44, 10); plate.holes.push(rounded(49, 24, 5, THREE.Path));
  const rim = rounded(56, 31, 8); rim.holes.push(rounded(49, 24, 5, THREE.Path));
  const ex = (s, depth, bevel) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  g.add(mesh(ex(plate, 2, 1), new THREE.MeshStandardMaterial({ color: 0x3a3a3f, roughness: 0.5, metalness: 0.4 }), 0, 0, 0));
  const glow = new THREE.MeshStandardMaterial({ color: 0xb9bdc5, roughness: 0.25, metalness: 1, emissive: new THREE.Color(HUE.green), emissiveIntensity: 0 });
  g.add(mesh(ex(rim, 3, 0.8), glow, 0, 0, 2.4));
  g.add(mesh(new THREE.BoxGeometry(51, 26, 30), new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.9, side: THREE.BackSide }), 0, 0, -14, false));
  for (let i = -2; i <= 2; i += 1) g.add(mesh(new THREE.BoxGeometry(4, 1.6, 20), new THREE.MeshStandardMaterial({ color: 0xe0ac4b, roughness: 0.35, metalness: 1 }), i * 7.6, -11, -15, false));
  return { g, glow };
}

/* a tube whose rings are rewritten every frame */
function buildCable(radius) {
  const S = 132; const R = 12;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((S + 1) * (R + 1) * 3); const nor = new Float32Array(pos.length); const uv = new Float32Array((S + 1) * (R + 1) * 2); const idx = [];
  for (let i = 0; i <= S; i += 1) for (let j = 0; j <= R; j += 1) {
    const k = i * (R + 1) + j; uv[k * 2] = i / S; uv[k * 2 + 1] = j / R;
    if (i < S && j < R) idx.push(k, k + 1, k + R + 1, k + 1, k + R + 2, k + R + 1);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const flow = pulses();
  const mat = new THREE.MeshStandardMaterial({ color: 0x2b2b30, roughness: 0.5, emissive: new THREE.Color(HUE.green), emissiveMap: flow, emissiveIntensity: 0 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  const c = new THREE.Vector3(); const nx = new THREE.Vector3(); const t = new THREE.Vector3(); const n = new THREE.Vector3(); const b = new THREE.Vector3();
  const at = (p, u, out) => {
    const f = u * (N - 1); const i = Math.min(N - 2, Math.floor(f)); const k = f - i;
    const p0 = p[Math.max(0, i - 1)]; const p1 = p[i]; const p2 = p[i + 1]; const p3 = p[Math.min(N - 1, i + 2)];
    const q = (a, d, e, g) => 0.5 * (2 * d + (e - a) * k + (2 * a - 5 * d + 4 * e - g) * k * k + (3 * d - a - 3 * e + g) * k * k * k);
    return out.set(q(p0.x, p1.x, p2.x, p3.x), q(p0.y, p1.y, p2.y, p3.y), q(p0.z, p1.z, p2.z, p3.z));
  };
  const soft = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0 }));
  const write = (raw) => {
    // round off the joints between rope points; the ends stay put
    const p = soft; raw.forEach((v, i) => { p[i].x = v.x; p[i].y = v.y; p[i].z = v.z; });
    for (let k = 0; k < 3; k += 1) for (let i = 2; i < N - 2; i += 1) ['x', 'y', 'z'].forEach((q) => { p[i][q] = (p[i - 1][q] + 2 * p[i][q] + p[i + 1][q]) / 4; });
    n.set(0, 1, 0);
    for (let i = 0; i <= S; i += 1) {
      at(p, i / S, c); at(p, Math.min(1, (i + 0.5) / S), nx); if (i === S) { at(p, 1 - 0.5 / S, t); t.subVectors(c, t); } else t.subVectors(nx, c);
      t.normalize(); n.addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n);
      for (let j = 0; j <= R; j += 1) {
        const a = (j / R) * Math.PI * 2; const ca = Math.cos(a); const sa = Math.sin(a); const k = (i * (R + 1) + j) * 3;
        const x = n.x * ca + b.x * sa; const y = n.y * ca + b.y * sa; const z = n.z * ca + b.z * sa;
        nor[k] = x; nor[k + 1] = y; nor[k + 2] = z; pos[k] = c.x + x * radius(); pos[k + 1] = c.y + y * radius(); pos[k + 2] = c.z + z * radius();
      }
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
  };
  return { m, mat, flow, write };
}

function start({ host, jack, wall, btn, tip, setOn, api }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { host.classList.add('no-gl'); api.current = { dock: () => setOn(true), reset: () => setOn(false) }; return () => { api.current = null; }; }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(), 0.04); pm.dispose();
  scene.environment = env.texture; scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1, 100, 4000);
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.normalBias = 0.6; sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.26 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.6 })); back.receiveShadow = true;
  scene.add(floor, back);
  const plug = buildPlug(); const sock = buildSocket();
  const s = { mode: 'rest', u: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), yaw: -0.5, ptr: { x: 0, y: 0 }, grab: { x: 0, y: 0 }, down: null, flash: 0, on: 0, pts: null, used: false, h: 0 };
  const cable = buildCable(() => 7 * s.u);
  scene.add(plug.g, sock.g, cable.m);

  let w = 0; let h = 0; const cam = { x: 0, y: 0 }; const S = { x: 0, y: 0 }; let F = 0; let zMax = 0; let L = 0; const anchor = new THREE.Vector3();
  /* DOM positions in host pixels, origin at the host's centre, y up */
  const measure = () => {
    const a = host.getBoundingClientRect(); const j = jack.current?.getBoundingClientRect(); const q = wall.current?.getBoundingClientRect();
    if (!j || !q || !a.width) return false;
    const resized = a.width !== w || a.height !== h;
    if (resized) { w = a.width; h = a.height; renderer.setSize(w, h, false); s.pts = null; }
    s.u = clamp(q.width / 700, 0.66, 1);
    S.x = j.left + j.width / 2 - a.left - w / 2; S.y = h / 2 - (j.top + j.height / 2 - a.top);
    const top = h / 2 - (q.top - a.top); const bot = h / 2 - (q.bottom - a.top);
    const ground = bot - 14 * s.u;
    // the screen is still swinging into place: lay everything out again
    if (Math.abs(ground - F) > 1 && s.mode === 'rest' && !s.used) s.pts = null;
    F = ground; cam.x = S.x * 0.5; cam.y = Math.max(F + 640, top);
    const n = 100; const k = n / D;
    camera.position.set(cam.x, cam.y, D);
    camera.projectionMatrix.makePerspective((-w / 2 - cam.x) * k, (w / 2 - cam.x) * k, (h / 2 - cam.y) * k, (-h / 2 - cam.y) * k, n, 4000);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const low = -h / 2 + 24 * s.u; zMax = D * (1 - (cam.y - F) / (cam.y - low));
    floor.position.set(0, F, 400); floor.scale.set(w * 2, 1200, 1);
    back.position.set((q.left + q.right) / 2 - a.left - w / 2, (top + bot) / 2, 0); back.scale.set(q.width - 20, q.height, 1);
    sock.g.position.set(S.x, S.y, 0); sock.g.scale.setScalar(s.u);
    sun.target.position.set(S.x, F, 60); sun.position.set(S.x - 360, F + 900, 620);
    const c = Math.max(w, 700) * 0.8; Object.assign(sun.shadow.camera, { left: -c, right: c, top: c, bottom: -c, near: 100, far: 2600 }); sun.shadow.camera.updateProjectionMatrix();
    anchor.set(w / 2 + 70 * s.u, F + 7 * s.u, zMax * 0.42);
    return true;
  };
  const low = () => F + 18.5 * s.u;
  const back2 = (sx, sy, z) => { const k = (D - z) / D; return { x: cam.x + (sx - cam.x) * k, y: cam.y + (sy - cam.y) * k }; };
  const out = (x, y, z) => { const k = D / (D - z); return { x: cam.x + (x - cam.x) * k, y: cam.y + (y - cam.y) * k }; };

  const q = new THREE.Quaternion(); const e = new THREE.Euler(); const tail = new THREE.Vector3(); const dir = new THREE.Vector3();
  const pose = () => { e.set(s.r.x, s.r.y, s.r.z, 'YXZ'); q.setFromEuler(e); dir.set(0, 0, 1).applyQuaternion(q); tail.copy(s.p).addScaledVector(dir, TAIL * s.u); };

  /* lay the cable out in a loose S on the floor, using up its length */
  const lay = () => {
    const y = F + 7 * s.u; const mid = zMax * 0.5; const from = tail.clone(); from.y = y;
    const line = (amp) => Array.from({ length: N }, (_, i) => {
      const t = i / (N - 1); const env2 = Math.sin(Math.PI * t) ** 0.6;
      return new THREE.Vector3(mix(from.x, anchor.x, t) + Math.sin(t * Math.PI * 2) * amp * 0.35, y, clamp(mix(from.z, anchor.z, t) * (1 - env2) + env2 * (mid + Math.cos(t * Math.PI * 3.1) * amp), 14, zMax));
    });
    const len = (a) => a.reduce((n, p, i) => (i ? n + p.distanceTo(a[i - 1]) : 0), 0);
    let lo = 0; let hi = zMax;
    for (let i = 0; i < 14; i += 1) { const m = (lo + hi) / 2; if (len(line(m)) < L) lo = m; else hi = m; }
    s.pts = line(lo).map((p) => ({ x: p.x, y: p.y, z: p.z, px: p.x, py: p.y, pz: p.z }));
    s.h = 0;
  };
  const rope = (dt) => {
    const { pts } = s; const seg = L / (N - 1); const ratio = s.h ? dt / s.h : 1; s.h = dt;
    const air = Math.exp(-1.6 * dt) * ratio; const rub = Math.exp(-15 * dt) * ratio; const y0 = F + 7 * s.u;
    pts.forEach((p) => {
      const f = p.y <= y0 + 1 ? rub : air; const x = p.x; const y = p.y; const z = p.z;
      p.x += (x - p.px) * f; p.y += (y - p.py) * f - G * dt * dt; p.z += (z - p.pz) * f; p.px = x; p.py = y; p.pz = z;
    });
    const hold = (p, x, y, z) => { p.x = x; p.y = y; p.z = z; };
    const link = (a, b, rest, k, only) => {
      const dx = b.x - a.x; const dy = b.y - a.y; const dz = b.z - a.z; const d = Math.hypot(dx, dy, dz) || 1;
      if (only && d > rest) return;
      const f = ((d - rest) / d) * k; a.x += dx * f; a.y += dy * f; a.z += dz * f; b.x -= dx * f; b.y -= dy * f; b.z -= dz * f;
    };
    for (let k = 0; k < 18; k += 1) {
      for (let i = 0; i < N - 4; i += 1) link(pts[i], pts[i + 4], seg * 3.7, 0.2, true); // stiffness: it bends, never folds
      for (let i = 0; i < N - 1; i += 1) link(pts[i], pts[i + 1], seg, 0.5);
      hold(pts[0], tail.x, tail.y, tail.z); hold(pts[1], tail.x + dir.x * seg, tail.y + dir.y * seg, tail.z + dir.z * seg);
      hold(pts[N - 1], anchor.x, anchor.y, anchor.z); hold(pts[N - 2], anchor.x - seg, anchor.y, anchor.z);
      pts.forEach((p) => { if (p.y < y0) p.y = y0; if (p.z < 8 * s.u) p.z = 8 * s.u; if (p.z > zMax) p.z = zMax; });
    }
  };

  const spring = (axis, to, k, c, dt) => { s.v[axis] += ((to - s.p[axis]) * k - s.v[axis] * c) * dt; s.p[axis] += s.v[axis] * dt; };
  const seat = () => { s.mode = 'in'; s.p.set(S.x, S.y, 6 * s.u); s.v.set(0, 0, 0); s.flash = 1; s.used = true; setOn(true); navigator.vibrate?.(14); };
  const pop = () => { s.v.z = 420; setOn(false); };
  const move = (dt) => {
    const { u } = s; const hover = 74 * u; let rx = 0; let ry = 0; let rz = 0;
    if (s.mode === 'held') {
      const sx = s.ptr.x + s.grab.x; const sy = s.ptr.y + s.grab.y; const mid = 34 * u; // the pointer holds the plug's body, not its tip
      let z = hover; let t = back2(sx, sy, hover + mid);
      if (t.y < low()) { z = Math.max(hover, Math.min(zMax - TAIL * u, D * (1 - (cam.y - low()) / (cam.y - sy)) - mid)); t = { x: back2(sx, sy, z + mid).x, y: low() }; }
      t.x = clamp(t.x, -w / 2 + 40 * u, w / 2 - 40 * u); t.y = Math.min(t.y, h / 2 - 60 * u);
      // the cable only reaches so far
      const far = Math.hypot(t.x - anchor.x, t.y - anchor.y, z + TAIL * u - anchor.z); const max = L * 0.97;
      if (far > max) { const k = max / far; t.x = anchor.x + (t.x - anchor.x) * k; t.y = anchor.y + (t.y - anchor.y) * k; }
      const gap = Math.hypot(t.x - S.x, t.y - S.y); const near = smooth(span(gap, 120 * u, 22 * u));
      s.near = near;
      spring('x', mix(t.x, S.x, near), 1500, 62, dt); spring('y', mix(t.y, S.y, near), 1500, 62, dt); spring('z', mix(z, 40 * u, near), 700, 42, dt);
      if (gap < 34 * u) s.mode = 'dock';
      const f = 1 - near; const air = span(s.p.y - low(), 0, 60 * u);
      rx = (0.34 * air - clamp(s.v.y / 2600, -0.3, 0.3)) * f; ry = clamp(-s.v.x / 1500, -0.6, 0.6) * f; rz = clamp(-s.v.x / 3600, -0.28, 0.28) * f;
      s.yaw = ry;
    } else if (s.mode === 'dock') {
      const off = Math.hypot(s.p.x - S.x, s.p.y - S.y); s.near = 1;
      spring('x', S.x, 420, 38, dt); spring('y', S.y, 420, 38, dt);
      if (off < 3 * u) { s.v.z -= 9000 * dt; s.p.z += s.v.z * dt; if (s.p.z <= 6 * u) seat(); } else spring('z', 40 * u + Math.min(90, off * 0.5), 300, 32, dt);
      ry = clamp(-s.v.x / 2400, -0.4, 0.4); rx = clamp(off / 900, 0, 0.3);
    } else if (s.mode === 'in' || s.mode === 'pull') {
      s.near = 0; s.p.set(S.x, S.y, s.p.z);
      let dx = 0; let dy = 0;
      if (s.mode === 'pull') {
        dx = s.ptr.x - s.down.x; dy = s.ptr.y - s.down.y; const d = Math.hypot(dx, dy);
        if (d > 52) { s.mode = 'held'; const c = out(s.p.x, s.p.y, 74 * u + 34 * u); s.grab.x = (c.x - s.down.x) * 0.5; s.grab.y = (c.y - s.down.y) * 0.5; s.away = true; pop(); return; }
        ry = clamp(dx / 300, -0.17, 0.17); rx = clamp(-dy / 300, -0.17, 0.17);
      }
      spring('z', 6 * u + Math.min(7, Math.hypot(dx, dy) * 0.13), 900, 34, dt);
    } else {
      s.near = 0;
      s.v.y -= G * dt; const f = s.p.y <= low() + 0.5; const drag = Math.exp(-(f ? 9 : 0.6) * dt); s.v.x *= drag; s.v.z *= drag;
      s.p.addScaledVector(s.v, dt);
      if (s.p.y < low()) { s.p.y = low(); s.v.y = s.v.y < -260 ? -s.v.y * 0.22 : 0; }
      const zt = 30 * u; const zz = zMax - TAIL * u; if (s.p.z < zt) s.p.z = zt; if (s.p.z > zz) { s.p.z = zz; s.v.z = 0; }
      s.p.x = clamp(s.p.x, -w / 2 + 60, w / 2 - 70); ry = s.yaw; rx = f ? 0 : 0.12;
    }
    const k = 1 - Math.exp(-(s.mode === 'dock' ? 20 : 14) * dt); s.r.x += (rx - s.r.x) * k; s.r.y += (ry - s.r.y) * k; s.r.z += (rz - s.r.z) * k;
  };

  const home = () => {
    s.mode = 'rest'; s.near = 0; s.v.set(0, 0, 0); s.yaw = -0.42; s.r.set(0, s.yaw, 0);
    s.p.set(Math.min(S.x + 190 * s.u, w / 2 - 130 * s.u), low(), Math.min(70 * s.u, zMax - TAIL * s.u)); pose();
    L = Math.max(Math.hypot(anchor.x - S.x, S.y - F, zMax) * 1.3, tail.distanceTo(anchor) * 1.45);
  };
  const settle = () => { pose(); lay(); for (let i = 0; i < 200; i += 1) rope(1 / 120); };

  let raf = 0; let last = 0; let seen = true;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!measure()) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!s.pts) { const was = s.mode; home(); if (was === 'in') { s.mode = 'in'; s.p.set(S.x, S.y, 6 * s.u); s.r.set(0, 0, 0); } settle(); }
    // equal small steps: the same feel on 60, 90 or 120 Hz screens
    const n = Math.max(1, Math.ceil(dt * 120)); const d = dt / n;
    if (still && s.mode === 'dock') seat();
    for (let i = 0; i < n; i += 1) { move(d); pose(); rope(d); }
    plug.g.position.copy(s.p); plug.g.quaternion.copy(q); plug.g.scale.setScalar(s.u);
    cable.write(s.pts);
    const live = s.mode === 'in' || s.mode === 'pull' ? 1 : 0; const t = now / 1000;
    s.on += (live - s.on) * (still ? 1 : 1 - Math.exp(-7 * dt)); s.flash *= Math.exp(-3.2 * dt);
    cable.mat.emissiveIntensity = s.on * 1.5; if (!still) cable.flow.offset.x = (t * 0.9) % 1;
    plug.led.color.set(0xb4b4ba).lerp(new THREE.Color(HUE.green), s.on);
    const call = s.mode === 'held' ? 0.35 + (still ? 0 : Math.sin(t * 6) * 0.15) + (s.near || 0) * 0.7 : 0;
    sock.glow.emissiveIntensity = Math.max(call, s.on * 0.8, s.flash * 3);
    const c = out(s.p.x + dir.x * 40 * s.u, s.p.y, s.p.z + 40 * s.u);
    btn.current.style.transform = `translate(${c.x + w / 2}px, ${h / 2 - c.y}px) translate(-50%, -50%)`;
    tip.current.style.transform = `translate(${c.x + w / 2 - 52 * s.u}px, ${h / 2 - c.y}px) translate(-100%, -40%)`;
    tip.current.classList.toggle('off', s.used || s.mode !== 'rest');
    renderer.render(scene, camera);
  };
  const run = (go) => { cancelAnimationFrame(raf); last = 0; if (go && seen && host.classList.contains('show')) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; run(true); }); io.observe(host);

  const local = (ev) => { const a = host.getBoundingClientRect(); return { x: ev.clientX - a.left - w / 2, y: h / 2 - (ev.clientY - a.top) }; };
  const down = (ev) => {
    btn.current.setPointerCapture(ev.pointerId);
    s.ptr = local(ev); s.down = { ...s.ptr }; s.moved = false;
    if (s.mode === 'in') { s.mode = 'pull'; return; }
    const c = out(s.p.x, s.p.y, s.p.z + 34 * s.u); s.grab = { x: c.x - s.ptr.x, y: c.y - s.ptr.y }; s.mode = 'held';
  };
  const drag = (ev) => { if (!s.down) return; s.ptr = local(ev); if (Math.hypot(s.ptr.x - s.down.x, s.ptr.y - s.down.y) > 6) { s.moved = true; s.used = true; } };
  const up = () => {
    if (!s.down) return; s.down = null;
    if (s.mode === 'pull') { s.mode = 'in'; if (!s.moved) eject(); return; }
    if (s.mode !== 'held') return;
    if (!s.moved || Math.hypot(s.p.x - S.x, s.p.y - S.y) < 80 * s.u) { s.mode = 'dock'; return; }
    s.mode = 'rest'; s.v.multiplyScalar(0.6); s.yaw = clamp(s.yaw || (s.p.x > S.x ? -0.3 : 0.3), -0.5, 0.5);
  };
  function eject() { s.mode = 'rest'; s.yaw = -0.35; s.v.set(190, 120, 420); setOn(false); }
  const key = (ev) => { if (ev.key !== 'Enter' && ev.key !== ' ') return; ev.preventDefault(); if (s.mode === 'in') eject(); else s.mode = 'dock'; };
  const b = btn.current;
  const evs = [['pointerdown', down], ['pointermove', drag], ['pointerup', up], ['pointercancel', up], ['keydown', key]];
  evs.forEach(([n, f]) => b.addEventListener(n, f));

  api.current = {
    run,
    dock: () => { if (s.mode === 'rest') { s.used = true; s.mode = 'dock'; } },
    reset: () => { if (s.mode === 'held' || s.mode === 'pull') return; s.mode = 'rest'; s.pts = null; s.used = false; setOn(false); },
  };
  run(true);
  return () => {
    cancelAnimationFrame(raf); io.disconnect(); evs.forEach(([n, f]) => b.removeEventListener(n, f)); api.current = null;
    scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.emissiveMap?.dispose(); o.material.dispose(); } });
    env.dispose(); renderer.dispose(); renderer.domElement.remove();
  };
}

export default function Plug({ show, on, setOn, jack, wall, api }) {
  const host = useRef(null);
  const btn = useRef(null);
  const tip = useRef(null);
  useEffect(() => start({ host: host.current, jack, wall, btn, tip, setOn, api }), [jack, wall, setOn, api]);
  useEffect(() => { api.current?.run?.(show); }, [show, api]);
  return (
    <div className={cx('dpx-plug', show && 'show', on && 'on')} ref={host}>
      <span className="tip" ref={tip} aria-hidden="true">Drag me into the socket<svg viewBox="0 0 60 50"><path d="M4 40C22 48 40 38 44 10M34 18 44 8l9 12" /></svg></span>
      <button type="button" ref={btn} tabIndex={show ? 0 : -1} aria-pressed={on} aria-label={on ? 'Unplug Polarin' : 'Plug Polarin into the screen'} />
    </div>
  );
}
