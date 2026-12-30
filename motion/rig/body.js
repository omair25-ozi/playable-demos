// The little one, drawn by numbers: round shapes melted together, turned into one mesh, tied to bones.
// Every shape belongs to a bone, so the skin weights come from the same numbers as the skin itself.
export const BONES = {               // name: [parent, x, y, z]   (Y up, looks towards +Z, left hand is +X)
  root: [null, 0, 0, 0], hips: ['root', 0, .60, 0], spine: ['hips', 0, .78, 0], chest: ['spine', 0, .96, .0], neck: ['chest', 0, 1.13, .02], head: ['neck', 0, 1.24, .03], jaw: ['head', 0, 1.33, .12],
  tail1: ['hips', 0, .56, -.24], tail2: ['tail1', 0, .40, -.54], tail3: ['tail2', 0, .27, -.80], tail4: ['tail3', 0, .21, -1.04],
};
for (const [s, k] of [['L', 1], ['R', -1]]) Object.assign(BONES, {
  ['shoulder' + s]: ['chest', .20 * k, 1.03, .02], ['arm' + s]: ['shoulder' + s, .30 * k, 1.01, .03], ['fore' + s]: ['arm' + s, .47 * k, .85, .08], ['hand' + s]: ['fore' + s, .56 * k, .68, .17],
  ['thigh' + s]: ['hips', .20 * k, .54, .01], ['shin' + s]: ['thigh' + s, .24 * k, .32, .06], ['foot' + s]: ['shin' + s, .24 * k, .11, .0], ['toes' + s]: ['foot' + s, .25 * k, .06, .16],
});
export const MOUTH = { y: 1.272, z: .60, w: .215, h: .052 };
export const EYES = { x: .205, y: 1.585, z: .335, r: .150 };

// shapes: [bone, kind, numbers, softness of the joint, colour]
const S = [];
const ball = (b, x, y, z, rx, ry, rz, k, c = 0) => S.push([b, 0, [x, y, z, rx, ry ?? rx, rz ?? rx], k, c]);
const rod = (b, a, c2, r1, r2, k, c = 0) => S.push([b, 1, [...a, ...c2, r1, r2], k, c]);
ball('hips', 0, .60, 0, .385, .33, .345, .10); ball('spine', 0, .78, .015, .35, .28, .325, .10); ball('chest', 0, .97, 0, .275, .22, .25, .10); rod('neck', [0, 1.05, .01], [0, 1.22, .02], .20, .215, .09);
ball('head', 0, 1.53, .02, .475, .415, .43, .08); ball('head', 0, 1.355, .335, .315, .215, .275, .11); ball('head', 0, 1.44, .50, .15, .10, .10, .09);
for (const k of [1, -1]) { const s = k > 0 ? 'L' : 'R', m = p => [p[0] * k, p[1], p[2]];
  ball('head', .275 * k, 1.36, .24, .175, .165, .17, .08);
  rod('shoulder' + s, m([.17, 1.03, .02]), m([.29, 1.01, .03]), .11, .10, .07); rod('arm' + s, m([.30, 1.01, .03]), m([.47, .85, .08]), .100, .088, .05); rod('fore' + s, m([.47, .85, .08]), m([.555, .70, .16]), .086, .080, .035);
  ball('hand' + s, .575 * k, .645, .195, .088, .092, .085, .035);
  rod('hand' + s, m([.545, .62, .225]), m([.525, .575, .285]), .042, .034, .022); rod('hand' + s, m([.60, .60, .215]), m([.615, .545, .265]), .042, .034, .022); rod('hand' + s, m([.635, .64, .17]), m([.68, .60, .195]), .040, .033, .022);
  rod('thigh' + s, m([.19, .53, .01]), m([.24, .33, .055]), .185, .150, .07); rod('shin' + s, m([.24, .32, .06]), m([.24, .13, .01]), .143, .118, .04);
  ball('foot' + s, .245 * k, .085, .055, .135, .085, .15, .04); for (const [tx, tz] of [[.165, .185], [.25, .215], [.335, .18]]) ball('toes' + s, tx * k, .062, tz, .060, .060, .068, .035);
}
rod('tail1', [0, .57, -.20], [0, .40, -.54], .27, .185, .10); rod('tail2', [0, .40, -.54], [0, .27, -.80], .185, .125, .05); rod('tail3', [0, .27, -.80], [0, .21, -1.04], .125, .080, .04); rod('tail4', [0, .21, -1.04], [0, .235, -1.27], .080, .038, .03);
const spikes = [['head', 1.905, .06, .085], ['head', 1.86, -.17, .105], ['head', 1.70, -.375, .105], ['neck', 1.36, -.335, .085], ['chest', 1.10, -.265, .095], ['spine', .88, -.315, .105], ['tail1', .665, -.42, .105], ['tail2', .515, -.66, .090], ['tail3', .37, -.885, .072], ['tail4', .285, -1.08, .052]];
for (const [b, y, z, r] of spikes) { const n = Math.hypot(y - (b === 'head' ? 1.5 : y - .06), z - (b === 'head' ? 0 : z + .05)) || 1, dy = b === 'head' ? (y - 1.5) / n : .77, dz = b === 'head' ? z / n : -.64; rod(b, [0, y - dy * r * .5, z - dz * r * .5], [0, y + dy * r * .75, z + dz * r * .75], r * .78, r * .34, .018, 1); }

