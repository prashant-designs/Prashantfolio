import { useRef, useState } from 'react';
import CaseRoute from '../CaseRoute';
import CompareSlider from './CompareSlider';
import '../story/story.css';
import { Split, Opening, Numbered, Columns, Ending, CaseNav , Chapter } from '../story/StoryKit';

/* ---- Polarin Invoice Design ----------------------------------------------
   Told as one continuous story, like the Developer Portal. Keeps the two
   interactions that earn their place: the existing-vs-new drag, and the
   hover lens on each invoice page. Same facts as the earlier version. */

const ZOOM = 2.4;
const LENS_SIZE = 220;

/* hover anywhere on a page to read it at 2.4x through a round lens */
function ZoomableShot({ src, alt }) {
  const [lens, setLens] = useState(null);
  const wrapRef = useRef(null);
  const onMove = (e) => {
    const rect = wrapRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    setLens({
      px, py,
      bgW: rect.width * ZOOM, bgH: rect.height * ZOOM,
      bgX: -(px * ZOOM - LENS_SIZE / 2), bgY: -(py * ZOOM - LENS_SIZE / 2),
    });
  };
  return (
    <div className="zoom-wrap dps-zoom" ref={wrapRef} onMouseMove={onMove} onMouseLeave={() => setLens(null)}>
      <img src={src} alt={alt} className="zoom-base" loading="lazy" />
      {lens ? (
        <div
          className="zoom-lens"
          style={{
            left: lens.px, top: lens.py,
            backgroundImage: `url(${src})`,
            backgroundSize: `${lens.bgW}px ${lens.bgH}px`,
            backgroundPosition: `${lens.bgX}px ${lens.bgY}px`,
          }}
        />
      ) : (
        <span className="zoom-hint">Hover to zoom</span>
      )}
    </div>
  );
}

const REQUIREMENTS = [
  { t: 'Every product', p: 'One product or ten, it all had to show up clearly on one bill, not a pile of separate ones.' },
  { t: 'Every contract length', p: 'From pay-as-you-go by the hour to a five-year lock-in, each needed an invoice that made sense for its deal.' },
  { t: 'Every billing rhythm', p: 'Monthly, quarterly or twice a year. The same invoice logic had to work for all of them.' },
  { t: 'Every way people pay', p: 'All upfront, nothing upfront, or split 50/50. Three payment styles, one format.' },
  { t: 'Every mid-month change', p: 'Upgrades and downgrades, sometimes more than once a month. Every change shown honestly, not just the final number.' },
  { t: 'Every currency', p: 'Dollars outside India; rupees inside, with tax rules that change by state. Same invoice, different maths underneath.' },
  { t: 'How it reads', p: 'A total had to be unmistakable at a glance, for someone in finance and someone in network ops.' },
];

const PAGES = [
  {
    src: '/invoice/page1.png',
    tag: 'Page 1',
    title: 'What do I owe, and where do I pay?',
    body: 'Billed by, billed to, invoice reference, billing period, the total in large type, due date, bank details and a QR. USD invoices also show the rupee equivalent at the live exchange rate.',
    tags: ['Finance-first', 'Legal'],
  },
  {
    src: '/invoice/page2.png',
    tag: 'Page 2',
    title: 'What am I being charged for?',
    body: 'Each product as a numbered row: parent, sub-product and location, service ID, recurring and one-time charges, discounts, tax and row total. Every row number maps to Page 3.',
    tags: ['Ops', 'Audit'],
  },
  {
    src: '/invoice/page3.png',
    tag: 'Page 3 · Annexure',
    title: 'Why did my charges change?',
    body: 'Per-service tables with active periods, rate tiers, upgrade callouts and add-on stacking. Fixed and pay-as-you-go sections each get their own columns.',
    tags: ['Ops', 'Audit'],
  },
];

const LESSONS = [
  { t: 'One page can’t serve two readers.', p: 'Finance needs the total; ops needs the reason. Each got its own page.' },
  { t: 'Duplicate numbers read as contradictions.', p: 'Row numbers on Page 2 map straight to Page 3, so a figure is explained, not repeated.' },
  { t: 'Scalability isn’t optional.', p: 'The format had to hold every product, contract, rhythm and currency, not just today’s.' },
];

