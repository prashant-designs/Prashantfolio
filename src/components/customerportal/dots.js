import data from './dots.json';

/* Land as dots, from Natural Earth. globe: lon/lat pairs evenly spread over
   the sphere, India's first. map: the same land on a flat grid of rows,
   'i' for India, '.' for everywhere else. */

export const MAP = data.map;
export const INDIA_COUNT = data.india;

const RAD = Math.PI / 180;

/* longitude 0 faces the camera (+z), north is +y */
export function onSphere(lon, lat, r = 1) {
  const c = Math.cos(lat * RAD) * r;
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD) * r, c * Math.cos(lon * RAD)];
}

export function globePositions() {
  const bytes = Uint8Array.from(atob(data.globe), (c) => c.charCodeAt(0));
  const ll = new Int16Array(bytes.buffer);
  const out = new Float32Array((ll.length / 2) * 3);
  for (let i = 0; i < ll.length / 2; i += 1) out.set(onSphere(ll[i * 2] / 100, ll[i * 2 + 1] / 100), i * 3);
  return out;
}
