import * as THREE from 'three';
export function stage(canvas, w, h, { bg = 0xffdfb0, floor = 0xffd9a0 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap; r.toneMapping = THREE.CineonToneMapping; r.toneMappingExposure = 1.12;
  const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.fog = new THREE.Fog(bg, 7, 15); s.add(new THREE.HemisphereLight(0xfff1dc, 0xffc48f, 1.75));
  const k = new THREE.DirectionalLight(0xfff0da, 2.6); k.position.set(2.6, 3.3, 4.2); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 12 }); k.shadow.radius = 9; k.shadow.blurSamples = 20; k.shadow.bias = -.0008; k.shadow.normalBias = .02; s.add(k); s.add(k.target);
  const rim = new THREE.DirectionalLight(0xbfe4ff, 1.5); rim.position.set(-2.5, 2.6, -3); s.add(rim); const fill = new THREE.DirectionalLight(0xffd9b8, .55); fill.position.set(-3, 1.2, 2.5); s.add(fill);
  const f = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: floor, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
  const cam = new THREE.PerspectiveCamera(30, w / h, .1, 60); return { r, s, cam, key: k, draw: () => r.render(s, cam) };
}
