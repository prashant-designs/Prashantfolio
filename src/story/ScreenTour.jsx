import { useEffect, useRef, useState } from 'react';
import useScene from './useScene';
import IMG_SIZES from '../img-sizes.json';
import { Anatomy, Walkthrough } from './StoryKit';

/* A pinned scene that walks through real screens as the page scrolls.

   Each screen is shown whole first, then every explanation is one beat: the
   camera glides to the part being explained and the rest fades back. Between
   screens, the next one slides up over the last. A step with panel: true is a side panel: it slides
   in from the right over the previous screen, as it does in the product, and
   its content scrolls.

   Positions come straight from the scroll (useScene eases them), so it runs
   backwards too. Under reduced motion the same content is shown still. */

const prefersStill = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const WHOLE = { left: 0, top: 0, width: 100, height: 100 };
const sizeOf = (src) => IMG_SIZES[src] || [1600, 1000];

/* how tall the view is: the screen itself, never a taller frame around it.
   On a phone it grows to a square for the close-ups, which need the room */
function tall(step, box, vw, slot) {
  const [iw, ih] = sizeOf(step.src);
  return box !== WHOLE && vw < slot * 1.3 ? slot : Math.min(slot, (vw * ih) / iw);
}

/* how a layer sits in the view so that box is comfortably framed */
function shot(step, box, vw, vh) {
  const [iw, ih] = sizeOf(step.src);
  const w = step.panel ? Math.min(vw * 0.88, Math.max(vw * 0.5, 320)) : vw;
  const h = (w * ih) / iw;
  if (box === WHOLE) return { z: 1, w, x: 0, y: Math.max(0, (vh - h) / 2) };
  const bw = (box.width / 100) * w;
  const bh = (box.height / 100) * h;
  const fill = Math.max(1, vh / h);
  /* the screens are saved at twice their design size. Zoom to about the design
     size, so they stay sharp on high-density displays */
  const most = Math.max(fill, clamp((1.12 * iw) / 2 / w, 1.25, 2.4));
  const z = step.panel ? 1 : clamp(Math.min((vw * 0.86) / bw, (vh * 0.78) / bh), fill, most);
  const cx = ((box.left + box.width / 2) / 100) * w * z;
  const cy = ((box.top + box.height / 2) / 100) * h * z;
  return {
    z,
    w,
    x: step.panel ? vw - w : clamp(vw / 2 - cx, vw - w * z, 0),
    y: clamp(vh / 2 - cy, vh - h * z, 0),
  };
}

