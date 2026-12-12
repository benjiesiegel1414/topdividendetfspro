// Payout Stability Score (1 to 10) for one ETF, from its full price and payout history since inception.
// Used by scripts/fetch-returns.mjs, which writes data/stability.json.
//
// Method (also explained to members in the FAQ):
//   1. Each payout is turned into a yearly rate (amount x payouts per year). Weekly and monthly payers are compared
//      quarter by quarter (average rate in each calendar quarter); quarterly and slower payers year by year (total of
//      each year's worth of payouts), so seasonal payouts don't look like cuts.
//   2. Four parts, each scored 0 to 10:
//      - Payout consistency (30%): median change from one period to the next. Raises count half as much as cuts.
//      - Payout trend (25%): yearly growth of the payout rate from the first year to the latest year.
//      - Price trend (25%): yearly change in the share price since inception (price decay shows up here).
//      - Cut frequency (20%): share of periods where the payout fell more than 10%.
//   3. Weighted total, rounded to 1..10. Funds with under 3 years of history are pulled toward 5 (good scores only),
//      so a short run can't earn a top score. Fewer than 6 payouts or under 6 months of trading: not scored yet.
const DAY = 864e5;

function lin(x, pts) {
  if (x <= pts[0][0]) return pts[0][1];
  if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, va] = pts[i], [b, vb] = pts[i + 1];
    if (x >= a && x <= b) return va + (vb - va) * (x - a) / (b - a);
  }
  return pts[pts.length - 1][1];
}
const r1 = v => Math.round(v * 10) / 10;
const median = a => { const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// close: [[ms, splitAdjustedClose], ...] oldest first; divs: [[ms, amountPerShare], ...]
export function stability(close, divs) {
  if (!close || close.length < 2) return null;
  divs = (divs || []).filter(d => d[1] > 0).sort((a, b) => a[0] - b[0]);
  const [t0, p0] = close[0], [t1, p1] = close[close.length - 1];
  const yrs = (t1 - t0) / (365.25 * DAY);
  const base = { yrs: r1(yrs), n: divs.length, since: new Date(t0).toISOString().slice(0, 10) };
  if (divs.length < 6 || yrs < 0.5) return { ...base, score: null };

  // Each payout becomes a yearly rate: amount x payouts per year, using the spacing around that payout
  // (snapped to weekly, monthly, quarterly, semiannual or annual), so a fund that changes frequency is still fair.
  const SNAP = [7, 14, 30.44, 91.31, 182.6, 365.25];
  const gapAt = i => {
    const g = [];
    if (i > 0) g.push((divs[i][0] - divs[i - 1][0]) / DAY);
    if (i < divs.length - 1) g.push((divs[i + 1][0] - divs[i][0]) / DAY);
    const v = g.length === 2 ? Math.min(...g) : g[0];
    return SNAP.reduce((best, x) => Math.abs(Math.log(x / v)) < Math.abs(Math.log(best / v)) ? x : best, SNAP[0]);
  };
  const rates = divs.map((d, i) => { const gp = gapAt(i); return [d[0], d[1] * 365.25 / gp, gp]; });
  const recentGap = rates.slice(-6).map(r => r[2]).sort((x, y) => x - y)[Math.floor(Math.min(6, rates.length) / 2)];
  const slow = recentGap > 45;
  const ser = [];
  if (!slow) {
    // average yearly rate in each calendar quarter
    const q = new Map();
    for (const [t, r] of rates) { const d = new Date(t), key = d.getUTCFullYear() * 4 + Math.floor(d.getUTCMonth() / 3); (q.get(key) || q.set(key, []).get(key)).push(r); }
    for (const v of [...q.keys()].sort((x, y) => x - y).map(k => q.get(k))) ser.push(v.reduce((a, b) => a + b, 0) / v.length);
  } else {
    // total paid over each run of a year's worth of payouts (seasonal payouts compare like with like)
    const per = Math.max(1, Math.round(365.25 / recentGap));
    for (let i = divs.length; i - per >= 0; i -= per) ser.unshift(divs.slice(i - per, i).reduce((a, d) => a + d[1], 0));
  }
  if (ser.length < 3) return { ...base, score: null };

  const ch = ser.slice(1).map((v, i) => ser[i] > 0 ? (v - ser[i]) / ser[i] : null).filter(v => v != null);
  const vol = ch.length ? median(ch.map(c => Math.abs(c) * (c > 0 ? 0.5 : 1))) : 0;
  const cuts = ch.length ? ch.filter(c => c < -0.10).length / ch.length : 0;
  const perYear = slow ? 1 : 4;
  const kk = Math.min(perYear, Math.max(1, Math.floor(ser.length / 3)));
  const first = ser.slice(0, kk).reduce((s, v) => s + v, 0) / kk, last = ser.slice(-kk).reduce((s, v) => s + v, 0) / kk;
  const span = Math.max(0.5, (ser.length - kk) / perYear);
  const payCagr = first > 0 && last > 0 ? Math.pow(last / first, 1 / span) - 1 : -1;
  const pxCagr = Math.pow(p1 / p0, 1 / Math.max(yrs, 0.5)) - 1;

  const sv = lin(vol * 100, [[0, 10], [5, 8.5], [15, 4], [30, 0]]);
  const sc = lin(cuts * 100, [[0, 10], [15, 6], [35, 2], [50, 0]]);
  const sp = lin(payCagr * 100, [[-30, 0], [-10, 3], [0, 7], [5, 10]]);
  const sx = lin(pxCagr * 100, [[-30, 0], [-10, 3], [0, 7.5], [3, 10]]);
  const raw = 0.30 * sv + 0.20 * sc + 0.25 * sp + 0.25 * sx;
  const conf = Math.min(1, yrs / 3);
  const adj = raw > 5 ? 5 + (raw - 5) * conf : raw;
  const score = Math.max(1, Math.min(10, Math.round(adj)));

  // yearly totals for the scorecard chart: [year, paid per share that year, year-end price]
  const years = {};
  for (const [t, a] of divs) { const y = new Date(t).getUTCFullYear(); (years[y] = years[y] || [0, null])[0] += a; }
  for (const [t, c] of close) { const y = new Date(t).getUTCFullYear(); if (years[y]) years[y][1] = c; else years[y] = [0, c]; }
  const yearly = Object.keys(years).map(Number).sort((a, b) => a - b).map(y => [y, Math.round(years[y][0] * 10000) / 10000, years[y][1] == null ? null : Math.round(years[y][1] * 100) / 100]);

  return { ...base, score, raw: Math.round(raw * 100) / 100, parts: [r1(sv), r1(sc), r1(sp), r1(sx)],
    vol: r1(vol * 100), cuts: Math.round(cuts * 100), pay: r1(payCagr * 100), px: r1(pxCagr * 100),
    p0: Math.round(p0 * 100) / 100, p1: Math.round(p1 * 100) / 100, yearly };
}
