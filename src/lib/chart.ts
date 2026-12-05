// Example charts for the strategies. Every chart is a drawing made from a few hand-picked waypoints plus a
// little seeded wobble: it is NOT real price data and shows no real coin. The averages, bands, RSI and MACD
// are worked out from that made-up series with the usual formulas, so the picture behaves like the real thing.
// Pure code with no imports: the server sends the spec and the browser draws it (components/StrategyChart.tsx).

/** Things the chart can find by itself, so a label sits exactly where the signal happens. */
export type Ev = "maUp" | "maDn" | "macdUp" | "macdDn" | "rsiLo" | "rsiHi" | "bbLo" | "bbHi" | "donUp" | "donDn";

export interface Mark {
  /** buy = green arrow under the candle, sell = arrow above it, out = red cross (stopped out), note = just a label. */
  k: "buy" | "sell" | "out" | "note";
  /** Candle number, or a signal to look for (first one at or after `after`). */
  i: number | Ev;
  after?: number;
  t: string;
  /** Where the label points: the candle's high, its low, or a price. Defaults by kind. */
  at?: "hi" | "lo" | number;
  dx?: number;
  dy?: number;
}
export interface Level { y: number; t: string; k: "sup" | "res" | "stop" | "tgt" | "mid"; from?: number; to?: number; al?: "l" | "r" }
export interface ChartSpec {
  title: string;
  cap: string;
  /** True for a "when it goes wrong" example. */
  bad?: boolean;
  /** Waypoints [candle number, price on a 0 to 100 scale]. */
  pts: [number, number][];
  n?: number;
  /** Price long before the chart starts, so averages have a history. Defaults to the first waypoint. */
  lead?: number;
  noise?: number;
  seed?: number;
  /** Pin the close of single candles [candle number, close], for candle-pattern examples. */
  force?: [number, number][];
  /** Draw a simple line instead of candles. */
  line?: boolean;
  ma?: [number, string, ("s" | "e")?][];
  bb?: number;
  don?: number;
  vwap?: boolean;
  levels?: Level[];
  lines?: { a: [number, number]; b: [number, number]; t?: string }[];
  zones?: { from: number; to: number; t: string }[];
  marks?: Mark[];
  panel?: "rsi" | "macd" | "vol";
  rsiN?: number;
  /** Volume bumps [candle number, times normal]. */
  vol?: [number, number][];
  /** RSI divergence: joins the price lows (or highs) and the RSI at these two candles. */
  div?: [number, number, ("lo" | "hi")?];
  /** Regular buys every `every` candles; `dip` makes the buys under the first average bigger. */
  dca?: { every: number; dip?: boolean };
  /** Grid bot lines between lo and hi. */
  grid?: { lo: number; hi: number; n: number };
}

export interface Candle { o: number; h: number; l: number; c: number; v: number }
export interface Built {
  n: number;
  candles: Candle[];
  mas: { label: string; v: number[] }[];
  bb: { up: number[]; mid: number[]; lo: number[] } | null;
  don: { up: number[]; lo: number[] } | null;
  vwap: number[] | null;
  rsi: number[];
  macd: { m: number[]; s: number[]; h: number[] };
  marks: (Omit<Mark, "i"> & { i: number })[];
  missing: string[];
  dots: { i: number; y: number; k: "buy" | "sell"; big?: boolean }[];
  avg: number | null;
  gridYs: number[];
  lo: number;
  hi: number;
}

const WARM = 90;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sma = (x: number[], n: number) => x.map((_, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - n + 1); k <= i; k++) { s += x[k]; c++; } return s / c; });
const ema = (x: number[], n: number) => { const a = 2 / (n + 1), out: number[] = []; x.forEach((v, i) => out.push(i ? out[i - 1] + a * (v - out[i - 1]) : v)); return out; };

