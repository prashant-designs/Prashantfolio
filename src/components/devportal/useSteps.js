import { useEffect } from 'react';

/* Presenting: the arrow keys, and the page keys a slide clicker sends, move
   through the story one point at a time: each heading, each beat of a pinned
   scene, each graphic. */

const STOPS = '.dpx-hero, .dpx-index, .dpx-head, .dpx-scene, .dpx-req, .dpx-field, .dpx-stream, .dpx-echo, .dpx-chan, .dpx-draft, .dpx-env, .dpx-stitch, .dpx-end';
const KEYS = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 };

function stops(root, panel) {
  const view = panel.clientHeight;
  const zero = panel.getBoundingClientRect().top - panel.scrollTop;
  const out = [];
  root.querySelectorAll(STOPS).forEach((el) => {
    const top = el.getBoundingClientRect().top - zero;
    const h = el.offsetHeight;
    if (el.matches('.dpx-scene')) {
      const n = el.querySelectorAll('.beat').length;
      for (let i = 0; i < n; i++) out.push(top + ((i + 0.52) / n) * (h - view));
    } else if (el.matches('.dpx-head')) out.push(top + parseFloat(getComputedStyle(el).paddingTop) - view * 0.2);
    else if (el.matches('.dpx-stitch')) out.push(top + h - view * 0.97);
    else if (el.matches('.dpx-hero, .dpx-end')) out.push(top);
    else if (h <= view) out.push(top - (view - h) / 2);
    else for (let y = 0; y < h - view * 0.35; y += view * 0.7) out.push(top - 40 + Math.min(y, h - view + 80));
  });
  const max = panel.scrollHeight - view;
  return out.map((y) => Math.round(Math.min(max, Math.max(0, y)))).sort((a, b) => a - b).filter((y, i, a) => !i || y - a[i - 1] > 90);
}

export default function useSteps(ref) {
  useEffect(() => {
    const panel = ref.current?.closest('.ovl-panel');
    if (!panel) return undefined;
    let aim = null; /* where a press is already taking us */
    const settle = () => { aim = null; };
    const onKey = (e) => {
      const dir = KEYS[e.key];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest?.('input, .dpx-plug')) return;
      e.preventDefault();
      const all = stops(ref.current, panel);
      const from = aim ?? panel.scrollTop;
      const to = dir > 0 ? all.find((y) => y > from + 4) : all.findLast((y) => y < from - 4);
      if (to === undefined) return;
      aim = to;
      panel.scrollTo({ top: to, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    window.addEventListener('keydown', onKey);
    panel.addEventListener('wheel', settle, { passive: true });
    panel.addEventListener('pointerdown', settle);
    panel.addEventListener('scrollend', settle);
    return () => {
      window.removeEventListener('keydown', onKey);
      panel.removeEventListener('wheel', settle); panel.removeEventListener('pointerdown', settle); panel.removeEventListener('scrollend', settle);
    };
  }, [ref]);
}
