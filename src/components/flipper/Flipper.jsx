import { useState, useRef, useEffect, useCallback } from 'react';
import { tokens, themes } from './tokens';

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────
const LIFT_MS = 200;
const FLIP_MS = 660;
const LAND_MS = 280;

const CHART_DATA = {
  views:     [22,38,30,55,44,72,58,80,66,94,82,108,93,120,105,138,122,150,133,165,148,178,162,192,175,206,188,218],
  questions: [10,16,13,24,19,31,26,36,30,43,37,50,43,58,50,66,58,74,65,83,73,90,80,98,87,105,93,112],
  logins:    [14,22,17,30,24,38,32,44,38,52,46,60,52,68,58,76,64,84,70,92,77,100,83,108,90,116,96,122],
};

const DEFAULT_BIDDERS = [
  { name: 'Apex Ventures',     score: 94, trend: 'up',   delta: 6 },
  { name: 'Team Rocket',       score: 88, trend: 'up',   delta: 8 },
  { name: 'Blue Horizon',      score: 82, trend: 'up',   delta: 3 },
  { name: 'Northern Capital',  score: 76, trend: 'down', delta: 4 },
  { name: 'Ironwood Partners', score: 71, trend: 'up',   delta: 2 },
  { name: 'Delta Group',       score: 65, trend: 'down', delta: 7 },
  { name: 'Meridian Trust',    score: 58, trend: 'up',   delta: 1 },
  { name: 'Summit Equity',     score: 52, trend: 'down', delta: 5 },
  { name: 'Focal Point',       score: 44, trend: 'up',   delta: 9 },
  { name: 'Trident Holdings',  score: 37, trend: 'down', delta: 3 },
];

// ─────────────────────────────────────────────────────────────
// CHART HELPERS
// ─────────────────────────────────────────────────────────────
function calcPoints(arr, W, H, max) {
  return arr.map((v, i) => {
    const x = (i / (arr.length - 1)) * W;
    const y = H - (v / max) * H * 0.86 - H * 0.05;
    return [x, y];
  });
}

function smoothPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0][0].toFixed(2)},${points[0][1].toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx.toFixed(2)},${y0.toFixed(2)} ${cx.toFixed(2)},${y1.toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)}`;
  }
  return d;
}

function areaPath(points, H) {
  const line = smoothPath(points);
  const last  = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last[0].toFixed(2)},${H} L ${first[0].toFixed(2)},${H} Z`;
}

// ─────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

function Arrow({ direction = 'up', value, t }) {
  const color = direction === 'up' ? t.arrowUp : t.arrowDown;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2,
                   fontFamily: tokens.font.sans, fontSize: 11, fontWeight: 500, color }}>
      <svg width="10" height="10" viewBox="0 0 10 10" style={{ flexShrink: 0 }}>
        {direction === 'up'
          ? <path d="M5 1L9 7H1L5 1Z" fill="currentColor" />
          : <path d="M5 9L1 3H9L5 9Z" fill="currentColor" />}
      </svg>
      {value}
    </span>
  );
}

function Chip({ label, t }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 8px', borderRadius: 100,
      background: t.chipBg, border: `1px solid ${t.chipBorder}`,
      fontFamily: tokens.font.sans, fontSize: 10, fontWeight: 600,
      letterSpacing: '0.08em', textTransform: 'uppercase', color: t.chipText,
    }}>
      {label}
    </span>
  );
}

function Divider({ t }) {
  return <div style={{ height: 1, background: t.divider, flexShrink: 0 }} />;
}

