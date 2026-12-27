import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, ease, mix, span } from '../devportal/shared';

/* The phone behind the 90 days.

   A handset hangs beside Ananya's story on its coiled cord. Every vendor
   call tangles the cord a little more. When Ananya opens Polarin the handset
   drops away and the same cord pulls out into one straight line. World
   units are page pixels: z = 0 is the plane of the page. */

const D = 1400; // camera distance
const N = 1150; // points along the coil
const RAD = 7; // sides of the cord
const TURNS = 74;

/* the path the coil follows; k is the tangle, 0-1, s the pull to straight */
function path(u, k, s, t, w, h, narrow, out) {
  const x0 = narrow ? w * 0.985 : w * 0.8;
  const hx = narrow ? w * 0.9 : w * 0.76;
  const hy = narrow ? h * 0.8 : h * 0.56;
  const e = Math.sin(Math.PI * u) ** 0.8;
  const a = k * e * (narrow ? 0.4 : 1) * Math.min(w, 1500) * 0.1;
  const sway = Math.sin(t * 0.8 + u * 2) * 5 * u;
  let x = mix(x0, hx, u) + sway + a * (Math.sin(u * 19 + 0.6) * 1.05 + Math.sin(u * 31 + 2) * 0.55);
  let y = mix(-60, hy, u) + a * (Math.cos(u * 19 + 0.6) * 1.0 + Math.sin(u * 13) * 0.6);
  let z = a * (Math.sin(u * 25 + 1) * 0.6);
  const ly = narrow ? h * 0.86 : h * 0.84;
  x = mix(x, mix(-80, w + 80, 1 - u), s);
  y = mix(y, ly + Math.sin(u * Math.PI * 3 + t * 1.4) * 5 * (1 - s) * s * 4, s);
  z = mix(z, 0, s);
  out.set(x - w / 2, h / 2 - y, z);
}

