import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, ease, HUE } from './shared';

/* The network the page opens on. White models under one soft light; the only
   colour is the traffic. Loaded on its own, after the page. */

const WHITE = 0xffffff;

function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

/* renderer, camera, light, sizing and the on-screen-only loop */
function mount(el, { fov = 28, setup, frame }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { el.classList.add('no-gl'); return () => {}; }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  el.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9dbe2, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(-9, 16, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 });
  scene.add(sun);

  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  const world = setup({ scene, camera, still, el });
  const size = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (still) step(performance.now());
  };
  let raf = 0;
  let last = 0;
  function step(now) {
    const t = now / 1000;
    const dt = Math.min(0.05, t - last || 0);
    last = t;
    ptr.sx += (ptr.x - ptr.sx) * 0.05;
    ptr.sy += (ptr.y - ptr.sy) * 0.05;
    frame({ world, camera, t: still ? 4 : t, dt, ptr, w: el.clientWidth, h: el.clientHeight, still });
    renderer.render(scene, camera);
  }
  const loop = (now) => { step(now); raf = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(size);
  ro.observe(el);
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(loop); }, { rootMargin: '60px' });
  io.observe(el);
  const move = (e) => {
    const r = el.getBoundingClientRect();
    ptr.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    ptr.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  };
  if (!still) window.addEventListener('pointermove', move, { passive: true });
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move);
    scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
    renderer.dispose(); renderer.domElement.remove();
  };
}

const matte = (color, rough = 0.75) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const box = (w, h, d, mat, r = 0.08) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.01, w / 2.01)), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

/* HTML labels pinned to points in the scene, kept inside its edges */
const half = new WeakMap();
function pin(node, v, camera, w, h) {
  const p = v.clone().project(camera);
  if (!half.has(node)) half.set(node, node.offsetWidth / 2 + 10);
  const x = Math.min(w - half.get(node), Math.max(half.get(node), ((p.x + 1) / 2) * w));
  node.style.transform = `translate(-50%, -100%) translate(${x}px, ${((1 - p.y) / 2) * h}px)`;
}

