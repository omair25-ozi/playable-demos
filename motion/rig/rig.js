// Bones, eyes, lids, brows, teeth, tongue, face controls, and leg/arm solving. One object `rig` runs everything.
import * as THREE from 'three';
import { BONES, EYES, MOUTH, SHAPES, front, mesh as makeSkin, weights, colours } from './body.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
export const eul = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
export const CONTROLS = { // name: [lowest, highest, resting value, what it does]
  jaw: [0, 1, 0, 'opens the mouth'], smileL: [0, 1, 0, 'left corner up'], smileR: [0, 1, 0, 'right corner up'], frownL: [0, 1, 0, 'left corner down'], frownR: [0, 1, 0, 'right corner down'],
  mouthNarrow: [-1, 1, 0, 'minus = wide, plus = small round'], lipUpL: [0, 1, 0, 'left upper lip up'], lipUpR: [0, 1, 0, 'right upper lip up'], tongueOut: [0, 1, 0, 'tongue out'], cheeksUp: [0, 1, 0, 'cheeks push up'], puff: [0, 1, 0, 'cheeks full of air'],
  blinkL: [0, 1, 0, 'left eye closes'], blinkR: [0, 1, 0, 'right eye closes'], wide: [0, 1, 0, 'eyes wide open'], lowerL: [0, 1, 0, 'left lower lid up'], lowerR: [0, 1, 0, 'right lower lid up'],
  browUpL: [-1, 1, 0, 'left brow down / up'], browUpR: [-1, 1, 0, 'right brow down / up'], browTiltL: [-1, 1, 0, 'left brow: minus = sad, plus = angry'], browTiltR: [-1, 1, 0, 'right brow: minus = sad, plus = angry'],
  lookX: [-1, 1, 0, 'eyes to its right / left'], lookY: [-1, 1, 0, 'eyes down / up'], pupil: [-1, 1, 0, 'pupils small / big'],
};
const both = (n, v) => ({ [n + 'L']: v, [n + 'R']: v });
export const EMOTIONS = { // the six faces at full strength; body = small extra angles for head, chest, shoulders
  happy: { ...both('smile', 1), jaw: .42, cheeksUp: 1, ...both('lower', .45), ...both('browUp', .45), ...both('browTilt', -.10), mouthNarrow: -.35, pupil: .25, body: { head: [-.10, 0, .05], chest: [-.07, 0, 0], shoulder: .10 } },
  sad: { ...both('frown', 1), mouthNarrow: .12, ...both('blink', .30), ...both('browUp', .30), ...both('browTilt', -1), lookY: -.55, pupil: .45, body: { head: [.16, 0, .07], chest: [.12, 0, 0], shoulder: -.24 } },
  angry: { ...both('frown', 1), jaw: 0, ...both('lipUp', .12), ...both('blink', .30), ...both('lower', .30), ...both('browUp', -.80), ...both('browTilt', 1), mouthNarrow: -.15, pupil: -.35, puff: .35, body: { head: [.14, 0, 0], chest: [.05, 0, 0], shoulder: .30 } },
  scared: { ...both('frown', .55), jaw: .34, mouthNarrow: -.55, wide: 1, ...both('browUp', .85), ...both('browTilt', -.85), pupil: -.75, body: { head: [-.07, 0, 0], chest: [-.10, 0, 0], shoulder: .42 } },
  surprised: { jaw: .80, mouthNarrow: .85, wide: 1, ...both('browUp', 1), ...both('browTilt', -.05), pupil: -.15, body: { head: [-.14, 0, 0], chest: [-.08, 0, 0], shoulder: .16 } },
  disgusted: { frownL: .55, frownR: .9, jaw: .20, lipUpL: 1, lipUpR: .35, tongueOut: .75, blinkL: .52, blinkR: .28, ...both('lower', .60), browUpL: -.70, browUpR: -.10, browTiltL: .60, browTiltR: .15, lookX: .35, cheeksUp: .30, body: { head: [-.06, -.30, -.10], chest: [-.06, -.10, 0], shoulder: .16 } },
};
export function face(name, s = 1, into = {}) { const e = EMOTIONS[name]; if (!e) return into; for (const [k, v] of Object.entries(e)) if (k !== 'body') into[k] = (into[k] || 0) + v * s; return into; }

