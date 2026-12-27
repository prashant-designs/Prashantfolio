import { useId, useRef, useState } from 'react';
import IMG_SIZES from '../img-sizes.json';

/* Shared pieces for the case studies written as one continuous story
   (Developer Portal, Knowledge Base, Customer Portal, Invoice). Styles live
   in story.css under .dps. */

/* a handwritten note with a small drawn arrow, placed around a screen.
   x / y are positions relative to the screen; point is the way the arrow
   faces - left for notes sitting right of what they describe, right for
   notes sitting left of it. Hidden below 1100px, where screens run full width. */
export function Note({ x, y, point = 'left', w = 190, children }) {
  return (
    <span className="dps-note" style={{ left: x, top: y, width: w }}>
      {point === 'left' && <Arrow />}
      <span>{children}</span>
      {point === 'right' && <Arrow flip />}
    </span>
  );
}

function Arrow({ flip }) {
  return (
    <svg className={`dps-arrow${flip ? ' flip' : ''}`} viewBox="0 0 60 30" aria-hidden="true">
      <path d="M58 22C40 26 20 22 6 8" />
      <path d="M4 18L5 7l11 1" />
    </svg>
  );
}

/* a screenshot in a plain browser frame. width/height come from
   img-sizes.json so the frame holds its shape before the image arrives. */
export function Screen({ src, alt, children, tilt, chrome = true }) {
  const size = IMG_SIZES[src] || [1600, 1000];
  return (
    <figure className={`dps-screen${tilt ? ' tilt' : ''}${chrome ? '' : ' bare'}`}>
      {chrome ? <div className="dps-browser"><i /><i /><i /></div> : null}
      <img src={src} alt={alt} width={size[0]} height={size[1]} loading="lazy" />
      {children}
    </figure>
  );
}

/* a looping clip in the same frame, with its first-frame poster */
export function Film({ src, children }) {
  return (
    <figure className="dps-screen dps-video">
      <div className="dps-browser"><i /><i /><i /></div>
      <video src={src} poster={src.replace(/\.mp4$/, '-poster.webp')} width="1920" height="1060" autoPlay muted loop playsInline preload="metadata" />
      {children}
    </figure>
  );
}

/* heading on the left, a short paragraph or two on the right. tag is a
   small label above the heading; tone colours it: problem (muted red) or
   win (muted green). Colour is kept to these labels only. */
export function Split({ title, tag, tone, children }) {
  return (
    <div className="dps-split">
      <div className="dps-split-head">
        {tag ? <span className={`dps-tag${tone ? ` ${tone}` : ''}`}>{tag}</span> : null}
        <h3>{title}</h3>
      </div>
      <div className="dps-split-body">{children}</div>
    </div>
  );
}

/* the opening every story shares: logo, small name, intro, the huge title
   over a faint hand-drawn loop, chips and three facts */