/* light travelling along a right-angled route: a head and a fading tail */
function makeTraffic(scene, routes, per, y) {
  const TAIL = 14;
  const geo = new THREE.BoxGeometry(0.13, 0.07, 0.13);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ toneMapped: false }), routes.length * per * TAIL);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const lanes = routes.map((r) => {
    const pts = r.pts.map(([x, z]) => new THREE.Vector2(x, z));
    const seg = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
    return { pts, seg, len: seg.reduce((a, b) => a + b, 0), col: new THREE.Color(r.col) };
  });
  const at = (l, d) => {
    let i = 0; let q = d;
    while (i < l.seg.length - 1 && q > l.seg[i]) { q -= l.seg[i]; i += 1; }
    return l.pts[i].clone().lerp(l.pts[i + 1], clamp(q / l.seg[i]));
  };
  const o = new THREE.Object3D();
  const white = new THREE.Color(WHITE);
  const c = new THREE.Color();
  return (t) => {
    let n = 0;
    lanes.forEach((l, li) => {
      for (let k = 0; k < per; k += 1) {
        const head = ((t * 2.6 + (k / per) * l.len + li * 1.7) % l.len);
        for (let j = 0; j < TAIL; j += 1) {
          const d = head - j * 0.115;
          const p = at(l, Math.max(0, d));
          o.position.set(p.x, y, p.y);
          o.scale.setScalar(d < 0 ? 0.0001 : 1 - (j / TAIL) * 0.55);
          o.updateMatrix();
          mesh.setMatrixAt(n, o.matrix);
          mesh.setColorAt(n, c.copy(l.col).lerp(white, (j / TAIL) * 0.85));
          n += 1;
        }
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  };
}

/* ---------- the network ---------- */
const TOWERS = [
  { t: 'Monitoring', x: -8, z: -4, col: HUE.blue, via: [[-8, -2], [-3, -2], [-3, 0], [0, 0]] },
  { t: 'Automation', x: 5, z: -8, col: HUE.orange, via: [[2, -8], [2, -3], [0, -3], [0, 0]] },
  { t: 'Finance', x: 8, z: 3, col: HUE.violet, via: [[8, 1], [4, 1], [4, 0], [0, 0]] },
  { t: 'Ticketing', x: -4, z: 7, col: HUE.green, via: [[-1, 7], [-1, 4], [0, 4], [0, 0]] },
];

export function NetworkWorld() {
  const ref = useRef(null);
  const tags = useRef([]);
  useEffect(() => mount(ref.current, {
    fov: 26,
    setup({ scene }) {
      scene.fog = new THREE.Fog(WHITE, 27, 43);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), matte(0xf4f4f6, 1));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
      scene.add(floor);

      const routes = TOWERS.map((w) => ({ col: w.col, pts: [[w.x, w.z], ...w.via] }));
      const near = (x, z) => routes.some((r) => r.pts.slice(1).some(([bx, bz], i) => {
        const [ax, az] = r.pts[i];
        return x > Math.min(ax, bx) - 0.75 && x < Math.max(ax, bx) + 0.75 && z > Math.min(az, bz) - 0.75 && z < Math.max(az, bz) + 0.75;
      }));
      // channels the traffic runs in
      routes.forEach((r) => r.pts.slice(1).forEach(([bx, bz], i) => {
        const [ax, az] = r.pts[i];
        const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(bx - ax) + 0.34, 0.05, Math.abs(bz - az) + 0.34), matte(0xdcdde2, 1));
        m.position.set((ax + bx) / 2, 0.02, (az + bz) / 2); m.receiveShadow = true;
        scene.add(m);
      }));
      // the city: two box shapes, instanced
      const rnd = rng(11);
      const spots = [];
      for (let x = -15; x <= 15; x += 1) {
        for (let z = -15; z <= 15; z += 1) {
          if (Math.hypot(x, z) < 2.3 || near(x, z) || TOWERS.some((w) => Math.hypot(w.x - x, w.z - z) < 1.5) || rnd() < 0.12) continue;
          const far = Math.hypot(x, z) / 15;
          spots.push({ x, z, h: 0.16 + rnd() ** 3 * (0.6 + far * 2.6), dark: rnd() < 0.05, w: 0.72 + rnd() * 0.16 });
        }
      }
      const city = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.07), matte(WHITE), spots.length);
      city.castShadow = true; city.receiveShadow = true;
      const o = new THREE.Object3D();
      spots.forEach((s, i) => city.setColorAt(i, new THREE.Color(s.dark ? 0x1d1d1f : rnd() < 0.25 ? 0xe9e9ee : 0xffffff)));
      scene.add(city);
      // each customer tool: a stepped tower with a lit band
      TOWERS.forEach((w) => {
        const g = new THREE.Group();
        const a = box(1.5, 0.5, 1.5, matte(WHITE)); a.position.y = 0.25;
        const b = box(1.1, 1.5, 1.1, matte(0x1d1d1f, 0.45)); b.position.y = 1.2;
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.09, 1.13), new THREE.MeshBasicMaterial({ color: w.col })); band.position.y = 1.55;
        g.add(a, b, band); g.position.set(w.x, 0, w.z); scene.add(g);
      });
      // Polarin in the middle
      const core = new THREE.Group();
      [[3, 0.4, WHITE], [2.4, 0.5, 0xf0f0f3], [1.8, 0.9, 0x1d1d1f]].reduce((y, [s, h, c]) => {
        const m = box(s, h, s, matte(c, c === 0x1d1d1f ? 0.35 : 0.8), 0.12); m.position.y = y + h / 2; core.add(m); return y + h;
      }, 0);
      const rings = TOWERS.map((w, i) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.83, 0.05, 1.83), new THREE.MeshBasicMaterial({ color: w.col })); m.position.y = 1.08 + i * 0.16; core.add(m); return m;
      });
      scene.add(core);
      return { city, spots, o, rings, traffic: makeTraffic(scene, routes, 3, 0.1) };
    },
    frame({ world, camera, t, ptr, w, h, still }) {
      const rise = still ? 1 : clamp((performance.now() - (world.t0 ??= performance.now())) / 1900);
      if (!world.settled) {
        world.spots.forEach((s, i) => {
          const k = ease(clamp(rise * 1.7 - (Math.hypot(s.x, s.z) / 21) * 0.7));
          world.o.position.set(s.x, (s.h * k) / 2, s.z);
          world.o.scale.set(s.w, Math.max(0.001, s.h * k), s.w);
          world.o.updateMatrix(); world.city.setMatrixAt(i, world.o.matrix);
        });
        world.city.instanceMatrix.needsUpdate = true;
        world.settled = rise >= 1;
      }
      world.traffic(t);
      world.rings.forEach((r, i) => { const s = 1 + Math.max(0, Math.sin(t * 2.2 - i * 1.4)) * 0.035; r.scale.set(s, 1, s); });
      const a = 0.72 + ptr.sx * 0.28 + Math.sin(t * 0.12) * 0.06;
      const dist = w < 700 ? 33 : 25;
      camera.position.set(Math.sin(a) * dist * 0.8, dist * (0.62 - ptr.sy * 0.1), Math.cos(a) * dist * 0.8);
      camera.lookAt(0, 0.2, 0);
      TOWERS.forEach((q, i) => pin(tags.current[i], new THREE.Vector3(q.x, 2.4, q.z), camera, w, h));
      pin(tags.current[4], new THREE.Vector3(0, 2.4, 0), camera, w, h);
    },
  }), []);
  return (
    <div className="dpx-gl" ref={ref} aria-hidden="true">
      {[...TOWERS.map((w) => w.t), 'Polarin'].map((t, i) => <span className={i === 4 ? 'tag core' : 'tag'} key={t} ref={(n) => { tags.current[i] = n; }}>{t}</span>)}
    </div>
  );
}
