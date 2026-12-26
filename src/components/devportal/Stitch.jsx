import { useLayoutEffect, useRef, useState } from 'react';
import useScene from '../../story/useScene';

/* What joins one chapter to the next: the cable from the first chapter
   carries on down the page. It runs through a coupler named after what was
   just finished, and into the port the next chapter starts from. */

export default function Stitch({ made, children }) {
  const [ref] = useScene({ range: 'view' });
  const box = useRef(null);
  const joint = useRef(null);
  const port = useRef(null);
  const [d, setD] = useState('');

  useLayoutEffect(() => {
    const measure = () => {
      const b = box.current.getBoundingClientRect();
      const j = joint.current.getBoundingClientRect();
      const q = port.current.getBoundingClientRect();
      const w = b.width; const y = j.top + j.height / 2 - b.top; const l = j.left - b.left; const r = j.right - b.left;
      const x = q.left + q.width / 2 - b.left; const h = q.top + 6 - b.top;
      const run = Math.max(60, (w - r) * 0.55); const drop = h - y;
      setD(`M${w + 24} ${Math.max(10, y - 130)}C${w - run * 0.5} ${Math.max(10, y - 130)} ${r + run} ${y} ${r - 4} ${y}L${l + 4} ${y}C${l - Math.min(170, l * 0.4)} ${y} ${l - 10} ${y + drop * 0.62} ${(l + x) / 2 + 10} ${y + drop * 0.6}S${x} ${y + drop * 0.52} ${x} ${h}`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="dpx-stitch" ref={ref}>
      <div className="run" ref={box}>
        <svg aria-hidden="true">{['sh', 'c1', 'c2', 'c3', 'go'].map((c) => <path key={c} className={c} d={d} pathLength="1000" />)}</svg>
        <div className="w">
          <p>{children}</p>
          <span className="joint" ref={joint}>{made}</span>
          <i className="port" ref={port} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
