import { build, type ChartSpec } from "@/lib/chart";

/**
 * Draws one example chart as an SVG. Everything on it is an illustration made from a made-up price series
 * (see lib/chart.ts): no real coin, no real prices. Colours come from the .schart rules in globals.css.
 */
const W = 400, PADX = 8, TOP = 30, MAIN = 196, GAP = 10, PANEL = 62;

export default function StrategyChart({ spec, hero }: { spec: ChartSpec; hero?: boolean }) {
  const b = build(spec);
  const H = TOP + MAIN + (spec.panel ? GAP + PANEL : 0) + 6;
  const cw = (W - PADX * 2) / b.n;
  const x = (i: number) => PADX + (i + 0.5) * cw;
  const y = (v: number) => TOP + MAIN - ((v - b.lo) / (b.hi - b.lo)) * MAIN;
  const path = (v: number[], fy: (n: number) => number = y) => v.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${fy(p).toFixed(1)}`).join("");
  const anchor = (px: number) => (px < 78 ? "start" : px > W - 78 ? "end" : "middle");
  const p0 = TOP + MAIN + GAP;

  // lower panel scales
  let panel: React.ReactNode = null;
  let py: (v: number) => number = () => 0;
  if (spec.panel === "rsi") {
    py = (v) => p0 + PANEL - (v / 100) * PANEL;
    panel = (
      <g>
        <rect className="sc-pbg" x={PADX} y={p0} width={W - PADX * 2} height={PANEL} rx="6" />
        {[30, 70].map((l) => <line key={l} className="sc-guide" x1={PADX} x2={W - PADX} y1={py(l)} y2={py(l)} />)}
        <text className="sc-tiny" x={PADX + 5} y={py(70) - 3}>70 · overbought</text>
        <text className="sc-tiny" x={PADX + 5} y={py(30) + 10}>30 · oversold</text>
        <text className="sc-tiny" x={W - PADX - 5} y={p0 + 11} textAnchor="end">RSI</text>
        <path className="sc-ind" d={path(b.rsi, py)} />
      </g>
    );
  } else if (spec.panel === "macd") {
    const m = Math.max(...b.macd.m.map(Math.abs), ...b.macd.s.map(Math.abs), 0.01) * 1.15;
    py = (v) => p0 + PANEL / 2 - (v / m) * (PANEL / 2);
    panel = (
      <g>
        <rect className="sc-pbg" x={PADX} y={p0} width={W - PADX * 2} height={PANEL} rx="6" />
        <line className="sc-guide" x1={PADX} x2={W - PADX} y1={py(0)} y2={py(0)} />
        {b.macd.h.map((h, i) => <rect key={i} className={h >= 0 ? "sc-hup" : "sc-hdn"} x={x(i) - cw * 0.3} width={cw * 0.6} y={Math.min(py(0), py(h))} height={Math.max(0.5, Math.abs(py(h) - py(0)))} />)}
        <path className="sc-ind" d={path(b.macd.m, py)} />
        <path className="sc-ind2" d={path(b.macd.s, py)} />
        <text className="sc-tiny" x={PADX + 5} y={p0 + 11}><tspan className="sc-k0">━</tspan> MACD line  <tspan className="sc-k1">━</tspan> signal line</text>
      </g>
    );
  } else if (spec.panel === "vol") {
    const m = Math.max(...b.candles.map((c) => c.v)) * 1.1;
    py = (v) => p0 + PANEL - (v / m) * (PANEL - 12);
    panel = (
      <g>
        <rect className="sc-pbg" x={PADX} y={p0} width={W - PADX * 2} height={PANEL} rx="6" />
        {b.candles.map((c, i) => <rect key={i} className={c.c >= c.o ? "sc-hup" : "sc-hdn"} x={x(i) - cw * 0.32} width={cw * 0.64} y={py(c.v)} height={p0 + PANEL - py(c.v)} />)}
        <text className="sc-tiny" x={PADX + 5} y={p0 + 11}>Volume</text>
      </g>
    );
  }

  const legend = [
    ...b.mas.map((m, i) => ({ cls: `sc-k${i}`, t: m.label })),
    ...(b.bb ? [{ cls: "sc-kb", t: "Bollinger bands" }] : []),
    ...(b.don ? [{ cls: "sc-kb", t: "Highest high / lowest low" }] : []),
    ...(b.vwap ? [{ cls: "sc-k0", t: "VWAP" }] : []),
  ];
  const lows = b.candles.map((c) => c.l), highs = b.candles.map((c) => c.h);

  return (
    <figure className={`schart${spec.bad ? " bad" : ""}${hero ? " hero" : ""}`}>
      <figcaption><span className="sc-tag">{spec.bad ? "When it goes wrong" : "Example"}</span><b>{spec.title}</b></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Illustration: ${spec.title}. ${spec.cap}`}>
        <rect className="sc-bg" x="0" y="0" width={W} height={H} rx="12" />
        {(spec.zones ?? []).map((z, i) => (
          <g key={i}>
            <rect className="sc-zone" x={x(z.from) - cw / 2} width={x(z.to) - x(z.from) + cw} y={TOP} height={MAIN} rx="4" />
            <text className="sc-tiny sc-zt" x={(x(z.from) + x(z.to)) / 2} y={TOP + 11} textAnchor="middle">{z.t}</text>
          </g>
        ))}
        {b.gridYs.map((g, i) => <line key={i} className="sc-grid" x1={PADX} x2={W - PADX} y1={y(g)} y2={y(g)} />)}
        {b.bb && <path className="sc-band" d={`${path(b.bb.up)}${[...b.bb.lo].map((p, i, a) => `L${x(a.length - 1 - i).toFixed(1)} ${y(a[a.length - 1 - i]).toFixed(1)}`).join("")}Z`} />}
        {b.bb && <><path className="sc-bline" d={path(b.bb.up)} /><path className="sc-bline" d={path(b.bb.lo)} /><path className="sc-bmid" d={path(b.bb.mid)} /></>}
        {b.don && <><path className="sc-bline" d={path(b.don.up)} /><path className="sc-bline" d={path(b.don.lo)} /></>}
        {(spec.levels ?? []).map((l, i) => {
          const x1 = l.from !== undefined ? x(l.from) - cw / 2 : PADX, x2 = l.to !== undefined ? x(l.to) + cw / 2 : W - PADX, right = l.al === "r";
          return (
            <g key={i} className={`sc-lv sc-${l.k}`}>
              <line x1={x1} x2={x2} y1={y(l.y)} y2={y(l.y)} />
              <text className="sc-lbl" x={right ? x2 - 3 : x1 + 3} y={y(l.y) + (l.k === "sup" || l.k === "stop" ? 12 : -4)} textAnchor={right ? "end" : "start"}>{l.t}</text>
            </g>
          );
        })}
        {spec.line
          ? <path className="sc-price" d={path(b.candles.map((c) => c.c))} />
          : b.candles.map((c, i) => (
            <g key={i} className={c.c >= c.o ? "sc-up" : "sc-dn"}>
              <line x1={x(i)} x2={x(i)} y1={y(c.h)} y2={y(c.l)} />
              <rect x={x(i) - cw * 0.34} width={cw * 0.68} y={y(Math.max(c.o, c.c))} height={Math.max(0.8, Math.abs(y(c.o) - y(c.c)))} />
            </g>
          ))}
        {b.mas.map((m, i) => <path key={i} className={`sc-ma sc-m${i}`} d={path(m.v)} />)}
        {b.vwap && <path className="sc-ma sc-m0" d={path(b.vwap)} />}
        {(spec.lines ?? []).map((l, i) => (
          <g key={i} className="sc-tl">
            <line x1={x(l.a[0])} y1={y(l.a[1])} x2={x(l.b[0])} y2={y(l.b[1])} />
            {l.t && <text className="sc-lbl" x={x(l.b[0])} y={y(l.b[1]) - 6} textAnchor={anchor(x(l.b[0]))}>{l.t}</text>}
          </g>
        ))}
        {b.avg !== null && (
          <g className="sc-lv sc-tgt"><line x1={PADX} x2={W - PADX} y1={y(b.avg)} y2={y(b.avg)} /><text className="sc-lbl" x={W - PADX - 3} y={y(b.avg) - 4} textAnchor="end">Your average buy price</text></g>
        )}
        {b.dots.map((d, i) => <circle key={i} className={`sc-dot sc-${d.k}`} cx={x(d.i)} cy={y(d.y)} r={d.big ? 5 : 3} />)}
        {panel}
        {spec.div && (() => {
          const [a, c, side] = spec.div, src = side === "hi" ? highs : lows;
          return (
            <g className="sc-div">
              <line x1={x(a)} y1={y(src[a])} x2={x(c)} y2={y(src[c])} />
              <line x1={x(a)} y1={py(b.rsi[a])} x2={x(c)} y2={py(b.rsi[c])} />
              <circle cx={x(a)} cy={py(b.rsi[a])} r="2.5" /><circle cx={x(c)} cy={py(b.rsi[c])} r="2.5" />
            </g>
          );
        })()}
        {b.marks.map((m, i) => {
          const c = b.candles[m.i], px = x(m.i);
          const below = m.k === "buy" || m.k === "out" || (m.k === "note" && m.at === "lo");
          const at = typeof m.at === "number" ? m.at : m.at === "hi" ? c.h : m.at === "lo" ? c.l : below ? c.l : c.h;
          const yy = y(at), dir = below ? 1 : -1;
          const lines = m.t ? m.t.split("\n") : [];
          // Put the words clear of the candles around them, then join them to the arrow with a thin line.
          const half = Math.max(...lines.map((l) => l.length), 0) * 2.75;
          const tx = Math.min(W - PADX - half - 2, Math.max(PADX + half + 2, px + (m.dx ?? 0)));
          const from = Math.max(0, Math.floor((tx - half - PADX) / cw) - 1), to = Math.min(b.n - 1, Math.ceil((tx + half - PADX) / cw));
          const near = b.candles.slice(from, to + 1);
          const tip = yy + dir * (m.k === "note" ? 6 : 15);
          let ty: number;
          if (below) ty = Math.max(tip + 11, Math.max(...near.map((k) => y(k.l))) + 13) + (m.dy ?? 0);
          else ty = Math.min(tip - 5, Math.min(...near.map((k) => y(k.h))) - 7) - (lines.length - 1) * 11 + (m.dy ?? 0);
          ty = Math.min(TOP + MAIN - 4 - (lines.length - 1) * 11, Math.max(TOP + 8, ty));
          const edge = below ? ty - 9 : ty + (lines.length - 1) * 11 + 3;
          return (
            <g key={i} className={`sc-mark sc-${m.k}`}>
              {lines.length > 0 && Math.abs(edge - tip) + Math.abs(tx - px) > 7 && <line className="sc-lead" x1={px} y1={tip} x2={tx} y2={edge} />}
              {m.k === "buy" && <path d={`M${px} ${yy + 4}l5 8h-10z`} />}
              {m.k === "sell" && <path d={`M${px} ${yy - 4}l5 -8h-10z`} />}
              {m.k === "out" && <path className="sc-x" d={`M${px - 4} ${yy + 5}l8 8m0 -8l-8 8`} />}
              {m.k === "note" && <circle cx={px} cy={yy + dir * 3} r="2" />}
              {lines.length > 0 && (
                <text className="sc-lbl" x={tx} y={ty} textAnchor="middle">
                  {lines.map((ln, k) => <tspan key={k} x={tx} dy={k ? 11 : 0}>{ln}</tspan>)}
                </text>
              )}
            </g>
          );
        })}
        <g className="sc-legend">
          {legend.map((l, i) => <text key={i} className="sc-tiny" x={PADX + 4 + i * 122} y={18}><tspan className={l.cls}>━</tspan> {l.t}</text>)}
        </g>
        <text className="sc-tiny sc-wm" x={W - PADX - 4} y={18} textAnchor="end">Illustration · not real prices</text>
      </svg>
      <p>{spec.cap}</p>
    </figure>
  );
}
