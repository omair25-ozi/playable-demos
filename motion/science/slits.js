/* Two openings. Light waves go through one opening, then through two, and make dark and bright stripes.
   Every point of the wave field is computed: the sum of the two waves with their real distances (Huygens and Young).
   drawSlits(ctx, W, H, t, {labels}) paints the picture for second t. Same input, same picture, any size. */
const SLITS_END = 14;
const SC = { paper: [244, 243, 239], blue: [28, 93, 184], sand: [206, 188, 156], ink: '#1D2930', mute: '#66747B', mark: '#D4511B', band: '#F4F3EF' };
const sclamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ssm = (k) => { k = sclamp(k); return k * k * (3 - 2 * k); };
const son = (t, a, d = .5) => ssm((t - a) / d), sfade = (t, a, b, d = .4) => son(t, a, d) * (1 - son(t, b, d));
/* normal speed, slow motion while the two ways are compared, normal speed again */
const sspeed = (t) => 1 - .88 * son(t, 6.4, .5) + .88 * son(t, 11.7, .4);
const SRUN = (() => { const a = [0], h = 1 / 240; for (let i = 0; i < 16 * 240; i++) a.push(a[i] + sspeed((i + .5) * h) * h); return a; })();
const srun = (t) => { const q = sclamp(t, 0, 15.9) * 240, i = Math.floor(q); return SRUN[i] + (SRUN[i + 1] - SRUN[i]) * (q - i); };

/* sizes in units of u: wavelength, distance of the openings, distance to the screen */
function slitsGeometry(W, H) {
  const port = H > W, u = port ? W / 1080 : W / 1920;
  return { port, u, lam: 70 * u, d: 315 * u, D: 800 * u, near: (port ? 330 : 560) * u, mid: (port ? 540 : 425) * u, half: (port ? 540 : 425) * u,
    edge: (port ? 1490 : 850) * u, c: 330 * u, start: -230 * u };
}
/* how far each wave has come: opening 1 from the start, opening 2 from second 3.9 */
const slitsRun = (g, t) => ({ one: g.start + g.c * srun(t), two: g.c * (srun(t) - srun(4.1)) });
const amp = (g, r, s) => Math.sqrt(260 * g.u / (r + 260 * g.u)) * (1 + s / Math.max(r, 1)) / 2;
/* the wave of one opening at distance r, `run` = distance its first crest has come */
const front = (g, r, run) => sclamp((run - r) / (.5 * g.lam) + .5);
/* brightness on the screen at height v, 1 = both waves in step */
function slitsLight(g, t, v) {
  const q = slitsRun(g, t), r1 = Math.hypot(g.D, v + g.d / 2), r2 = Math.hypot(g.D, v - g.d / 2), k = 2 * Math.PI / g.lam;
  const a = amp(g, r1, g.D) * front(g, r1, q.one), b = amp(g, r2, g.D) * front(g, r2, q.two), top = amp(g, Math.hypot(g.D, g.d / 2), g.D);
  return (a * a + b * b + 2 * a * b * Math.cos(k * (r1 - r2))) / (4 * top * top);
}
/* height on the screen where one way is m wavelengths longer */
const slitsStripe = (g, m) => { const e = m * g.lam / 2, h = g.d / 2; return e * Math.sqrt(1 + g.D * g.D / (h * h - e * e)); };