export function build(spec: ChartSpec): Built {
  const n = spec.n ?? 64, noise = spec.noise ?? 1.1, rand = rng(spec.seed ?? 7);
  const pts = [...spec.pts].sort((a, b) => a[0] - b[0]);
  const base = (i: number) => {
    if (i <= pts[0][0]) { const lead = spec.lead ?? pts[0][1]; const f = (i + WARM) / (pts[0][0] + WARM); return lead + (pts[0][1] - lead) * Math.max(0, f); }
    for (let k = 1; k < pts.length; k++) if (i <= pts[k][0]) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; return y0 + ((y1 - y0) * (i - x0)) / (x1 - x0); }
    return pts[pts.length - 1][1];
  };
  const bump = new Map((spec.vol ?? []).map(([i, m]) => [i, m]));
  const pin = new Map(spec.force ?? []);
  const all: Candle[] = [];
  let prev = base(-WARM);
  for (let i = -WARM; i < n; i++) {
    const wob = (rand() * 2 - 1) * noise, c = pin.get(i) ?? base(i) + wob, o = prev;
    const h = Math.max(o, c) + rand() * noise * 0.9, l = Math.min(o, c) - rand() * noise * 0.9;
    const v = (0.55 + rand() * 0.5 + Math.abs(c - o) * 0.12) * (bump.get(i) ?? 1);
    all.push({ o, h, l, c, v });
    prev = c;
  }
  const closes = all.map((c) => c.c);
  const cut = <T,>(x: T[]) => x.slice(WARM);
  const candles = cut(all);

  const mas = (spec.ma ?? []).map(([p, label, kind]) => ({ label, v: cut(kind === "e" ? ema(closes, p) : sma(closes, p)) }));
  let bb: Built["bb"] = null;
  if (spec.bb) {
    const p = spec.bb, mid = sma(closes, p);
    const sd = closes.map((_, i) => { const a = closes.slice(Math.max(0, i - p + 1), i + 1); const m = mid[i]; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); });
    bb = { up: cut(mid.map((m, i) => m + 2 * sd[i])), mid: cut(mid), lo: cut(mid.map((m, i) => m - 2 * sd[i])) };
  }
  let don: Built["don"] = null;
  if (spec.don) {
    const p = spec.don;
    const up = all.map((_, i) => Math.max(...all.slice(Math.max(0, i - p), Math.max(1, i)).map((c) => c.h)));
    const lo = all.map((_, i) => Math.min(...all.slice(Math.max(0, i - p), Math.max(1, i)).map((c) => c.l)));
    don = { up: cut(up), lo: cut(lo) };
  }
  let vwap: number[] | null = null;
  if (spec.vwap) { let pv = 0, vv = 0; vwap = candles.map((c) => { pv += ((c.h + c.l + c.c) / 3) * c.v; vv += c.v; return pv / vv; }); }

  const rn = spec.rsiN ?? 14;
  const rsiAll: number[] = [];
  { let g = 0, l = 0; closes.forEach((c, i) => { if (!i) { rsiAll.push(50); return; } const d = c - closes[i - 1]; g = (g * (rn - 1) + Math.max(d, 0)) / rn; l = (l * (rn - 1) + Math.max(-d, 0)) / rn; rsiAll.push(l === 0 ? 100 : 100 - 100 / (1 + g / l)); }); }
  const rsi = cut(rsiAll);
  const e12 = ema(closes, 12), e26 = ema(closes, 26);
  const mLine = closes.map((_, i) => e12[i] - e26[i]);
  const sLine = ema(mLine, 9);
  const macd = { m: cut(mLine), s: cut(sLine), h: cut(mLine.map((v, i) => v - sLine[i])) };

  const crossUp = (a: number[], b: number[], i: number) => i > 0 && a[i - 1] <= b[i - 1] && a[i] > b[i];
  const cl = candles.map((c) => c.c);
  const flat = (v: number) => cl.map(() => v);
  const find = (ev: Ev, after: number): number => {
    for (let i = Math.max(1, after); i < n; i++) {
      const fast = mas.length > 1 ? mas[0].v : cl, slow = mas.length > 1 ? mas[1].v : mas[0]?.v;
      if (ev === "maUp" && slow && crossUp(fast, slow, i)) return i;
      if (ev === "maDn" && slow && crossUp(slow, fast, i)) return i;
      if (ev === "macdUp" && crossUp(macd.m, macd.s, i)) return i;
      if (ev === "macdDn" && crossUp(macd.s, macd.m, i)) return i;
      if (ev === "rsiLo" && crossUp(rsi, flat(30), i)) return i;
      if (ev === "rsiHi" && crossUp(flat(70), rsi, i)) return i;
      if (ev === "bbLo" && bb && cl[i] < bb.lo[i]) return i;
      if (ev === "bbHi" && bb && cl[i] > bb.up[i]) return i;
      if (ev === "donUp" && don && cl[i] > don.up[i]) return i;
      if (ev === "donDn" && don && cl[i] < don.lo[i]) return i;
    }
    return -1;
  };
  const missing: string[] = [];
  const marks: Built["marks"] = [];
  for (const m of spec.marks ?? []) {
    const i = typeof m.i === "number" ? m.i : find(m.i, m.after ?? 0);
    if (i < 0 || i >= n) { missing.push(`${m.i} (${m.t})`); continue; }
    marks.push({ ...m, i });
  }

  const dots: Built["dots"] = [];
  let avg: number | null = null;
  if (spec.dca) {
    let cost = 0, units = 0;
    for (let i = 2; i < n; i += spec.dca.every) {
      const big = !!spec.dca.dip && mas[0] && cl[i] < mas[0].v[i];
      const spend = big ? 2 : 1;
      cost += spend; units += spend / cl[i];
      dots.push({ i, y: cl[i], k: "buy", big });
    }
    avg = cost / units;
  }
  const gridYs: number[] = [];
  if (spec.grid) {
    const { lo, hi, n: g } = spec.grid;
    for (let k = 0; k < g; k++) gridYs.push(lo + ((hi - lo) * k) / (g - 1));
    for (let i = 1; i < n; i++) for (const y of gridYs) {
      if (cl[i - 1] > y && cl[i] <= y) dots.push({ i, y, k: "buy" });
      else if (cl[i - 1] < y && cl[i] >= y) dots.push({ i, y, k: "sell" });
    }
  }

  const ys = [
    ...candles.flatMap((c) => [c.h, c.l]),
    ...mas.flatMap((m) => m.v),
    ...(bb ? [...bb.up, ...bb.lo] : []),
    ...(spec.levels ?? []).map((l) => l.y),
    ...(spec.lines ?? []).flatMap((l) => [l.a[1], l.b[1]]),
    ...gridYs,
  ];
  const lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.2;
  return { n, candles, mas, bb, don, vwap, rsi, macd, marks, missing, dots, avg, gridYs, lo: lo - pad * 1.15, hi: hi + pad };
}
