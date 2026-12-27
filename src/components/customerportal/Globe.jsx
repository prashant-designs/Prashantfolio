import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ease, mix, span } from '../devportal/shared';
import { INDIA_COUNT, globePositions, onSphere } from './dots';

/* The dotted earth that opens and closes the story.

   It is drawn from a single number, progress (0-1, read from the ref every
   frame). In the opening the globe turns to India and closes in on Mumbai,
   where connections set off and never arrive. At the end the same routes
   are lit. Loaded on its own, after the page. */

const MUMBAI = [72.88, 19.08];
const CITIES = [[77.4, 28.5], [80.27, 13.08], [78.48, 17.38], [77.59, 12.97], [88.36, 22.57], [103.82, 1.35]];
const LIT = 0x27d3a2;

const dotVert = `
  uniform float uSize; uniform float uIndia; attribute float home; varying float vA; varying float vHome;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * position);
    float face = dot(n, normalize(-mv.xyz));
    vHome = home;
    vA = smoothstep(0.02, 0.55, face) * mix(0.34, 1.0, home * uIndia) ;
    gl_PointSize = uSize / -mv.z * mix(1.0, 1.35, home * uIndia);
    gl_Position = projectionMatrix * mv;
  }`;
const dotFrag = `
  varying float vA; varying float vHome;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.36, d) * vA;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(1.0), a);
  }`;
const arcVert = 'varying float vT; void main() { vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const arcFrag = `
  uniform float uHead; uniform float uRun; uniform float uAlpha; uniform float uDash; uniform vec3 uColor; varying float vT;
  void main() {
    if (vT > uHead) discard;
    float dash = mix(1.0, step(0.5, fract(vT * 22.0)), uDash);
    float run = smoothstep(0.16, 0.0, fract(uRun - vT)) * (1.0 - uDash);
    vec3 c = mix(uColor, vec3(1.0), run * 0.85);
    gl_FragColor = vec4(c, (0.5 + run * 0.5) * dash * uAlpha);
  }`;

function arc(a, b) {
  const p = new THREE.Vector3(...onSphere(...a));
  const q = new THREE.Vector3(...onSphere(...b));
  const lift = 1 + p.distanceTo(q) * 0.42;
  const pts = Array.from({ length: 33 }, (_, i) => {
    const t = i / 32;
    return p.clone().lerp(q, t).normalize().multiplyScalar(1.002 + (lift - 1) * Math.sin(Math.PI * t));
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0022, 6);
}

function build(el, progress, closing) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return () => {}; }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  el.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 20);
  const world = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.add(world);
  scene.add(tilt);

  const pos = globePositions();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('home', new THREE.BufferAttribute(Float32Array.from({ length: pos.length / 3 }, (_, i) => (i < INDIA_COUNT ? 1 : 0)), 1));
  const dots = new THREE.ShaderMaterial({ uniforms: { uSize: { value: 10 }, uIndia: { value: 0 } }, vertexShader: dotVert, fragmentShader: dotFrag, transparent: true, depthWrite: false });
  /* a dark core hides the far side and catches a little light at the edge */
  const core = new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main() { float rim = pow(1.0 - max(dot(vN, vV), 0.0), 3.2); float key = max(dot(vN, normalize(vec3(-0.6, 0.7, 0.5))), 0.0); gl_FragColor = vec4(vec3(0.035, 0.037, 0.043) + key * 0.05 + rim * vec3(0.20, 0.23, 0.28) * (0.35 + key), 1.0); }',
  });
  world.add(new THREE.Mesh(new THREE.SphereGeometry(0.995, 96, 64), core), new THREE.Points(geo, dots));

  const arcs = CITIES.map((c) => {
    const m = new THREE.ShaderMaterial({ uniforms: { uHead: { value: 0 }, uRun: { value: 0 }, uAlpha: { value: 1 }, uDash: { value: closing ? 0 : 1 }, uColor: { value: new THREE.Color(closing ? LIT : 0xffffff) } }, vertexShader: arcVert, fragmentShader: arcFrag, transparent: true, depthWrite: false });
    world.add(new THREE.Mesh(arc(MUMBAI, c), m));
    return m;
  });
  const flat = (r0, r1, color, at) => {
    const m = new THREE.Mesh(r0 ? new THREE.RingGeometry(r0, r1, 48) : new THREE.CircleGeometry(r1, 32), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.position.set(...onSphere(...at, 1.004));
    m.lookAt(m.position.clone().multiplyScalar(2));
    world.add(m);
    return m;
  };
  const home = flat(0, 0.0085, LIT, MUMBAI);
  const ping = flat(0.9, 1, LIT, MUMBAI);
  const ends = closing ? CITIES.map((c) => flat(0, 0.0055, 0xffffff, c)) : [];

  const size = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (still) frame(0);
  };

  let shown = 0;
  function frame(now) {
    const t = now / 1000;
    const p = still ? 0.8 : progress.current;
    const narrow = el.clientWidth < 760;
    const turn = closing ? 1 : ease(span(p, 0.02, 0.62));
    const near = closing ? 0.34 : ease(span(p, 0.12, 0.7));
    const lon = closing ? 84 - 16 * p : mix(-32, 76, turn);
    const lat = closing ? 13 : mix(8, 18, turn);
    world.rotation.y = -(lon + (still ? 0 : Math.sin(t * 0.2) * 1.2)) * (Math.PI / 180);
    tilt.rotation.x = lat * (Math.PI / 180);
    camera.position.z = mix(narrow ? 5.4 : 4.1, narrow ? 3.1 : 2.45, near);
    /* the words sit on the left (on top, on a phone), so the earth moves over */
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (narrow) camera.setViewOffset(w, h, 0, h * (closing ? -0.2 : -0.16), w, h);
    else camera.setViewOffset(w, h, -w * (closing ? 0.27 : mix(0.2, 0.25, near)), 0, w, h);
    dots.uniforms.uSize.value = dpr * h * mix(0.0175, 0.0135, near) * (narrow ? 0.8 : 1);
    dots.uniforms.uIndia.value = closing ? 1 : span(p, 0.28, 0.5);

    const mark = closing ? 1 : span(p, 0.42, 0.52);
    home.scale.setScalar(Math.max(0.001, mark));
    const pulse = still ? 0.5 : (t * 0.55) % 1;
    ping.scale.setScalar(0.008 + pulse * 0.045);
    ping.material.opacity = (1 - pulse) * 0.8 * mark;
    shown = closing ? span(p, 0.18, 0.5) : span(p, 0.6, 0.8);
    arcs.forEach((m, i) => {
      const go = ease(span(shown, i * 0.09, i * 0.09 + 0.5));
      m.uniforms.uHead.value = closing ? go : go * (0.5 + (i % 3) * 0.12);
      m.uniforms.uAlpha.value = closing ? 1 : 0.75;
      m.uniforms.uRun.value = still ? 0.6 : t * 0.32 + i * 0.37;
      if (ends[i]) ends[i].scale.setScalar(Math.max(0.001, span(go, 0.9, 1)));
    });
    renderer.render(scene, camera);
  }

  let raf = 0;
  const loop = (now) => { frame(now); raf = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(size);
  ro.observe(el);
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting && !still) raf = requestAnimationFrame(loop);
  });
  io.observe(el);
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    renderer.dispose(); renderer.domElement.remove();
  };
}

export default function Globe({ progress, closing = false }) {
  const ref = useRef(null);
  useEffect(() => build(ref.current, progress, closing), [progress, closing]);
  return <div className="cpx-gl" ref={ref} aria-hidden="true" />;
}
