/* The three drawn sheets of the process stack (Process.jsx). They share the
   real dashboard's coordinates (1280 x 698), so every line sits exactly over
   the part it became. */

const ROWS = [161, 245, 329, 413, 497];
const TABS = [[322, 68], [422, 83], [538, 140], [710, 103], [845, 30], [907, 50]];
const GLOBE = { cx: 800, cy: 497, r: 372 };
const PINS = [[490, 445], [535, 559], [844, 611], [650, 223], [773, 514]];

const Sheet = ({ children }) => (
  <svg viewBox="0 0 1280 698" aria-hidden="true">{children}</svg>
);

/* what it has to do, written where it will happen */
const NEEDS = [
  { x: 60, y: 118, w: 260, h: 300, lines: ['First order', 'in three steps'] },
  { x: 60, y: 448, w: 260, h: 156, lines: ['Add a service', 'from anywhere'] },
  { x: 400, y: 118, w: 420, h: 540, lines: ['Every data centre', 'on one globe'] },
  { x: 856, y: 92, w: 398, h: 484, lines: ['Search by city', 'or provider'] },
];

export function DefineSheet() {
  return (
    <Sheet>
      {NEEDS.map((n, i) => (
        <g key={n.x + n.y} className="need" style={{ '--i': i }}>
          <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="10" />
          <text x={n.x + 22} y={n.y + 48}>
            {n.lines.map((l, j) => <tspan key={l} x={n.x + 22} dy={j ? 36 : 0}>{l}</tspan>)}
          </text>
          <path d={`M${n.x + n.w - 44} ${n.y + n.h - 30}l8 8 15-17`} />
        </g>
      ))}
    </Sheet>
  );
}

export function DesignSheet() {
  const { cx, cy, r } = GLOBE;
  return (
    <Sheet>
      <defs><clipPath id="pr-screen"><rect width="1280" height="698" rx="16" /></clipPath></defs>
      <g className="wire" clipPath="url(#pr-screen)">
        <path d="M0 64H1280M307 62H405" pathLength="1" />
        <circle cx="42" cy="28" r="14" pathLength="1" /><circle cx="1145" cy="32" r="16" pathLength="1" /><circle cx="1096" cy="32" r="16" pathLength="1" />
        {TABS.map(([x, w]) => <rect key={x} x={x} y="29" width={w} height="12" rx="6" pathLength="1" />)}
        <circle cx={cx} cy={cy} r={r} pathLength="1" />
        {[0.28, 0.62, 0.88].map((k) => <ellipse key={k} cx={cx} cy={cy} rx={r * k} ry={r} pathLength="1" />)}
        {[-0.75, -0.45, -0.12, 0.22].map((k) => {
          const w = r * Math.sqrt(1 - k * k);
          return <path key={k} d={`M${cx - w} ${cy + r * k}Q${cx} ${cy + r * k + 46} ${cx + w} ${cy + r * k}`} pathLength="1" />;
        })}
        <path d="M60 170H220M60 132H230" pathLength="1" />
        <rect x="60" y="250" width="260" height="167" rx="14" pathLength="1" />
        {[265, 317, 369].map((y) => <g key={y}><rect x="76" y={y} width="32" height="32" rx="8" pathLength="1" /><path d={`M116 ${y + 10}h110M116 ${y + 24}h140`} pathLength="1" /></g>)}
        <rect x="76" y="449" width="244" height="72" rx="12" pathLength="1" />
        <rect x="76" y="533" width="244" height="71" rx="12" pathLength="1" />
        <rect x="92" y="465" width="40" height="40" rx="9" pathLength="1" /><rect x="92" y="549" width="40" height="40" rx="9" pathLength="1" />
        {PINS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="15" pathLength="1" />)}
      </g>
      <g className="wire solid">
        <rect x="856" y="92" width="398" height="48" rx="14" pathLength="1" />
        <rect x="856" y="146" width="398" height="430" rx="14" pathLength="1" />
        {ROWS.map((y) => <g key={y}><rect x="872" y={y} width="366" height="74" rx="12" pathLength="1" /><rect x="888" y={y + 17} width="38" height="40" rx="9" pathLength="1" /><path d={`M940 ${y + 28}h80M940 ${y + 50}h142`} pathLength="1" /></g>)}
      </g>
      <g className="pick">
        <rect x="844" y="80" width="422" height="508" />
        {[[844, 80], [1266, 80], [844, 588], [1266, 588]].map(([x, y]) => <rect key={`${x}-${y}`} className="grip" x={x - 7} y={y - 7} width="14" height="14" />)}
        <rect className="tag" x="1000" y="602" width="110" height="32" rx="6" /><text x="1055" y="624" textAnchor="middle">398 × 484</text>
      </g>
    </Sheet>
  );
}