const one = (s, x, y, z) => { const p = s[2];
  if (!s[1]) { const ax = (x - p[0]) / p[3], ay = (y - p[1]) / p[4], az = (z - p[2]) / p[5], k0 = Math.hypot(ax, ay, az), k1 = Math.hypot(ax / p[3], ay / p[4], az / p[5]); return k1 < 1e-9 ? -Math.min(p[3], p[4], p[5]) : k0 * (k0 - 1) / k1; }
  const bx = p[3] - p[0], by = p[4] - p[1], bz = p[5] - p[2], qx = x - p[0], qy = y - p[1], qz = z - p[2], t = Math.max(0, Math.min(1, (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(qx - bx * t, qy - by * t, qz - bz * t) - (p[6] + (p[7] - p[6]) * t); };
const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const cave = (x, y, z) => { const M = MOUTH, lift = .035 * (x / M.w) ** 2; const ax = x / (M.w * 1.02), ay = (y - M.y - lift) / M.h, az = (z - .44) / .27, k0 = Math.hypot(ax, ay, az), k1 = Math.hypot(ax / M.w, ay / M.h, az / .27); return k1 < 1e-9 ? -M.h : k0 * (k0 - 1) / k1; };
export function skin(x, y, z) { let d = 9; for (const s of S) { const e = one(s, x, y, z); if (e < d + s[3]) d = melt(e, d, s[3]); }
  for (const k of [1, -1]) { const e = Math.hypot(x - EYES.x * k, y - EYES.y, z - EYES.z) - EYES.r * .97; d = -melt(-d, e, .02); }
  const c = cave(x, y, z); return -melt(-d, c, .030); }
export const inCave = (x, y, z) => cave(x, y, z);

// surface nets: one point per cell that the skin passes through, one quad per crossed grid edge
export function mesh(h = .0165) {
  const lo = [-.76, -.03, -1.36], hi = [.76, 2.06, .74], n = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  const coarse = 4; // far away from the skin only every 4th point is needed
  for (let k = 0; k < nz; k += coarse) for (let j = 0; j < ny; j += coarse) for (let i = 0; i < nx; i += coarse) {
    const c = skin(lo[0] + (i + 1.5) * h, lo[1] + (j + 1.5) * h, lo[2] + (k + 1.5) * h), far = Math.abs(c) > h * coarse * 1.6;
    for (let c3 = k; c3 < Math.min(nz, k + coarse); c3++) for (let b = j; b < Math.min(ny, j + coarse); b++) for (let a = i; a < Math.min(nx, i + coarse); a++) F[at(a, b, c3)] = far ? c : skin(lo[0] + a * h, lo[1] + b * h, lo[2] + c3 * h); }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], Q = [], E = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let c = 0, x = 0, y = 0, z = 0;
    for (const e of E) { const a = F[at(i + e[0], j + e[1], k + e[2])], b = F[at(i + e[3], j + e[4], k + e[5])]; if ((a < 0) === (b < 0)) continue; const t = a / (a - b); x += e[0] + (e[3] - e[0]) * t; y += e[1] + (e[4] - e[1]) * t; z += e[2] + (e[5] - e[2]) * t; c++; }
    if (c) { id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / c) * h, lo[1] + (j + y / c) * h, lo[2] + (k + z / c) * h); } }
  const face = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? Q.push(a, b, c, a, c, d) : Q.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = F[at(i, j, k)] < 0;
    if (a !== F[at(i + 1, j, k)] < 0) face(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], a);
    if (a !== F[at(i, j + 1, k)] < 0) face(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], a);
    if (a !== F[at(i, j, k + 1)] < 0) face(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], a); }
  const N = new Float32Array(P.length), g = .004; for (let i = 0; i < P.length; i += 3) for (let r = 0; r < 2; r++) { // slide every point onto the true skin and take its true normal
    const [x, y, z] = [P[i], P[i + 1], P[i + 2]], d = skin(x, y, z), a = skin(x + g, y, z) - skin(x - g, y, z), b = skin(x, y + g, z) - skin(x, y - g, z), c = skin(x, y, z + g) - skin(x, y, z - g), l = Math.hypot(a, b, c) || 1;
    if (!r && Math.abs(d) < h) { P[i] -= a / l * d; P[i + 1] -= b / l * d; P[i + 2] -= c / l * d; } N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; }
  return { pos: new Float32Array(P), nor: N, idx: new Uint32Array(Q) };
}
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function weights(pos) { const names = Object.keys(BONES), V = pos.length / 3, I = new Uint16Array(V * 4), W = new Float32Array(V * 4);
  for (let v = 0; v < V; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], w = new Map();
    let near = 9; const D = S.map(s => { const d = one(s, x, y, z); near = Math.min(near, d); return d; });
    S.forEach((s, i) => { const e = Math.exp(-(D[i] - near) / .034); if (e > .01) w.set(s[0], Math.max(w.get(s[0]) || 0, e)); });
    const line = MOUTH.y + .035 * (x / MOUTH.w) ** 2, u = Math.min(1.3, Math.abs(x) / MOUTH.w), soft = .10 * sm(.45, 1.1, u), j = sm(.010 + soft * .8, -.030 - soft, y - line) * sm(.10, .34, z) * sm(1.02, 1.16, y); // everything under the mouth line follows the jaw, fading into the throat
    let sum = 0; for (const e of w.values()) sum += e; for (const [b, e] of w) w.set(b, e / sum * (1 - j)); if (j > 0) w.set('jaw', (w.get('jaw') || 0) + j);
    const top = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4); sum = top.reduce((a, b) => a + b[1], 0); top.forEach(([b, e], i) => { I[v * 4 + i] = names.indexOf(b); W[v * 4 + i] = e / sum; }); }
  return { I, W, names };
}
const hex = c => [c >> 16 & 255, c >> 8 & 255, c & 255].map(v => (v / 255) ** 2.2), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const COL = { body: hex(0x3fc49c), dark: hex(0x2f9f86), belly: hex(0xfff1cf), spike: hex(0xff8e5e), mouth: hex(0x7a1f33), cheek: hex(0xff6a8c) };
export function colours(pos) { const C = new Float32Array(pos.length); const dots = [[.30, 1.72, -.12, .075], [-.34, 1.62, -.16, .06], [.38, 1.50, -.10, .05], [-.20, 1.83, -.10, .055], [.30, .72, -.20, .07], [-.33, .66, -.14, .08], [-.27, .86, -.16, .05], [.20, .48, -.52, .06], [-.17, .47, -.60, .05]];
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2]; let c = COL.body;
    c = mix(c, COL.dark, .55 * sm(.05, -.35, z) * sm(.4, .9, y)); for (const [a, b, d, r] of dots) c = mix(c, COL.dark, .8 * sm(r, r - .018, Math.hypot(x - a, y - b, z - d)));
    const bx = x / .265, by = (y - .73) / .335, e = Math.hypot(bx, by); if (z > .05) c = mix(c, COL.belly, sm(1.0, .93, e)); // belly
    const m = Math.hypot(x / .30, (y - 1.245) / .115); if (z > .30) c = mix(c, COL.belly, sm(1.02, .90, m) * sm(1.30, 1.235, y)); // chin
    if (y < .30 && z < -.3) c = mix(c, COL.belly, .6 * sm(.02, .0, y - .12)); for (const k of [1, -1]) c = mix(c, COL.cheek, .80 * sm(.092, .015, Math.hypot(x - .355 * k, y - 1.39, (z - .33) * .8)));
    let best = 9, col = 0; for (const s of S) { const d = one(s, x, y, z); if (d < best) { best = d; col = s[4]; } } if (col) c = COL.spike;
    const q = inCave(x, y, z); if (q < .012 && z < .70 && skinless(x, y, z) < -.012) c = mix(c, COL.mouth, sm(-.012, -.040, skinless(x, y, z))); C.set(c, i); }
  return C; }
