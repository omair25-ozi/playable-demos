/* How many circles make an elephant? Circles turn on the edge of circles, each with its own size and steady speed (Fourier).
   The outline below is one closed line. The sizes and speeds are computed from it, nothing is placed by hand.
   drawCircles(ctx, W, H, t, {labels}) paints the picture for second t. Same input, same picture, any size. */
const CIRCLES_END = 15;
const CC = { paper: '#F4F3EF', ink: '#1D2930', mute: '#66747B', light: '#1C5DB8', mark: '#D4511B', line: '#9DB0B7' };
const cclamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), csm = (k) => { k = cclamp(k); return k * k * (3 - 2 * k); };
const con = (t, a, d = .5) => csm((t - a) / d), cfade = (t, a, b, d = .35) => con(t, a, d) * (1 - con(t, b, d));
/* one line: back, down around the ear, head, trunk, legs, tail */
const OUTLINE = [[22, 20], [34, 15], [47, 15], [56, 19], [55, 29], [57, 40], [63, 45], [68, 38], [68, 27], [62, 19], [66, 13], [74, 12], [81, 17], [85, 27], [88, 39], [92, 48], [98, 48], [101, 41],
  [106, 42], [106, 51], [100, 57], [91, 57], [84, 51], [80, 44], [75, 47], [72, 54], [72, 66], [73, 79], [67, 81], [60, 79], [60, 67], [54, 61], [44, 61], [38, 67], [38, 79], [31, 81], [25, 79], [25, 66], [20, 54],
  [17, 42], [14, 50], [12, 60], [8, 62], [9, 55], [11, 44], [14, 30]];