function handset() {
  const g = new THREE.Group();
  const body = new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.16 });
  const inner = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.7 });
  /* the handle: an oval section swept along a shallow arc */
  const R = 190;
  const A = 0.62;
  const seg = 48;
  const ring = 24;
  const v = [];
  const ix = [];
  for (let i = 0; i <= seg; i += 1) {
    const q = (i / seg) * 2 - 1;
    const an = q * A;
    const wide = 19 + 9 * Math.abs(q) ** 3;
    const deep = 12 + 5 * Math.abs(q) ** 3;
    for (let j = 0; j <= ring; j += 1) {
      const b = (j / ring) * Math.PI * 2;
      const c = Math.cos(b);
      const sn = Math.sin(b);
      const r = R + deep * Math.sign(c) * Math.abs(c) ** 0.8;
      v.push(Math.cos(an) * r - R, Math.sin(an) * r, wide * Math.sign(sn) * Math.abs(sn) ** 0.8);
      if (i < seg && j < ring) { const o = i * (ring + 1) + j; ix.push(o, o + 1, o + ring + 1, o + 1, o + ring + 2, o + ring + 1); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  body.side = THREE.DoubleSide;
  g.add(new THREE.Mesh(geo, body));
  /* earpiece and mouthpiece */
  const cup = new THREE.LatheGeometry([[0, 20], [24, 20], [31, 17], [34, 10], [34, -4], [37, -9], [37, -15], [33, -19], [27, -20], [0, -18]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
  [-1, 1].forEach((side) => {
    const c = new THREE.Group();
    c.add(new THREE.Mesh(cup, body));
    [[0, 0], ...Array.from({ length: 6 }, (_, i) => [11, i]), ...Array.from({ length: 11 }, (_, i) => [20, i * 0.545])].forEach(([r, i]) => {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1, 10), inner);
      const an = (i / 6) * Math.PI * 2;
      hole.position.set(Math.cos(an) * r, -19.2 + r * 0.03, Math.sin(an) * r);
      c.add(hole);
    });
    const an = side * A * 0.98;
    c.position.set(Math.cos(an) * R - R - 14, Math.sin(an) * R, 0);
    c.rotation.z = -Math.PI / 2 + side * 0.3;
    g.add(c);
  });
  return g;
}

function build(el, readProgress) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return () => {}; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  el.append(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-300, 500, 700);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(40, 1, 100, 4000);
  camera.position.z = D;

  const pos = new Float32Array(N * RAD * 3);
  const nor = new Float32Array(N * RAD * 3);
  const ix = [];
  for (let i = 0; i < N - 1; i += 1) for (let j = 0; j < RAD; j += 1) { const a = i * RAD + j; const b = i * RAD + ((j + 1) % RAD); ix.push(a, b, a + RAD, b, b + RAD, a + RAD); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(ix);
  const cordMat = new THREE.MeshPhysicalMaterial({ color: 0x17171a, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
  const cord = new THREE.Mesh(geo, cordMat);
  cord.frustumCulled = false;
  const phone = handset();
  /* the light that runs along the line once it is straight */
  const glow = new THREE.Mesh(new THREE.CapsuleGeometry(3.4, 90, 6, 12).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0fb57e, transparent: true, toneMapped: false }));
  scene.add(cord, phone, glow);

  const C = Array.from({ length: N }, () => new THREE.Vector3());
  const P = Array.from({ length: N }, () => new THREE.Vector3());
  const T = new THREE.Vector3();
  const U = new THREE.Vector3();
  const V = new THREE.Vector3();
  const O = new THREE.Vector3();
  const frameAlong = (pts, i) => {
    T.copy(pts[Math.min(N - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize();
    U.addScaledVector(T, -U.dot(T));
    if (U.lengthSq() < 1e-6) U.set(0, 0, 1).addScaledVector(T, -T.z);
    U.normalize();
    V.crossVectors(T, U);
  };

  let w = 0;
  let h = 0;
  const size = () => {
    w = el.clientWidth; h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.fov = (2 * Math.atan(h / 2 / D) * 180) / Math.PI;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  let k = 0;
  let s = 0;
  let shake = 0;
  function draw(now) {
    if (!w || !h) return;
    const t = now / 1000;
    const goal = readProgress();
    const was = k;
    k += (goal.tangle - k) * 0.07;
    s += (goal.straight - s) * 0.08;
    shake = shake * 0.95 + Math.abs(k - was) * 3;
    const narrow = w < 900;
    const pull = ease(clamp(s));
    const coil = (narrow ? 6 : 12) * (1 - ease(span(s, 0.1, 0.85)));
    const thick = mix(narrow ? 2.6 : 3.7, 2.2, pull);
    for (let i = 0; i < N; i += 1) path(i / (N - 1), k, pull, t, w, h, narrow, C[i]);
    U.set(0, 0, 1);
    for (let i = 0; i < N; i += 1) {
      const u = i / (N - 1);
      frameAlong(C, i);
      const a = u * TURNS * Math.PI * 2;
      const r = coil * Math.min(1, (1 - u) * 26);
      P[i].copy(C[i]).addScaledVector(U, Math.cos(a) * r).addScaledVector(V, Math.sin(a) * r);
    }
    U.set(0, 0, 1);
    for (let i = 0; i < N; i += 1) {
      frameAlong(P, i);
      for (let j = 0; j < RAD; j += 1) {
        const a = (j / RAD) * Math.PI * 2;
        O.copy(U).multiplyScalar(Math.cos(a)).addScaledVector(V, Math.sin(a));
        const o = (i * RAD + j) * 3;
        nor[o] = O.x; nor[o + 1] = O.y; nor[o + 2] = O.z;
        pos[o] = P[i].x + O.x * thick; pos[o + 1] = P[i].y + O.y * thick; pos[o + 2] = P[i].z + O.z * thick;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;

    const end = C[N - 1];
    const size0 = narrow ? 0.5 : 1;
    const drop = ease(span(s, 0, 0.5));
    phone.visible = drop < 0.999;
    const swing = Math.sin(t * 0.8 + 2) * 0.05 + Math.sin(t * 9) * Math.min(0.12, shake);
    phone.rotation.set(0, -0.62 + Math.sin(t * 0.5) * 0.12, 0.1 + swing + drop * 0.7);
    phone.scale.setScalar(size0);
    /* the cord meets the mouthpiece, so the handset hangs below that point */
    const hx = drop > 0 ? (narrow ? w * 0.9 : w * 0.76) - w / 2 : end.x;
    const hy = drop > 0 ? h / 2 - (narrow ? h * 0.8 : h * 0.56) : end.y;
    phone.position.set(hx + 14 * size0, hy - 122 * size0 - drop * h, 0);

    const lit = span(s, 0.9, 0.99);
    glow.visible = lit > 0;
    glow.material.opacity = lit;
    glow.position.set(((t * 0.22) % 1) * (w + 300) - w / 2 - 150, h / 2 - (narrow ? h * 0.86 : h * 0.84), 4);
    renderer.render(scene, camera);
  }

  let raf = 0;
  const loop = (now) => { draw(now); raf = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(size);
  ro.observe(el);
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(loop); });
  io.observe(el);
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    env.dispose(); pm.dispose(); renderer.dispose(); renderer.domElement.remove();
  };
}

/* sits behind the two scenes it is given: the 90 days, then Polarin */
export default function Cord() {
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const el = ref.current;
    const wrap = el.closest('.cpx-call');
    const [days, bet] = [wrap.querySelector('.cjx'), wrap.querySelector('.bet-oscn')];
    const along = (n) => { const r = n.getBoundingClientRect(); const v = window.innerHeight; return clamp((64 - r.top) / Math.max(1, r.height - v * 0.8)); };
    return build(el, () => {
      const p = along(days);
      const q = along(bet);
      /* four opening beats, then nine steps; the bet reveals "opens Polarin" on its fourth */
      return { tangle: Math.floor(span(p, 4 / 13, 1) * 9 + 0.001) / 9, straight: q > 3 / 7 ? 1 : 0 };
    });
  }, []);
  return <div className="cpx-cord" aria-hidden="true"><div className="cpx-gl" ref={ref} /></div>;
}