const ROUTE = ['Before / after', 'The problem', 'The three pages', 'Getting it live'];

const CHAPTERS = [
  { t: 'Before / after', l: 'Drag across the invoice to compare the old bill with the new one.' },
  { t: 'The problem', l: 'One bill, two readers, opposite complaints.' },
  { t: 'The three pages', l: 'Each page answers one question, for the person who asks it. Hover a page to read it up close.' },
  { t: 'Getting it live', l: 'A design doesn’t ship itself. The BRM team put it on every bill.' },
];

export default function InvoiceCaseStudy({ onPrev, onNext, idx, total }) {
  const secs = useRef([]);
  const at = (i) => (el) => { secs.current[i] = el; };

  return (
    <div className="dps">
      <CaseRoute refs={secs} labels={ROUTE} />

      <Opening
        name="Invoice Design"
        intro="Multiple products, mid-month upgrades, pay-as-you-go hours and GST variants, all landing on pages that had to be auditable by finance and legible to the person who ordered the ports."
        title="One invoice, for a CFO and a network engineer."
        chips={['Design']}
        facts={[['Output', 'PDF invoice + annexure'], ['Status', 'Live on every bill'], ['Shipped by', 'The BRM team']]}
      />

      {/* ---------- before / after ---------- */}
      <Chapter innerRef={at(0)} n="01" title={CHAPTERS[0].t} lede={CHAPTERS[0].l} className="dps-first">
        <div className="dps-compare">
          <CompareSlider beforeSrc="/invoice/existing.png" afterSrc="/invoice/new.png" beforeLabel="Existing" afterLabel="New" />
        </div>
      </Chapter>

      {/* ---------- the problem ---------- */}
      <Chapter innerRef={at(1)} n="02" title={CHAPTERS[1].t} lede={CHAPTERS[1].l}>
        <Split title="Two teams kept flagging the same bill">
          <p>For opposite reasons. One couldn’t approve it without cross-checking; the other couldn’t understand it at all.</p>
        </Split>

        <div className="dps-voices">
          <figure>
            <blockquote>“I have to open three tabs and cross-check every line before I can approve payment.”</blockquote>
            <figcaption>Finance team</figcaption>
          </figure>
          <figure>
            <blockquote>“My bill went up and I have no idea why. Did I get charged twice?”</blockquote>
            <figcaption>Customer</figcaption>
          </figure>
        </div>

        <p className="dps-pull">The problem was never the numbers. One page was answering two questions at once.</p>

        <Numbered label="Every scenario the bill had to survive" items={REQUIREMENTS} />
      </Chapter>

      {/* ---------- the three pages ---------- */}
      <Chapter innerRef={at(2)} n="03" title={CHAPTERS[2].t} lede={CHAPTERS[2].l}>

        {PAGES.map((pg) => (
          <div className="dps-page" key={pg.tag}>
            <div className="dps-page-text">
              <span className="dps-page-tag">{pg.tag}</span>
              <h4>{pg.title}</h4>
              <p>{pg.body}</p>
              <ul>{pg.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <ZoomableShot src={pg.src} alt={`${pg.tag}: ${pg.title}`} />
          </div>
        ))}
      </Chapter>

      {/* ---------- getting it live ---------- */}
      <Chapter innerRef={at(3)} n="04" title={CHAPTERS[3].t} lede={CHAPTERS[3].l}>
        <p className="dps-pull">One format that finance trusts and customers understand.</p>

        <Split title="What it taught">
          <p>Three things I now check on anything that carries a number.</p>
        </Split>
        <Columns items={LESSONS} />
      </Chapter>

      <section className="dps-sec dps-end">
        <Ending
          line="Three pages. One job each."
          result="Live, transparent, and built to hold every product, contract length, billing rhythm and currency Polarin sells."
          screens={['/invoice/new.png', '/invoice/page1.png', '/invoice/page2.png', '/invoice/page3.png', '/invoice/new.png', '/invoice/page1.png', '/invoice/page2.png', '/invoice/page3.png', '/invoice/new.png']}
        />
      </section>

      <CaseNav onPrev={onPrev} onNext={onNext} idx={idx} total={total} />
    </div>
  );
}