const LINE = (() => { // smooth curve through the points, then 720 places with equal distance
  const P = OUTLINE, n = P.length, q = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => P[(i + k + n) % n]); for (let s = 0; s < 40; s++) { const u = s / 40; q.push([0, 1].map((z) => .5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u * u + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u ** 3))); } }
  const L = [0]; for (let i = 1; i <= q.length; i++) { const a = q[i - 1], b = q[i % q.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const out = [], all = L.at(-1); for (let j = 0, i = 0; j < 720; j++) { const s = all * j / 720; while (L[i + 1] < s) i++; const u = (s - L[i]) / (L[i + 1] - L[i]), a = q[i], b = q[(i + 1) % q.length]; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
  return out;
})();
/* the circles: speed k (turns for one drawing, minus = the other way round), size r, start angle p. Biggest first. */
const TURNS = (() => { const N = LINE.length, all = [];
  for (let k = -150; k <= 150; k++) { let a = 0, b = 0; LINE.forEach(([x, y], j) => { const w = -2 * Math.PI * k * j / N; a += x * Math.cos(w) - y * Math.sin(w); b += x * Math.sin(w) + y * Math.cos(w); }); all.push({ k, r: Math.hypot(a, b) / N, p: Math.atan2(b, a) }); }
  const mid = all.find((c) => !c.k); return { x: mid.r * Math.cos(mid.p), y: mid.r * Math.sin(mid.p), list: all.filter((c) => c.k).sort((a, b) => b.r - a.r) };
})();
const tip = (n, s) => { let x = TURNS.x, y = TURNS.y; for (let i = 0; i < n; i++) { const c = TURNS.list[i], w = 2 * Math.PI * c.k * s + c.p; x += c.r * Math.cos(w); y += c.r * Math.sin(w); } return [x, y]; };
/* mean distance between the drawing with n circles and the outline, in percent of the width */
const circlesError = (n) => LINE.reduce((e, [x, y], j) => { const q = tip(n, j / LINE.length); return e + Math.hypot(q[0] - x, q[1] - y); }, 0) / LINE.length;
/* one drawing: soft start, steady speed, soft end */
const soft = (m, e = .06) => (m < e ? m * m / (2 * e) : m > 1 - e ? 1 - e - (1 - m) ** 2 / (2 * e) : m - e / 2) / (1 - e);
const ACTS = [{ n: 1, a: .5, b: 2.7, end: 3.0 }, { n: 4, a: 3.2, b: 5.9, end: 6.2 }, { n: 12, a: 6.4, b: 9.1, end: 9.4 }, { n: 60, a: 9.7, b: 13.2, end: 99 }];

function drawCircles(x, W, H, t, o = {}) {
  const { labels = true } = o, port = H > W, u = port ? W / 1080 : W / 1920, k = (port ? 9.4 : 10.4) * u, ox = (port ? 540 : 1050) * u - 57 * k, oy = (port ? 820 : 440) * u - 47.5 * k;
  const S = ([X, Y]) => [ox + X * k, oy + Y * k];
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = CC.paper; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
  const T = (s, X, Y, { size = 44, al = 'left', c = CC.ink, a = 1 } = {}) => { if (!labels || a <= 0) return; x.save(); x.globalAlpha = a; x.fillStyle = c; x.textAlign = al; x.font = `600 ${size * u}px Bahnschrift, "Segoe UI", system-ui, sans-serif`; x.fillText(s, X, Y); x.restore(); };
  for (const q of ACTS) {
    const see = con(t, q.a - .35, .3) * (1 - con(t, q.end - .1, .3)); if (see <= 0) continue;
    const run = soft(cclamp((t - q.a) / (q.b - q.a)));
    /* the line so far */
    const N = 720, last = Math.floor(run * N); x.save(); x.globalAlpha = see; x.strokeStyle = CC.light; x.lineWidth = 8 * u; x.beginPath();
    for (let j = 0; j <= last; j++) x[j ? 'lineTo' : 'moveTo'](...S(tip(q.n, j / N))); x.lineTo(...S(tip(q.n, run))); x.stroke(); x.restore();
    /* the circles */
    const gone = con(t, q.b + .05, .5); if (gone < 1) { x.save(); let [cx, cy] = [TURNS.x, TURNS.y];
      for (let i = 0; i < q.n; i++) { const c = TURNS.list[i], w = 2 * Math.PI * c.k * run + c.p, [X, Y] = S([cx, cy]); cx += c.r * Math.cos(w); cy += c.r * Math.sin(w); const e = S([cx, cy]);
        x.globalAlpha = see * (1 - gone) * .8; x.strokeStyle = CC.line; x.lineWidth = Math.max(1.6, 3 - i * .12) * u; x.beginPath(); x.arc(X, Y, c.r * k, 0, 7); x.stroke();
        x.globalAlpha = see * (1 - gone); x.strokeStyle = CC.ink; x.lineWidth = Math.max(2, 4.5 - i * .15) * u; x.beginPath(); x.moveTo(X, Y); x.lineTo(...e); x.stroke(); }
      x.globalAlpha = see * (1 - gone); x.fillStyle = CC.mark; x.beginPath(); x.arc(...S([cx, cy]), 12 * u, 0, 7); x.fill(); x.restore(); }
    T(String(q.n), port ? 70 * u : 90 * u, (port ? 210 : 190) * u, { size: 150, c: CC.ink, a: see }); T(q.n > 1 ? 'circles' : 'circle', port ? 74 * u : 94 * u, (port ? 266 : 246) * u, { size: 40, c: CC.mute, a: see });
  }
  const eye = csm((t - 13.35) / .3); if (eye > 0) { x.fillStyle = CC.ink; x.beginPath(); x.arc(...S([76.5, 24.5]), 11 * u * eye, 0, 7); x.fill(); }
  const say = (a, b, text) => { const w = cfade(t, a, b); text.split('|').forEach((s, i) => T(s, (port ? 70 : 90) * u, (port ? 1490 + 130 : 850 + 96) * u + i * 60 * u, { a: w })); };
  say(-1, 3.0, port ? 'How many turning circles|make an elephant?|One is not enough.' : 'How many turning circles make an elephant?|One is not enough.');
  say(3.2, 6.2, port ? 'Put smaller ones on its edge.|Each turns at its own speed.' : 'Put smaller circles on its edge.|Each one turns at its own steady speed.');
  say(6.4, 9.4, port ? 'Twelve circles.|Who is this going to be?' : 'Twelve circles. Who is this going to be?');
  say(9.6, 13.2, port ? 'Sixty circles, one line,|one elephant.' : 'Sixty circles, one line, one elephant.');
  say(13.5, 99, port ? 'With enough circles|you can draw any closed line.' : 'With enough circles you can draw any closed line.');
}
if (typeof module !== 'undefined') module.exports = { drawCircles, circlesError, TURNS, LINE, CIRCLES_END };