let sbuf;
function drawSlits(x, W, H, t, o = {}) {
  const { labels = true } = o, g = slitsGeometry(W, H), { port, u, lam, d, D, near, mid, half, edge } = g, k = 2 * Math.PI / lam, q = slitsRun(g, t);
  const P = (s, v) => port ? [mid + v, near + s] : [near + s, mid + v];
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = SC.band; x.fillRect(0, 0, W, H);
  /* the wave field, one value for every 2 x 2 pixels */
  const step = 2, gw = Math.ceil(W / step), gh = Math.ceil(edge / step);
  if (!sbuf || sbuf.width !== gw || sbuf.height !== gh) { sbuf = document.createElement('canvas'); sbuf.width = gw; sbuf.height = gh; }
  const bx = sbuf.getContext('2d'), im = bx.createImageData(gw, gh), px = im.data, ph = k * q.one, open2 = q.two > -.5 * lam;
  for (let j = 0, n = 0; j < gh; j++) for (let i = 0; i < gw; i++, n += 4) {
    const X = (i + .5) * step, Y = (j + .5) * step, s = port ? Y - near : X - near, v = port ? X - mid : Y - mid; let f = 0;
    if (s < 0) f = .72 * front(g, s, q.one) * Math.cos(k * s - ph);
    else if (s < D) {
      const r1 = Math.hypot(s, v + d / 2), e1 = front(g, r1, q.one); if (e1 > 0) f += amp(g, r1, s) * e1 * Math.cos(k * r1 - ph);
      if (open2) { const r2 = Math.hypot(s, v - d / 2), e2 = front(g, r2, q.two); if (e2 > 0) f += amp(g, r2, s) * e2 * Math.cos(k * r2 - ph); }
    }
    const c = f > 0 ? SC.blue : SC.sand, a = Math.min(1, Math.abs(f) * (f > 0 ? .62 : .5));
    for (let z = 0; z < 3; z++) px[n + z] = SC.paper[z] + (c[z] - SC.paper[z]) * a; px[n + 3] = 255;
  }
  bx.putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(sbuf, 0, 0, gw * step, gh * step);
  const line = (pts, col, w, al = 1, dash) => { x.save(); x.globalAlpha = al; x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; if (dash) x.setLineDash(dash); x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); x.restore(); };
  /* the screen behind: how bright is every height */
  const [sx, sy] = P(D, -half); x.fillStyle = SC.band; if (port) x.fillRect(0, sy, W, edge - sy + 2); else x.fillRect(sx, 0, W - sx, edge + 2);
  const lit = []; for (let v = -half; v <= half; v += 2 * u) lit.push([v, slitsLight(g, t, v)]);
  for (const [v, I] of lit) { const [X, Y] = P(D + 8 * u, v); x.fillStyle = `rgba(${SC.blue},${sclamp(I)})`; if (port) x.fillRect(X - u, Y, 2.4 * u, 62 * u); else x.fillRect(X, Y - u, 62 * u, 2.4 * u); }
  line(lit.map(([v, I]) => P(D + (96 + 210 * I) * u, v)), SC.ink, 4 * u, son(t, .6));
  line([P(D + 4 * u, -half), P(D + 4 * u, half)], SC.ink, 7 * u);
  /* the wall with its openings; the second one is a door that slides away */
  const gap = 22 * u, door = son(t, 3.75, .45), th = 16 * u, wall = (a, b) => { x.fillStyle = SC.ink; const [X, Y] = P(-th / 2, a); if (port) x.fillRect(X, Y, b - a, th); else x.fillRect(X, Y, th, b - a); };
  wall(-half - 9 * u, -d / 2 - gap); wall(-d / 2 + gap, d / 2 - gap); wall(d / 2 - gap + 2 * gap * door, half + 9 * u);
  /* two ways to one place on the screen: a dark one, then a bright one */
  const show = sfade(t, 6.7, 11.6, .4), T = (s, X, Y, { size = 42, al = 'left', c = SC.ink, a = 1 } = {}) => { if (!labels || a <= 0) return; x.save(); x.globalAlpha = a; x.fillStyle = c; x.textAlign = al; x.font = `600 ${size * u}px Bahnschrift, "Segoe UI", system-ui, sans-serif`; x.fillText(s, X, Y); x.restore(); };
  if (show > 0) {
    x.save(); x.globalAlpha = .62 * show; x.fillStyle = SC.band; const [X, Y] = P(th / 2, -half); if (port) x.fillRect(0, Y, W, D - th / 2); else x.fillRect(X, 0, D - th / 2, edge); x.restore();
    const go = ssm((t - 9.1) / .7), v = slitsStripe(g, .5) + (slitsStripe(g, 1) - slitsStripe(g, .5)) * go, end = P(D, v);
    for (const [h, col] of [[-d / 2, SC.mark], [d / 2, `rgb(${SC.blue})`]]) {
      const L = Math.hypot(D, v - h), n = [-(v - h) / L, D / L], pts = [], grow = son(t, 6.75, .9);
      line([P(0, h), P(D * grow, h + (v - h) * grow)], col, 2.5 * u, .4 * show);
      for (let s = 0; s <= L * grow; s += 2 * u) { const y = 19 * u * Math.cos(k * s - ph) * sclamp(s / (.4 * lam)); pts.push(P(D * s / L + n[0] * y, h + (v - h) * s / L + n[1] * y)); }
      if (pts.length > 1) line(pts, col, 6 * u, show);
    }
    x.save(); x.globalAlpha = show * son(t, 7.4, .4); x.lineWidth = 5 * u; x.strokeStyle = SC.ink; x.fillStyle = SC.band; x.beginPath(); x.arc(...end, 17 * u, 0, 7); x.fill(); x.stroke(); x.fillStyle = `rgba(${SC.blue},${sclamp(slitsLight(g, t, v))})`; x.beginPath(); x.arc(...end, 15 * u, 0, 7); x.fill(); x.restore();
    const at = P(D + (port ? 0 : 330) * u, v), way = (s, a, c) => T(s, port ? sclamp(at[0], 150 * u, W - 150 * u) : W - 40 * u, port ? near + D + 380 * u : at[1] + 14 * u, { al: port ? 'center' : 'right', size: 50, c, a });
    way('dark', show * son(t, 7.8, .4) * (1 - son(t, 9.0, .3)), SC.ink); way('bright', show * son(t, 9.7, .4), `rgb(${SC.blue})`);
  }
  /* sentences under the picture */
  const say = (a, b, text) => { const w = sfade(t, a, b, .35); text.split('|').forEach((s, i) => T(s, (port ? 70 : 90) * u, edge + (port ? 130 : 96) * u + i * 60 * u, { a: w, size: 44 })); };
  T('brightness on the screen', port ? W - 60 * u : W - 40 * u, port ? edge + 40 * u : edge + 44 * u, { al: 'right', size: 28, c: SC.mute, a: son(t, 12.2, .5) });
  say(.4, 3.4, 'Light is a wave. Behind a small opening|it spreads out in half circles.');
  say(3.8, 6.4, 'Open a second one beside it.|Now two waves cross.');
  say(6.8, 9.0, 'To this place one way is half a wave longer.|Crest meets trough: dark.');
  say(9.4, 11.6, 'Here it is one whole wave longer.|Crest meets crest: bright.');
  say(12.0, 99, port ? 'So light plus light|can make darkness.' : 'So light plus light can make darkness.');
}
if (typeof module !== 'undefined') module.exports = { drawSlits, slitsGeometry, slitsLight, slitsStripe, SLITS_END };
