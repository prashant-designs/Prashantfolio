import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './roles.css';

/* The hero headline cycles through the three jobs, each shown the way that
   job is actually done:
     designer  - a design-tool selection draws around the words, handles,
                 a size label and a cursor click; outline type fills in
     manager   - a status pill moves To do > In progress > Shipped while a
                 progress line fills under the words
     frontend  - the words are typed as code, then render as the headline
   Each role plays for PLAY ms and the loop never stops. It renders as an h1
   by default; pass `as` to use it under another headline. Screen readers get
   one plain sentence; with reduced motion the roles are simply listed. */

const ROLES = ['designer', 'manager', 'frontend'];
const PLAY = 5200;

const reduced = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Designer() {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    if (ref.current) setSize([Math.round(ref.current.offsetWidth), Math.round(ref.current.offsetHeight)]);
  }, []);
  return (
    <span className="rc-role rc-designer">
      <span className="rc-word" ref={ref}>Product designer.</span>
      <span className="rc-frame" />
      <i className="rc-h tl" /><i className="rc-h tr" /><i className="rc-h bl" /><i className="rc-h br" />
      {size ? <span className="rc-size">{size[0]} × {size[1]}</span> : null}
      <svg className="rc-cursor" viewBox="0 0 24 24" width="26" height="26">
        <path d="M4 2l15 9-6.5 1.6L9.6 19z" fill="#1D1D1F" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Manager() {
  return (
    <span className="rc-role rc-manager">
      <span className="rc-status" aria-hidden="true">
        <span className="s1">To do</span>
        <span className="s2">In progress</span>
        <span className="s3">Shipped</span>
      </span>
      <span className="rc-word">Product manager.</span>
      <span className="rc-progress"><span /></span>
    </span>
  );
}

const CODE = '<Role>Frontend developer</Role>';

function Frontend() {
  return (
    <span className="rc-role rc-frontend">
      <span className="rc-code" style={{ '--n': CODE.length }}>
        <span className="rc-typed">{CODE}</span>
        <span className="rc-caret" />
      </span>
      <span className="rc-word">Frontend developer.</span>
    </span>
  );
}

const VIEWS = { designer: Designer, manager: Manager, frontend: Frontend };

export default function RoleCycler({ as: Tag = 'h1', className = '', style }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % ROLES.length), PLAY);
    return () => clearInterval(t);
  }, []);

  if (reduced) {
    return (
      <Tag className={`st-display rc-static ${className}`} style={style}>
        Product designer.<br />Product manager.<br />Frontend developer.
      </Tag>
    );
  }

  const View = VIEWS[ROLES[i]];
  return (
    <Tag className={`st-display rc ${className}`} style={style}>
      <span className="rc-sr">Product designer, product manager and frontend developer.</span>
      <span className="rc-stage" aria-hidden="true">
        <View key={i} />
      </span>
      <span className="rc-dots" aria-hidden="true">
        {ROLES.map((r, n) => <i key={r} className={n === i ? 'on' : undefined} />)}
      </span>
    </Tag>
  );
}