export function skinless(x, y, z) { let d = 9; for (const s of S) { const e = one(s, x, y, z); if (e < d + s[3]) d = melt(e, d, s[3]); } return d; }
// Face shapes that are pushed into the skin itself. Each returns [dx,dy,dz] for one point.
export const SHAPES = {
  mouthClose: (x, y, z) => { const M = MOUTH, lift = .035 * (x / M.w) ** 2, u = Math.min(1, Math.abs(x) / M.w), half = M.h * Math.sqrt(Math.max(0, 1 - u * u)) * .97, d = y - M.y - lift, f = sm(.12, .26, z); if (!half) return [0, 0, 0]; const a = Math.abs(d); return [0, -Math.sign(d) * (a < half ? a : half * Math.exp(-(a - half) / .075)) * f, 0]; },
  smileL: (x, y, z) => corner(x, y, z, 1, .078, .030, -.030), smileR: (x, y, z) => corner(x, y, z, -1, .078, .030, -.030),
  frownL: (x, y, z) => corner(x, y, z, 1, -.098, .006, -.012), frownR: (x, y, z) => corner(x, y, z, -1, -.098, .006, -.012),
  mouthNarrow: (x, y, z) => { const f = blob(x, y - MOUTH.y, 0, .30, .13) * sm(.22, .40, z); return [-x * .42 * f, 0, .035 * f]; },
  lipUpL: (x, y, z) => lip(x, y, z, 1), lipUpR: (x, y, z) => lip(x, y, z, -1),
  cheeksUp: (x, y, z) => { let o = [0, 0, 0]; for (const k of [1, -1]) { const f = Math.exp(-(((x - .30 * k) / .13) ** 2 + ((y - 1.39) / .11) ** 2 + ((z - .30) / .20) ** 2)); o = [o[0] + .022 * k * f, o[1] + .045 * f, o[2] + .028 * f]; } return o; },
  puff: (x, y, z) => { let o = [0, 0, 0]; for (const k of [1, -1]) { const f = Math.exp(-(((x - .27 * k) / .13) ** 2 + ((y - 1.32) / .11) ** 2 + ((z - .30) / .18) ** 2)); o = [o[0] + .075 * k * f, o[1], o[2] + .03 * f]; } return o; },
};
const blob = (a, b, c, ra, rb) => Math.exp(-((a / ra) ** 2 + (b / rb) ** 2 + c * c));
const corner = (x, y, z, k, up, out, back) => { const M = MOUTH, u = x * k / M.w; if (u < 0) return [0, 0, 0]; const bend = sm(.05, 1.05, u) * Math.exp(-(((y - M.y - .02) / .13) ** 2)) * sm(.14, .32, z) * (u > 1 ? Math.exp(-(((u - 1) / .55) ** 2)) : 1); return [out * k * bend, up * bend, back * bend]; };
const lip = (x, y, z, k) => { const M = MOUTH, f = Math.exp(-(((x - .10 * k) / .085) ** 2 + ((y - M.y - .055) / .085) ** 2)) * sm(.30, .46, z) * sm(-.02, .03, y - M.y); return [0, .062 * f, .012 * f]; };

export const front = (x, y) => { let z = .9; for (let i = 0; i < 60; i++) { const e = Math.min(skin(x, y, z), Math.hypot(Math.abs(x) - EYES.x, y - EYES.y, z - EYES.z) - EYES.r * 1.05); if (e < .0008) break; z -= e * .85; if (z < -.6) break; } return z; };