function Tour({ label, steps, tabs }) {
  const beats = steps.flatMap((s, si) => [
    ...(s.panel ? [] : [{ si, ii: -1, box: WHOLE }]),
    ...s.items.map((it, ii) => ({ si, ii, box: it.box })),
  ]);
  const find = (si, ii) => beats.findIndex((b) => b.si === si && (ii === undefined || b.ii === ii));
  const view = useRef(null);
  const layers = useRef([]);
  const spots = useRef([]);
  const [near, setNear] = useState(false);

  const [ref, beat] = useScene({
    steps: beats.length,
    onFrame: (p) => {
      const el = view.current;
      if (!el) return;
      const vw = el.parentNode.clientWidth;
      const slot = el.parentNode.clientHeight;
      const at = clamp(p * beats.length - 0.5, 0, beats.length - 1);
      const i = Math.floor(at);
      const a = beats[i];
      const b = beats[Math.min(i + 1, beats.length - 1)];
      /* rest on each beat, travel in the middle */
      const f = smooth(clamp((at - i - 0.25) / 0.5));
      const swap = a.si !== b.si;
      /* a side panel opens over the screen before it, at that screen's height */
      const base = (beat) => tall(steps[beat.si].panel ? steps[beat.si - 1] : steps[beat.si], beat.box, vw, slot);
      const ha = base(a);
      const hb = base(b);
      const vh = mix(ha, hb, f);
      el.style.height = `${vh.toFixed(2)}px`;

      steps.forEach((s, si) => {
        const layer = layers.current[si];
        const spot = spots.current[si];
        const under = steps[si + 1]?.panel && (b.si === si + 1 || a.si === si + 1);
        const shown = si === a.si || si === b.si || under;
        layer.style.visibility = shown ? 'visible' : 'hidden';
        if (!shown) return;

        const from = a.si === si ? a.box : b.si === si ? b.box : s.items.at(-1).box;
        const to = b.si === si ? b.box : from;
        const A = shot(s, from, vw, si === a.si || under ? ha : hb);
        const B = shot(s, to, vw, si === b.si || under ? hb : ha);
        let x = mix(A.x, B.x, f);
        let y = mix(A.y, B.y, f);
        let light = mix(from === WHOLE ? 0 : 1, to === WHOLE ? 0 : 1, f);
        let shade = 0;
        if (swap && si === b.si) {
          if (s.panel) x += (1 - f) * (A.w + 40);
          else y += (1 - f) * (vh + 40);
        } else if (under) {
          shade = a.si === si ? f : 1;
          light *= 1 - shade;
        } else if (swap && si === a.si) {
          y -= f * vh * 0.12;
          shade = f * 0.5;
        }
        /* gone by the time the next one lands: on a phone a whole screen
           doesn't cover the view, and this would show behind it */
        layer.style.opacity = swap && si === a.si && !under ? clamp((1 - f) / 0.3) : 1;
        layer.style.width = `${A.w}px`;
        layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${mix(A.z, B.z, f).toFixed(4)})`;
        layer.style.setProperty('--z', mix(A.z, B.z, f).toFixed(3));
        layer.style.setProperty('--shade', shade.toFixed(3));
        ['left', 'top', 'width', 'height'].forEach((k) => { spot.style[k] = `${mix(from[k], to[k], f)}%`; });
        spot.style.opacity = light;
      });
    },
  });

  /* fetch the screens shortly before the scene arrives, all together */
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); io.disconnect(); }
    }, { root: el.closest('.ovl-panel'), rootMargin: '150% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  const jump = (n) => {
    const el = ref.current;
    const panel = el.closest('.ovl-panel');
    const top = el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
    panel.scrollTo({ top: top + ((n + 0.5) / beats.length) * (el.offsetHeight - panel.clientHeight), behavior: 'smooth' });
  };

  const now = beats[beat];
  return (
    <div className="dps-tour" ref={ref} style={{ '--beats': beats.length }} role="group" aria-label={label}>
      <div className="dps-tour-stage">
        {tabs ? (
          <div className="dps-walk-tabs dps-tour-tabs">
            {steps.map((s, si) => (
              <button type="button" key={s.step} aria-current={si === now.si ? 'step' : undefined} onClick={() => jump(find(si))}>
                <i>{si + 1}</i><span>{s.step}</span>
              </button>
            ))}
          </div>
        ) : null}
        <div className="dps-tour-text">
          {steps.map((s, si) => (
            <div className={`dps-tour-step${si === now.si ? ' on' : ''}${si === now.si && now.ii < 0 ? ' whole' : ''}`} key={s.src} inert={si !== now.si}>
              {s.t ? <h4>{s.t}</h4> : null}
              {s.p ? <p className="lede">{s.p}</p> : null}
              <ol>
                {s.items.map((it, ii) => {
                  const on = si === now.si && ii === now.ii;
                  return (
                    <li key={it.t} className={on ? 'on' : undefined}>
                      <button type="button" aria-current={on ? 'true' : undefined} onClick={() => jump(find(si, ii))}>{it.t}</button>
                      <div><p>{it.p}</p></div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
        <div className="dps-tour-slot">
          <div className="dps-tour-view" ref={view}>
            {steps.map((s, si) => {
              const [w, h] = sizeOf(s.src);
              return (
                <div className="dps-tour-layer" key={s.src} ref={(el) => { layers.current[si] = el; }}>
                  <img src={s.src} alt={s.alt} width={w} height={h} loading={near ? 'eager' : 'lazy'} />
                  <span className="spot" ref={(el) => { spots.current[si] = el; }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ScreenTour({ label, steps, tabs = false }) {
  if (!prefersStill) return <Tour label={label} steps={steps} tabs={tabs} />;
  if (tabs) return <Walkthrough label={label} steps={steps} />;
  return steps.map((s) => <Anatomy key={s.src} src={s.src} alt={s.alt} items={s.items} narrow={s.panel} />);
}