// ─── Line Chart ───
function LineChart({ t }) {
  const wrapRef = useRef(null);
  const [dims, setDims] = useState({ W: 312, H: 72 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new ResizeObserver(() => {
      setDims({ W: el.clientWidth || 312, H: el.clientHeight || 72 });
    });
    obs.observe(el);
    setDims({ W: el.clientWidth || 312, H: el.clientHeight || 72 });
    return () => obs.disconnect();
  }, []);

  const { W, H } = dims;
  const max = Math.max(...CHART_DATA.views, ...CHART_DATA.questions, ...CHART_DATA.logins);

  const pV = calcPoints(CHART_DATA.views,     W, H, max);
  const pQ = calcPoints(CHART_DATA.questions, W, H, max);
  const pL = calcPoints(CHART_DATA.logins,    W, H, max);

  const series = [
    { p: pL, color: t.lineLogins,    w: 1.5, aop: 0.07 },
    { p: pQ, color: t.lineQuestions, w: 1.5, aop: 0.09 },
    { p: pV, color: t.lineViews,     w: 2.0, aop: 0.12 },
  ];

  const gridYs = [0.3, 0.6, 0.9].map(f => H - f * H * 0.86 - H * 0.05);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
                  justifyContent: 'flex-end', minHeight: 0, marginTop: 4 }}>
      {/* SVG area */}
      <div ref={wrapRef} style={{ flex: 1, minHeight: 0, width: '100%' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          style={{ display: 'block', width: '100%', height: '100%' }}
        >
          <defs>
            <clipPath id="flipper-cc">
              <rect width={W} height={H} />
            </clipPath>
          </defs>
          <g clipPath="url(#flipper-cc)">
            {/* Grid */}
            {gridYs.map((y, i) => (
              <line key={i} x1={0} y1={y.toFixed(1)} x2={W} y2={y.toFixed(1)}
                    stroke={t.chartGrid} strokeWidth={1} strokeDasharray="3 4" />
            ))}
            {/* Areas */}
            {series.map((s, i) => (
              <path key={`a${i}`} d={areaPath(s.p, H)} fill={s.color} fillOpacity={s.aop} />
            ))}
            {/* Lines */}
            {series.map((s, i) => (
              <path key={`l${i}`} d={smoothPath(s.p)} fill="none"
                    stroke={s.color} strokeWidth={s.w}
                    strokeLinejoin="round" strokeLinecap="round" />
            ))}
            {/* End dots */}
            {series.map((s, i) => {
              const ep = s.p[s.p.length - 1];
              return <circle key={`d${i}`} cx={ep[0].toFixed(2)} cy={ep[1].toFixed(2)}
                             r={2.5} fill={s.color} />;
            })}
          </g>
        </svg>
      </div>
      {/* Legend */}
      <div style={{ display: 'flex', gap: 12, marginTop: 8, flexShrink: 0 }}>
        {[
          { label: 'Views',     color: t.lineViews     },
          { label: 'Questions', color: t.lineQuestions },
          { label: 'Logins',    color: t.lineLogins    },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 14, height: 2, borderRadius: 1,
                          background: l.color, flexShrink: 0 }} />
            <span style={{ fontFamily: tokens.font.sans, fontSize: 10,
                           fontWeight: 300, color: t.textMuted, letterSpacing: '0.03em' }}>
              {l.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Front Face ───
function FrontFace({ t }) {
  const [btnHover, setBtnHover] = useState(false);

  return (
    <div style={{
      position: 'absolute', inset: 0, borderRadius: 8, padding: 24,
      background: t.cardBg, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
      display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden',
    }}>
      {/* Header */}
      <div>
        <Chip label="On Track" t={t} />
        <div style={{ fontFamily: tokens.font.sans, fontSize: 20, fontWeight: 600,
                      color: t.textPrimary, lineHeight: 1.1, margin: '8px 0 2px' }}>
          Project Falcon
        </div>
        <div style={{ fontFamily: tokens.font.sans, fontSize: 11, fontWeight: 300,
                      color: t.textMuted, letterSpacing: '0.04em' }}>
          Live for 3 weeks
        </div>
      </div>

      <Divider t={t} />

      {/* Metrics — vertical columns, side by side */}
      <div style={{ display: 'flex', alignItems: 'flex-start', flexShrink: 0 }}>
        {/* Health Score */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontFamily: tokens.font.sans, fontSize: 10, fontWeight: 600,
                        color: t.textSecondary, letterSpacing: '0.09em', textTransform: 'uppercase' }}>
            Health Score
          </div>
          <div style={{ fontFamily: tokens.font.serif, fontSize: 96, fontWeight: 300,
                        lineHeight: 0.88, color: '#E05A00' }}>
            42
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Arrow direction="up" value="8" t={t} />
          </div>
        </div>

        {/* Divider between columns */}
        <div style={{ width: 1, background: t.divider, alignSelf: 'stretch',
                      margin: '0 16px', flexShrink: 0 }} />

        {/* Most Engaged */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontFamily: tokens.font.sans, fontSize: 10, fontWeight: 600,
                        color: t.textSecondary, letterSpacing: '0.09em', textTransform: 'uppercase' }}>
            Most Engaged
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span style={{ fontFamily: tokens.font.serif, fontSize: 96, fontWeight: 300,
                           lineHeight: 0.88, color: t.numGreen }}>
              88
            </span>
            <span style={{ fontFamily: tokens.font.sans, fontSize: 14, fontWeight: 300,
                           color: t.textSecondary, marginBottom: 6 }}>
              %
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Arrow direction="up" value="8" t={t} />
            <span style={{ fontFamily: tokens.font.sans, fontSize: 12, fontWeight: 500,
                           color: t.textSecondary }}>
              Team Rocket
            </span>
          </div>
        </div>
      </div>

      {/* Line chart pinned to bottom */}
      <LineChart t={t} />

      <Divider t={t} />

      {/* Muted CTA */}
      <button
        onMouseEnter={() => setBtnHover(true)}
        onMouseLeave={() => setBtnHover(false)}
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', padding: '10px 0', background: btnHover ? t.btnHoverBg : 'transparent',
          border: `1px solid ${t.btnBorder}`, borderRadius: 6,
          color: btnHover ? t.btnHoverText : t.btnText,
          fontFamily: tokens.font.sans, fontSize: 13, fontWeight: 400,
          letterSpacing: '0.02em', cursor: 'pointer',
          transition: 'all 0.18s', flexShrink: 0,
        }}
      >
        Schedule client meeting
      </button>
    </div>
  );
}