export function Opening({ name, intro, title, chips, facts, logo = true }) {
  return (
    <header className="dps-open">
      {logo ? <img className="cp-logo dps-logo" src="/polarin-logo.png" alt="Polarin, by Lightstorm" /> : null}
      <p className="dps-kicker">{name}</p>
      <p className="dps-intro">{intro}</p>
      <div className="dps-title-wrap">
        <svg className="dps-loop" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-20 330C140 300 250 360 330 300 420 230 360 40 250 60 150 80 170 250 300 300 470 365 600 160 760 170 900 180 960 300 1040 340" />
        </svg>
        <h2 className="dps-title">{title}</h2>
      </div>
      <ul className="dps-chips">
        {chips.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <dl className="dps-facts">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </header>
  );
}

/* numbered points on a soft panel (what customers asked, what we found) */
export function Numbered({ label, items }) {
  return (
    <div className="dps-insights">
      {label ? <p className="dps-label">{label}</p> : null}
      <ol style={{ '--cols': items.length === 4 ? 4 : Math.min(items.length, 3) }}>
        {items.map((a, i) => (
          <li key={a.t}>
            <span className="dps-num">{i + 1}.</span>
            <b>{a.t}</b>
            <p>{a.p}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* question / answer / why rows */
export function Ledger({ label, rows }) {
  return (
    <div className="dps-ledger">
      {label ? <p className="dps-label">{label}</p> : null}
      {rows.map((l) => (
        <div className="dps-ledger-row" key={l.q}>
          <span className="q">{l.q}</span>
          <b>{l.a}</b>
          <p>{l.d}</p>
        </div>
      ))}
    </div>
  );
}

/* a ruled row of short columns (tools, principles) */
export function Columns({ items }) {
  return (
    <div className="dps-tools" style={{ '--cols': items.length }}>
      {items.map((t) => <div key={t.t}><b>{t.t}</b><p>{t.p}</p></div>)}
    </div>
  );
}

/* closing: handwritten line, result, tilted mosaic of every screen */
export function Ending({ line, result, screens }) {
  return (
    <>
      <p className="dps-script">{line}</p>
      <p className="dps-result">{result}</p>
      <div className="dps-mosaic" aria-hidden="true">
        <div className="dps-mosaic-grid">
          {screens.map((s, i) => {
            const size = IMG_SIZES[s] || [1600, 1000];
            return <img key={i} src={s} alt="" width={size[0]} height={size[1]} loading="lazy" />;
          })}
        </div>
      </div>
    </>
  );
}

export function CaseNav({ onPrev, onNext, idx, total }) {
  return (
    <div className="ovl-nav">
      <button type="button" onClick={onPrev}>← Prev</button>
      <span className="ovl-count"><b>{idx + 1}</b> / {total} surfaces</span>
      <button type="button" onClick={onNext}>Next</button>
    </div>
  );
}

/* a short sequence of steps joined by arrows (a pipeline) */
export function Steps({ items }) {
  return (
    <ol className="dps-steps">
      {items.map((t, i) => (
        <li key={t} className={i === items.length - 1 ? 'last' : undefined}>
          {i > 0 ? <span className="arr" aria-hidden="true">→</span> : null}
          <span className="step">{t}</span>
        </li>
      ))}
    </ol>
  );
}

/* a screen with numbered markers on the parts that matter, and the same
   numbers explained beside it. box values are percentages of the image. */
export function Anatomy({ src, alt, items, narrow }) {
  const size = IMG_SIZES[src] || [1600, 1000];
  const [hot, setHot] = useState(null);
  const point = (i) => ({ onPointerEnter: () => setHot(i), onPointerLeave: () => setHot(null) });
  const state = (i) => (hot === null ? '' : hot === i ? ' hot' : ' dim');
  return (
    <div className={`dps-anatomy${narrow ? ' narrow' : ''}`}>
      <figure className="dps-screen bare">
        <img src={src} alt={alt} width={size[0]} height={size[1]} loading="lazy" />
        {items.map((it, i) => (
          <span className={`dps-pin${state(i)}`} key={it.t} {...point(i)} style={{ left: `${it.box.left}%`, top: `${it.box.top}%`, width: `${it.box.width}%`, height: `${it.box.height}%` }}>
            <i>{i + 1}</i>
          </span>
        ))}
      </figure>
      <ol className="dps-anatomy-list">
        {items.map((it, i) => <li key={it.t} className={state(i).trim() || undefined} {...point(i)}><b>{it.t}</b><p>{it.p}</p></li>)}
      </ol>
    </div>
  );
}

/* one chapter of the story: number, title and a one-line summary, then its
   beats. Spacing inside is set once in story.css (.dps-body), so every
   chapter keeps the same rhythm: a heading sits close to what it introduces,
   beats are evenly apart, chapters furthest apart with a hairline. */
export function Chapter({ innerRef, n, title, lede, className = '', children }) {
  return (
    <section ref={innerRef} className={`dps-sec dps-chapter ${className}`.trim()}>
      <header className="dps-ch">
        <span className="dps-ch-n">{n}</span>
        <h2>{title}</h2>
        {lede ? <p>{lede}</p> : null}
      </header>
      <div className="dps-body">{children}</div>
    </section>
  );
}

/* one flow, a screen at a time: step buttons on top, then the same numbered
   markers and explanations as Anatomy for the step that is open. Pointing at
   an explanation (or a marker) picks out that part of the screen. All steps
   share one grid cell, so the page below never jumps when the step changes. */
export function Walkthrough({ label, steps }) {
  const [open, setOpen] = useState(0);
  const tabs = useRef([]);
  const id = useId();
  const onKey = (e) => {
    const to = { ArrowRight: open + 1, ArrowLeft: open - 1, Home: 0, End: steps.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    const i = (to + steps.length) % steps.length;
    setOpen(i);
    tabs.current[i]?.focus();
  };
  return (
    <div className="dps-walk">
      <div className="dps-walk-tabs" role="tablist" aria-label={label}>
        {steps.map((s, i) => (
          <button
            type="button"
            role="tab"
            key={s.step}
            id={`${id}-t${i}`}
            ref={(el) => { tabs.current[i] = el; }}
            aria-selected={i === open}
            aria-controls={`${id}-p${i}`}
            tabIndex={i === open ? 0 : -1}
            onClick={() => setOpen(i)}
            onKeyDown={onKey}
          >
            <i>{i + 1}</i>{s.step}
          </button>
        ))}
      </div>
      <div className="dps-walk-stage">
        {steps.map((s, i) => (
          <div
            className={`dps-walk-panel${i === open ? ' on' : ''}`}
            role="tabpanel"
            key={s.step}
            id={`${id}-p${i}`}
            aria-labelledby={`${id}-t${i}`}
            inert={i !== open}
          >
            <div className="dps-walk-head">
              <h4>{s.t}</h4>
              <p>{s.p}</p>
            </div>
            <Anatomy src={s.src} alt={s.alt} items={s.items} />
          </div>
        ))}
      </div>
    </div>
  );
}