export function build({ h = .0165, ready = null } = {}) {
  const g = ready ? ready.g : makeSkin(h), w = ready ? ready.w : weights(g.pos), col = ready ? ready.col : colours(g.pos), geo = new THREE.BufferGeometry(), n = g.pos.length;
  geo.setAttribute('position', new THREE.BufferAttribute(g.pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(w.I, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(w.W, 4)); geo.setIndex(new THREE.BufferAttribute(g.idx, 1));
  const names = Object.keys(SHAPES), P = [], N = []; const tmp = new THREE.BufferGeometry(); tmp.setIndex(geo.index);
  const normalsOf = a => { tmp.setAttribute('position', new THREE.BufferAttribute(a, 3)); tmp.deleteAttribute('normal'); tmp.computeVertexNormals(); return Float32Array.from(tmp.attributes.normal.array); };
  const n0 = normalsOf(g.pos);
  for (const s of names) { const d = new Float32Array(n), q = new Float32Array(n); for (let i = 0; i < n; i += 3) if (g.pos[i + 1] > 1.0) { const o = SHAPES[s](g.pos[i], g.pos[i + 1], g.pos[i + 2]); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; }
    for (let i = 0; i < n; i++) q[i] = g.pos[i] + d[i]; const n1 = normalsOf(q); for (let i = 0; i < n; i++) n1[i] -= n0[i]; const A = new THREE.BufferAttribute(d, 3), B = new THREE.BufferAttribute(n1, 3); A.name = B.name = s; P.push(A); N.push(B); }
  geo.morphAttributes.position = P; geo.morphAttributes.normal = N; geo.morphTargetsRelative = true;
  const bones = {}, list = []; for (const [b, [p, x, y, z]] of Object.entries(BONES)) { const o = new THREE.Bone(); o.name = b; const q = p ? BONES[p] : [0, 0, 0, 0]; o.position.set(x - q[1], y - q[2], z - q[3]); bones[b] = o; list.push(o); if (p) bones[p].add(o); }
  const extra = (name, parent, x, y, z) => { const q = BONES[parent], o = new THREE.Bone(); o.name = name; o.position.set(x - q[1], y - q[2], z - q[3]); bones[parent].add(o); bones[name] = o; return o; };
  const std = (c, r = .55) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
  const body = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, side: THREE.DoubleSide })); body.name = 'Body'; body.castShadow = body.receiveShadow = true; body.frustumCulled = false; body.updateMorphTargets(); geo.morphTargetsRelative = true;
  const group = new THREE.Group(); group.name = 'Pip'; group.add(bones.root); group.add(body); group.updateMatrixWorld(true); body.bind(new THREE.Skeleton(list));
  const put = (parent, geo2, mat, name, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo2, mat); m.name = name; m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  const M = { white: std(0xffffff, .16), iris: std(0x6b3fa0, .25), black: std(0x120a18, .12), light: new THREE.MeshBasicMaterial({ color: 0xffffff }), lid: std(0x47b596, .6), brow: std(0x1f5f55, .8), tooth: std(0xfffaf0, .3), tongue: std(0xff7d8c, .5), claw: std(0xfff1cf, .45), hole: std(0x2a7a68, .9), lash: std(0x17443d, .8) };
  const cap = (r, a) => { const c = new THREE.SphereGeometry(r, 40, 12, 0, Math.PI * 2, 0, a); c.rotateX(Math.PI / 2); return c; };
  const capSizes = (r, a, small, big) => { const c = cap(r, a), rel = f => { const o = cap(r, a * f).attributes.position, b = c.attributes.position, d = new Float32Array(o.count * 3); for (let i = 0; i < d.length; i++) d[i] = o.array[i] - b.array[i]; return new THREE.BufferAttribute(d, 3); }; const s = rel(small), g2 = rel(big); s.name = 'small'; g2.name = 'big'; c.morphAttributes.position = [s, g2]; c.morphTargetsRelative = true; return c; };
  const R = EYES.r, pupils = [];
  for (const [s, k] of [['L', 1], ['R', -1]]) { const e = extra('eye' + s, 'head', EYES.x * k, EYES.y, EYES.z);
    put(e, new THREE.SphereGeometry(R, 40, 28), M.white, 'eyeball' + s); const pu = new THREE.Bone(); pu.name = 'pupil' + s; e.add(pu); bones['pupil' + s] = pu;
    pupils.push(put(pu, capSizes(R * 1.006, .62, .74, 1.10), M.iris, 'iris' + s), put(pu, capSizes(R * 1.013, .43, .50, 1.28), M.black, 'pupilblack' + s));
    const gl = cap(R * 1.018, .135); gl.rotateX(-.27); gl.rotateY(.24); put(e, gl, M.light, 'glint' + s); const g2 = cap(R * 1.018, .06); g2.rotateX(.24); g2.rotateY(-.22); put(e, g2, M.light, 'glintsmall' + s);
    const up = extra('lidUp' + s, 'head', EYES.x * k, EYES.y, EYES.z), lo = extra('lidLow' + s, 'head', EYES.x * k, EYES.y, EYES.z);
    const u = new THREE.SphereGeometry(R * 1.055, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), l = new THREE.SphereGeometry(R * 1.045, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); const lm = M.lid.clone(); lm.side = THREE.DoubleSide; put(up, u, lm, 'lidUpSkin' + s); put(lo, l, lm, 'lidLowSkin' + s); { const t = new THREE.TorusGeometry(R * 1.058, .0085, 8, 40, Math.PI * .94); t.rotateZ(Math.PI * .03); t.rotateX(Math.PI / 2); put(up, t, M.lash, 'lash' + s, 0, .002, 0); }
    const br = extra('brow' + s, 'head', EYES.x * k * 1.04, EYES.y + .185, EYES.z + .085), bg = new THREE.CapsuleGeometry(.021, .125, 6, 14); bg.rotateZ(Math.PI / 2); { const a = bg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setY(i, a.getY(i) - x * x * 3.2); a.setZ(i, a.getZ(i) * .75 - x * x * 1.6); } bg.computeVertexNormals(); } put(br, bg, M.brow, 'browHair' + s); 
    put(bones.head, new THREE.SphereGeometry(.017, 14, 10), M.hole, 'nostril' + s, .062 * k, 1.475 - 1.24, .578 - .03).scale.set(1, .75, .7);
    put(bones.head, new THREE.ConeGeometry(.020, .040, 16), M.tooth, 'tooth' + s, .105 * k, MOUTH.y + .052 - 1.24, .515 - .03).rotation.x = Math.PI;
    for (const [i, tx, tz] of [[0, .165, .245], [1, .25, .277], [2, .335, .24]]) { const c = put(bones['toes' + s], new THREE.SphereGeometry(.024, 14, 10), M.claw, 'claw' + s + i, (tx - .25) * k, .062 - .06, tz - .16 + .002); c.scale.set(1, .8, .8); }
  }
  const tb = extra('tongue', 'jaw', 0, MOUTH.y - .032, .30), tg = new THREE.SphereGeometry(1, 26, 18); tg.scale(.105, .026, .145); put(tb, tg, M.tongue, 'tongueSkin', 0, 0, .05); tb.userData.home = tb.position.clone();
  const home = {}; for (const [k, o] of Object.entries(bones)) home[k] = o.position.clone();
  const D = body.morphTargetDictionary, I = body.morphTargetInfluences;
  function setFace(c) { const v = k => { const [lo, hi, d] = CONTROLS[k]; return Math.max(lo, Math.min(hi, c[k] ?? d)); };
    const j = v('jaw'); bones.jaw.quaternion.copy(eul(j * .52)); const open = Math.max(j * 2.2, v('tongueOut') * .62, (v('lipUpL') + v('lipUpR')) * .16); I[D.mouthClose] = Math.max(0, 1 - open);
    for (const k of ['smileL', 'smileR', 'frownL', 'frownR', 'lipUpL', 'lipUpR', 'cheeksUp', 'puff', 'mouthNarrow']) I[D[k]] = v(k);
    for (const s of ['L', 'R']) { const b = v('blink' + s), up = 1.02 + .30 * v('wide') - .16 * Math.max(0, v('browTilt' + s)) - .14 * v('smile' + s) * 0, top = up + (-.30 - up) * b, low = -.98 - .14 * v('wide') + .62 * v('lower' + s), bot = low + (-.22 - low) * Math.max(0, b * 1.25 - .25);
      const k = s === 'L' ? 1 : -1, t = v('browTilt' + s);
      bones['lidUp' + s].quaternion.copy(eul(-top, 0, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), k * t * (t > 0 ? .32 : .20))); bones['lidLow' + s].quaternion.copy(eul(-Math.min(bot, b > .9 ? 9 : top - .02)));
      bones['eye' + s].quaternion.copy(eul(-v('lookY') * .42, v('lookX') * .50)); 
      const br = bones['brow' + s], bx = EYES.x * k * 1.04 - .024 * k * Math.max(0, t), by = EYES.y + .196 + v('browUp' + s) * .062 - .014 * Math.abs(t), bz = front(bx, by); br.position.set(bx, by - BONES.head[2], bz + .006 - BONES.head[3]);
      const lean = Math.atan2(front(bx, by - .03) - front(bx, by + .03), .06), wrap = Math.atan2(front(bx - .06, by) - front(bx + .06, by), .12); br.quaternion.copy(eul(0, wrap * .85, 0)).multiply(eul(-lean * .8)).multiply(eul(0, 0, k * t * .46)); }
    for (const m of pupils) { m.morphTargetInfluences[0] = Math.max(0, -v('pupil')); m.morphTargetInfluences[1] = Math.max(0, v('pupil')); }
    const o = v('tongueOut'); bones.tongue.position.copy(home.tongue).add(V(0, .012 * o, .20 * o + .03 * Math.min(1, j * 3))); bones.tongue.quaternion.copy(eul(.22 * o)); }
  // two-bone solving: put the third joint on `target` (world), knee/elbow towards `pole` (world direction)
  const basis = (dir, pole) => { const x = dir.clone().normalize(), z = pole.clone().addScaledVector(x, -pole.dot(x)).normalize(), y = z.clone().cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  function reach(a, b, c, target, pole, bindPole) { const A = bones[a], B = bones[b], C = bones[c]; A.parent.updateWorldMatrix(true, false); const p0 = A.position.clone().applyMatrix4(A.parent.matrixWorld), l1 = home[b].length(), l2 = home[c].length(), to = target.clone().sub(p0), d = Math.min(Math.max(to.length(), Math.abs(l1 - l2) + .01), (l1 + l2) * .9995), dir = to.normalize();
    const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize(), knee = p0.clone().addScaledVector(dir, ca * l1).addScaledVector(side, Math.sqrt(Math.max(0, 1 - ca * ca)) * l1), end = p0.clone().addScaledVector(dir, d);
    const q1 = basis(knee.clone().sub(p0), side).multiply(basis(home[b], bindPole).invert()), q2 = basis(end.clone().sub(knee), side).multiply(basis(home[c], bindPole).invert()), pw = A.parent.getWorldQuaternion(Q());
    A.quaternion.copy(pw.clone().invert().multiply(q1)); B.quaternion.copy(q1.clone().invert().multiply(q2)); A.updateMatrixWorld(true); return { q: q2, gap: target.distanceTo(end) }; }
  const world = (name, q) => { const o = bones[name]; o.parent.updateWorldMatrix(true, false); o.quaternion.copy(o.parent.getWorldQuaternion(Q()).invert().multiply(q)); o.updateMatrixWorld(true); };
  // a pose in plain words -> bones. Everything left out stays at rest.
  let worst = 0, low = ''; const gaps = {};
  function pose(p) { for (const [k, o] of Object.entries(bones)) if (BONES[k]) { o.position.copy(home[k]); o.quaternion.identity(); }
    const r = (k, a) => a && bones[k].quaternion.copy(eul(...a)); if (p.root) bones.root.position.set(...p.root); if (p.turn) bones.root.quaternion.copy(eul(0, p.turn)); if (p.hips) bones.hips.position.set(...p.hips); r('hips', p.hipsR); r('spine', p.spine); r('chest', p.chest); r('neck', p.neck); r('head', p.head); if (p.squash) bones.hips.scale.set(1 + p.squash * -.5, 1 + p.squash, 1 - p.squash * .5); else bones.hips.scale.set(1, 1, 1);
    for (const i of [1, 2, 3, 4]) r('tail' + i, p['tail' + i]); r('shoulderL', p.shoulderL); r('shoulderR', p.shoulderR); group.updateMatrixWorld(true);
    const rq = bones.root.getWorldQuaternion(Q()), at = a => V(...a).applyMatrix4(bones.root.matrixWorld);
    for (const [s, k] of [['L', 1], ['R', -1]]) { const f = p['foot' + s]; if (f) { const o = reach('thigh' + s, 'shin' + s, 'foot' + s, at(f.at), V(...(f.pole || [.18 * k, 0, 1])).applyQuaternion(rq), V(.33 * k, 0, .94)); worst = Math.max(worst, o.gap); gaps['foot' + s] = o.gap; world('foot' + s, rq.clone().multiply(eul(...(f.r || [0, .10 * k, 0])))); r('toes' + s, f.toes); }
      const a = p['hand' + s]; if (a) { const o = reach('arm' + s, 'fore' + s, 'hand' + s, at(a.at), V(...(a.pole || [.5 * k, -.4, -.8])).applyQuaternion(rq), V(.032 * k, .015, -.024)); worst = Math.max(worst, o.gap); gaps['hand' + s] = o.gap; if (a.r) world('hand' + s, rq.clone().multiply(eul(...a.r))); } else { r('arm' + s, p['arm' + s]); r('fore' + s, p['fore' + s]); r('hand' + s, p['wrist' + s]); } }
    group.updateMatrixWorld(true); }
  const keep = () => { const o = {}; for (const k in bones) if (BONES[k]) o[k] = [bones[k].position.clone(), bones[k].quaternion.clone(), bones[k].scale.clone()]; return o; };
  const mix = (a, b, w) => { for (const k in a) { bones[k].position.lerpVectors(a[k][0], b[k][0], w); bones[k].quaternion.slerpQuaternions(a[k][1], b[k][1], w); bones[k].scale.lerpVectors(a[k][2], b[k][2], w); } group.updateMatrixWorld(true); };
  const add = (k, x, y = 0, z = 0) => { bones[k].quaternion.multiply(eul(x, y, z)); };
  setFace({}); return { keep, mix, add, gaps, group, bones, home, body, setFace, pose, face, M, gap: () => { const w2 = worst; worst = 0; return w2; }, lowest: () => { const a = geo.attributes.position, t = V(); let m = 9; for (let i = 0; i < a.count; i += 5) { t.fromBufferAttribute(a, i); body.applyBoneTransform(i, t); t.applyMatrix4(body.matrixWorld); if (t.y < m) { m = t.y; low = Object.keys(BONES)[geo.attributes.skinIndex.getX(i)]; } } return m; }, lowName: () => low };
}