export function PrototypeSheet() {
  const { cx, cy, r } = GLOBE;
  return (
    <Sheet>
      <defs>
        <clipPath id="pr-screen-p"><rect width="1280" height="698" rx="16" /></clipPath>
        <radialGradient id="pr-ball" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#FAFAFB" /><stop offset="1" stopColor="#C9C9CF" /></radialGradient>
      </defs>
      <g clipPath="url(#pr-screen-p)">
        <rect width="1280" height="64" fill="#FFF" />
        <circle cx={cx} cy={cy} r={r} fill="url(#pr-ball)" />
        {PINS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="15" fill="#6E6E73" />)}
      </g>
      <g fill="#AEAEB2">
        <circle cx="42" cy="28" r="14" fill="#1D1D1F" /><rect x="64" y="21" width="58" height="14" rx="7" fill="#1D1D1F" />
        {TABS.map(([x, w], i) => <rect key={x} x={x} y="29" width={w} height="12" rx="6" fill={i ? '#C7C7CC' : '#1D1D1F'} />)}
        <circle cx="1145" cy="32" r="16" /><circle cx="1096" cy="32" r="16" fill="#E5E5EA" />
        <rect x="60" y="126" width="110" height="10" rx="5" /><rect x="60" y="156" width="160" height="28" rx="8" fill="#1D1D1F" />
        <rect x="60" y="250" width="260" height="167" rx="14" fill="#FFF" />
        {[265, 317, 369].map((y) => <g key={y}><rect x="76" y={y} width="32" height="32" rx="8" fill="#6E6E73" /><rect x="116" y={y + 5} width="104" height="9" rx="4.5" fill="#1D1D1F" /><rect x="116" y={y + 21} width="136" height="7" rx="3.5" fill="#C7C7CC" /></g>)}
        <g className="tapped"><rect x="76" y="449" width="244" height="72" rx="12" fill="#1D1D1F" /><rect x="92" y="465" width="40" height="40" rx="9" fill="#6E6E73" /><rect x="144" y="472" width="86" height="10" rx="5" fill="#FFF" /><rect x="144" y="492" width="108" height="8" rx="4" fill="#86868B" /></g>
        <rect x="76" y="533" width="244" height="71" rx="12" fill="#FFF" /><rect x="92" y="549" width="40" height="40" rx="9" fill="#6E6E73" /><rect x="144" y="553" width="116" height="10" rx="5" fill="#1D1D1F" /><rect x="144" y="573" width="120" height="8" rx="4" fill="#C7C7CC" />
        <rect x="856" y="92" width="398" height="48" rx="14" fill="#FFF" /><circle cx="882" cy="116" r="8" fill="none" stroke="#6E6E73" strokeWidth="3" /><rect x="906" y="111" width="230" height="10" rx="5" fill="#C7C7CC" />
        <rect x="856" y="146" width="398" height="430" rx="14" fill="#E5E5EA" />
        {ROWS.map((y) => <g key={y}><rect x="872" y={y} width="366" height="74" rx="12" fill="#FFF" /><rect x="888" y={y + 17} width="38" height="40" rx="9" fill="#D2D2D7" /><rect x="940" y={y + 22} width="80" height="11" rx="5.5" fill="#1D1D1F" /><rect x="940" y={y + 45} width="142" height="8" rx="4" fill="#C7C7CC" /></g>)}
      </g>
      <g className="noodle">
        <path d="M320 485C410 485 380 445 474 445" pathLength="1" />
        <path d="M505 445C700 445 660 198 860 198" pathLength="1" />
        <circle cx="320" cy="485" r="8" /><circle cx="505" cy="445" r="8" />
        <path className="tip" d="M462 435l14 10-14 10M850 188l14 10-14 10" pathLength="1" />
      </g>
      <path className="hand" d="M0 0v44l11.5-10.8 7.3 16.5 7.5-3.2-7.3-16.3H35z" />
    </Sheet>
  );
}