// ─── Back Face ───
function BackFace({ t, bidders }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, borderRadius: 8, padding: 24,
      background: t.cardBackBg, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
      transform: 'rotateY(180deg)',
      display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden',
    }}>
      <div>
        <Chip label="2.3B" t={t} />
        <div style={{ fontFamily: tokens.font.sans, fontSize: 20, fontWeight: 600,
                      color: t.textPrimary, lineHeight: 1.1, margin: '8px 0 0' }}>
          Project Falcon
        </div>
      </div>

      <Divider t={t} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
        {[
          { label: 'Documents',  value: '764' },
          { label: 'Signed NDAs', value: '12' },
          { label: 'Logins',     value: '42'  },
          { label: 'Days active', value: '21' },
        ].map(s => (
          <div key={s.label}>
            <div style={{ fontFamily: tokens.font.sans, fontSize: 11, fontWeight: 300,
                          color: t.textMuted, letterSpacing: '0.04em',
                          textTransform: 'uppercase', marginBottom: 2 }}>
              {s.label}
            </div>
            <div style={{ fontFamily: tokens.font.serif, fontSize: 18,
                          fontWeight: 300, color: t.textPrimary }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <Divider t={t} />

      <div style={{ fontFamily: tokens.font.sans, fontSize: 10, fontWeight: 600,
                    color: t.textSecondary, letterSpacing: '0.09em', textTransform: 'uppercase' }}>
        Bidders
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex',
                    flexDirection: 'column', marginRight: -4, paddingRight: 4 }}>
        {bidders.map((b, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '6px 0', borderBottom: `1px solid ${t.divider}`,
          }}>
            <span style={{ fontFamily: tokens.font.sans, fontSize: 13,
                           fontWeight: 300, color: t.textPrimary }}>
              {b.name}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4,
                          fontFamily: tokens.font.serif, fontSize: 13, color: t.textPrimary }}>
              {b.score}
              <Arrow direction={b.trend} value={b.delta} t={t} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN FLIPPER COMPONENT
// ─────────────────────────────────────────────────────────────
export function Flipper({ mode = 'light', bidders = DEFAULT_BIDDERS }) {
  const [selected, setSelected] = useState(false);
  const [hovered,  setHovered]  = useState(false);
  const [hint,     setHint]     = useState('');
  // Re-render trigger only — all animation logic lives in refs
  const [, forceUpdate] = useState(0);

  const innerRef    = useRef(null);
  const flippedRef  = useRef(false);   // true = currently showing back face
  const animatingRef = useRef(false);

  const t = themes[mode];

  // ── Lift → Flip → Land ──
  // All state read from refs so there are zero stale-closure issues
  const doFlip = useCallback(() => {
    if (animatingRef.current) return;
    animatingRef.current = true;

    const el      = innerRef.current;
    const fromRot = flippedRef.current ? 180 : 0;
    const toRot   = flippedRef.current ? 0   : 180;

    // Phase 1 — LIFT
    el.style.transition = `transform ${LIFT_MS}ms cubic-bezier(0.2,0,0.5,1), box-shadow ${LIFT_MS}ms ease`;
    el.style.transform  = `rotateY(${fromRot}deg) scale(1.03) translateY(-6px)`;
    el.style.boxShadow  = '0 16px 40px rgba(0,0,0,0.20), 0 6px 14px rgba(0,0,0,0.12)';

    setTimeout(() => {
      // Phase 2 — FLIP
      el.style.transition = `transform ${FLIP_MS}ms cubic-bezier(0.42,0,0.58,1)`;
      el.style.transform  = `rotateY(${toRot}deg) scale(1.03) translateY(-6px)`;

      setTimeout(() => {
        // Phase 3 — LAND
        el.style.transition = `transform ${LAND_MS}ms cubic-bezier(0.0,0.0,0.2,1), box-shadow ${LAND_MS}ms cubic-bezier(0.0,0.0,0.2,1)`;
        el.style.transform  = `rotateY(${toRot}deg) scale(1) translateY(0px)`;
        el.style.boxShadow  = '0 2px 8px rgba(0,0,0,0.08)';

        setTimeout(() => {
          // Finalise — update refs, clear inline styles, trigger one re-render
          flippedRef.current  = !flippedRef.current;
          animatingRef.current = false;
          setHint(flippedRef.current ? 'Click to flip back' : 'Click again to flip');
          el.style.transition = '';
          el.style.transform  = `rotateY(${toRot}deg)`;
          el.style.boxShadow  = '';
          forceUpdate(n => n + 1);
        }, LAND_MS + 20);

      }, FLIP_MS);
    }, LIFT_MS);
  }, []);

  const handleClick = useCallback(() => {
    if (!selected) {
      setSelected(true);
      setHint('Click again to flip');
    } else {
      doFlip();
    }
  }, [selected, doFlip]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(); }
  };

  const rot = flippedRef.current ? 180 : 0;

  const idleShadow = hovered && !animatingRef.current
    ? '0 8px 28px rgba(0,0,0,0.13)'
    : '0 2px 8px rgba(0,0,0,0.08)';

  const idleTransform = animatingRef.current
    ? undefined
    : hovered
      ? `rotateY(${rot}deg) scale(1.01) translateY(-3px)`
      : `rotateY(${rot}deg)`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Perspective wrapper — extra room so shadows aren't clipped */}
      <div
        tabIndex={0}
        role="button"
        aria-label="Project Falcon card — click to select, click again to flip"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={{
          width: 360, height: 480,
          padding: 24, margin: 8,
          perspective: 1400,
          cursor: 'pointer', outline: 'none', position: 'relative',
        }}
      >
        <div
          ref={innerRef}
          style={{
            position: 'relative', width: '100%', height: '100%',
            transformStyle: 'preserve-3d',
            borderRadius: 8,
            border: `1px solid ${selected ? tokens.color.neonDeep : t.cardBorder}`,
            boxShadow: idleShadow,
            transform: idleTransform,
            transition: animatingRef.current ? 'none' : 'transform 0.22s ease, box-shadow 0.22s ease, border-color 0.2s ease',
          }}
        >
          <FrontFace t={t} />
          <BackFace  t={t} bidders={bidders} />
        </div>
      </div>

      {/* State hint */}
      <div style={{
        fontFamily: tokens.font.sans, fontSize: 11, color: tokens.color.metallicSilver,
        letterSpacing: '0.06em', height: 16, marginTop: 4,
        opacity: selected ? 1 : 0, transition: 'opacity 0.3s',
      }}>
        {hint}
      </div>
    </div>
  );
}

export default Flipper;
