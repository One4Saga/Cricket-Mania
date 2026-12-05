/**
 * VQP-001 visual review environment (Workstream B). Standalone page: it never touches the playable game.
 * Loads the baked character + action (GLB) and its authoring markers, and offers playback control, cameras,
 * skeleton/joint/centre-of-mass/foot-contact/release overlays, performance statistics, and a side-by-side
 * comparison with the current placeholder rig (client/figure.ts) synchronised on the release instant.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeRig, placeRig, poseBowler } from '../client/figure';
import { fromThree } from '../client/coords';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $('view') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9cbe6'); scene.fog = new THREE.Fog('#a9cbe6', 40, 140);
scene.add(new THREE.HemisphereLight(0xe6f2ff, 0x4d6b3a, 1.15));
const sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.position.set(6, 12, 4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 40 }); scene.add(sun, sun.target);
// ground, pitch strip and creases (Blender -Y is the running direction; three.js +Z)
const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: '#4c8a3c' }));
grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
const pitch = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 26), new THREE.MeshLambertMaterial({ color: '#c9b27c' }));
pitch.rotation.x = -Math.PI / 2; pitch.position.set(0, 0.002, 10); pitch.receiveShadow = true; scene.add(pitch);
const line = (w: number, z: number, x = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.05), new THREE.MeshBasicMaterial({ color: '#f7f7f2' })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z); scene.add(m); };
line(3.66, 0.1); line(2.64, 1.32); for (const x of [-1.32, 1.32]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2.4), new THREE.MeshBasicMaterial({ color: '#f7f7f2' })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, 0.7); scene.add(m); }
for (const x of [-0.11, 0, 0.11]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.711, 10), new THREE.MeshLambertMaterial({ color: '#e9dcc0' })); st.position.set(x, 0.355, 1.32); st.castShadow = true; scene.add(st); }

const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 300);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

interface Markers { fps: number; start_t: number; events: Record<string, number>; contacts: { foot: string; on: number; off: number; pos: number[]; yaw: number }[]; release_point: number[]; measures: unknown[] }
const toThreeB = (p: number[]) => new THREE.Vector3(p[0]!, p[2]!, -p[1]!);   // Blender Z-up -> three.js Y-up

const state = { frame: 0, playing: true, speed: 1, cam: 'side', frames: 157, fps: 60 };
let mixer: THREE.AnimationMixer, actions: THREE.AnimationAction[] = [], model: THREE.Object3D, markers: Markers;
let skelHelper: THREE.SkeletonHelper, bonesByName = new Map<string, THREE.Bone>();
const jointGroup = new THREE.Group(); scene.add(jointGroup);
const com = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd166', depthTest: false }));
com.renderOrder = 10; scene.add(com);
const comShadow = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.06, 20), new THREE.MeshBasicMaterial({ color: '#ffd166' }));
comShadow.rotation.x = -Math.PI / 2; scene.add(comShadow);
const feet = new THREE.Group(); scene.add(feet);
const releaseMark = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: '#ef476f', transparent: true, opacity: 0.85 })); scene.add(releaseMark);
const ballFlight = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), new THREE.MeshLambertMaterial({ color: '#9b1420' })); ballFlight.castShadow = true; scene.add(ballFlight);

// ESTIMATED centre of mass: weighted mean of bone-segment midpoints. The mass fractions are generic adult values
// (no SRC registered yet; ASSUMPTION), the segment centres are midpoints rather than measured CoM locations, and the
// hands, feet and equipment are omitted. It is a visual guide to balance, not a biomechanical measurement.
const SEGMENTS: [string, string, number][] = [
  ['head', 'head', 0.081], ['spine01', 'neck01', 0.216], ['spine03', 'spine02', 0.139], ['root', 'spine05', 0.142],
  ['upperarm01.L', 'lowerarm01.L', 0.028], ['upperarm01.R', 'lowerarm01.R', 0.028], ['lowerarm01.L', 'wrist.L', 0.022], ['lowerarm01.R', 'wrist.R', 0.022],
  ['upperleg01.L', 'lowerleg01.L', 0.1], ['upperleg01.R', 'lowerleg01.R', 0.1], ['lowerleg01.L', 'foot.L', 0.0465], ['lowerleg01.R', 'foot.R', 0.0465],
  ['foot.L', 'toe1-1.L', 0.0145], ['foot.R', 'toe1-1.R', 0.0145],
];
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function centreOfMass(out: THREE.Vector3) {
  out.set(0, 0, 0); let m = 0;
  for (const [a, b, w] of SEGMENTS) {
    const A = bonesByName.get(a), B = bonesByName.get(b); if (!A || !B) continue;
    A.getWorldPosition(tmpA); B.getWorldPosition(tmpB); out.addScaledVector(tmpA.add(tmpB).multiplyScalar(0.5), w); m += w;
  }
  return out.multiplyScalar(1 / m);
}

// The current placeholder rig (client/figure.ts) for side-by-side comparison, synced on release.
const oldRig = makeRig({ shirt: '#f4f4ef', cap: '#1d4f7a' }, 1.9); oldRig.root.visible = false; scene.add(oldRig.root);

// Which prototype is under review: the fast bowler (default) or the equipped batter (?model=batter).
const MODEL = new URLSearchParams(location.search).get('model') === 'batter' ? 'batter' : 'bowler';
function phaseName(f: number) {
  const e = markers.events;
  if (MODEL === 'batter') return f < e.trigger! ? 'stance' : f < e.backlift! ? 'trigger movement' : f < e.contact! - 4 ? 'backlift → stride'
    : f <= e.contact! + 2 ? 'FORWARD DEFENCE — contact position' : 'hold → recovery';
  if (f < e.BFC! - 18) return 'run-up';
  if (f < e.BFC!) return 'gather and bound';
  if (f < e.FFC!) return 'back-foot contact → delivery stride';
  if (f < e.BR!) return 'front-foot contact → arm acceleration';
  if (f === e.BR) return 'BALL RELEASE';
  if (f < e.FTGC!) return 'release → follow-through';
  return 'follow-through and run-off';
}

function applyFrame() {
  const f = state.frame, t = f / state.fps;
  for (const a of actions) a.time = t;
  mixer.update(0); model.updateMatrixWorld(true);
  const relT = t + markers.start_t;
  $('frame').textContent = String(f); $('time').textContent = relT.toFixed(3); $('phase').textContent = phaseName(f);
  ($('scrub') as HTMLInputElement).value = String(f);
  // overlays
  centreOfMass(com.position); com.visible = ($('com') as HTMLInputElement).checked;
  comShadow.position.set(com.position.x, 0.006, com.position.z); comShadow.visible = com.visible;
  skelHelper.visible = ($('skel') as HTMLInputElement).checked;
  jointGroup.visible = ($('joints') as HTMLInputElement).checked;
  if (jointGroup.visible) { let i = 0; for (const b of bonesByName.values()) { const s = jointGroup.children[i++]; if (s) b.getWorldPosition(s.position); } }
  feet.visible = ($('feet') as HTMLInputElement).checked;
  markers.contacts.forEach((c, i) => {
    const m = feet.children[i] as THREE.Mesh, on = f >= c.on && f <= c.off;
    (m.material as THREE.MeshBasicMaterial).opacity = on ? 0.95 : 0.22;
    m.scale.setScalar(on ? 1.15 : 1);
  });
  const rel = ($('release') as HTMLInputElement).checked;
  releaseMark.visible = MODEL !== 'batter' && rel && Math.abs(f - markers.events.BR!) <= 2;
  // the ball in the hand until release, then a simple straight-on flight for context (presentation only)
  const handBall = model.getObjectByName('Ball');
  if (handBall) handBall.visible = f < markers.events.BR!;
  ballFlight.visible = MODEL === 'bowler' && f >= markers.events.BR!;
  if (ballFlight.visible) {
    const rp = toThreeB(markers.release_point), dt2 = (f - markers.events.BR!) / state.fps;
    ballFlight.position.set(rp.x - 0.15 * dt2, Math.max(0.036, rp.y + 0.6 * dt2 - 4.9 * dt2 * dt2 - 2.0 * dt2), rp.z + 37 * dt2);
  }
  // comparison rig, placed 2.2 m to the side, posed by the current game code at the same time from release
  oldRig.root.visible = MODEL === 'bowler' && ($('compare') as HTMLInputElement).checked;
  if (oldRig.root.visible) {
    const sim = poseBowler(oldRig, { arm: 'R', family: 'pace', runup: 1.2, speed: 6.2 }, relT, -0.22);
    placeRig(oldRig, [sim[0], sim[1], 0], [1, 0, 0]);
    // the game's sim frame: x toward the batter. Map so both actors run the same way here (+Z), 2.2 m apart.
    // game sim frame: x toward the batter, +y off side. Here both run toward +Z; the old rig is offset so the
    // two stand side by side in the current view (behind in depth for side-on would hide it).
    const s = fromThree(oldRig.root.position.clone());
    const off = compareOffset();
    oldRig.root.position.set(-s[1] + off.x, 0, s[0] - 0.35 + off.z);
    oldRig.root.rotation.y = 0;
  }
  placeCamera();
}

function compareOffset() { return state.cam === 'side' || state.cam === 'close' ? new THREE.Vector3(0, 0, -3.2) : new THREE.Vector3(2.4, 0, 0); }
const camTarget = new THREE.Vector3();
function placeCamera() {
  const hips = bonesByName.get('root')!.getWorldPosition(new THREE.Vector3());
  camTarget.lerp(new THREE.Vector3(hips.x, 1.1, hips.z), 1);
  const c = state.cam, o = oldRig.root.visible ? compareOffset().multiplyScalar(0.5) : new THREE.Vector3();
  if (oldRig.root.visible) hips.add(o);
  if (MODEL === 'batter') {                    // the batter faces -X (chest to the off side); the bowler is at +Z
    if (c === 'side') camera.position.set(hips.x - 6.5, 1.25, hips.z), camera.lookAt(hips.x, 1.0, hips.z);
    if (c === 'front') camera.position.set(hips.x, 1.45, hips.z + 8), camera.lookAt(hips.x, 1.0, hips.z);
    if (c === 'rear') camera.position.set(hips.x + 0.4, 1.6, hips.z - 8), camera.lookAt(hips.x, 1.0, hips.z);
    if (c === 'game') camera.position.set(hips.x + 0.6, 4.6, hips.z + 21), camera.lookAt(hips.x, 0.9, hips.z);
    if (c === 'close') camera.position.set(hips.x - 1.8, 1.45, hips.z + 1.3), camera.lookAt(hips.x, 1.0, hips.z);
    sun.position.set(hips.x - 6, 12, hips.z + 4); sun.target.position.copy(hips); return;
  }
  if (c === 'side') camera.position.set(hips.x + 7.5 + (oldRig.root.visible ? 2.5 : 0), 1.25, hips.z), camera.lookAt(hips.x, 1.1, hips.z);
  if (c === 'front') camera.position.set(hips.x, 1.45, hips.z + 8 + (oldRig.root.visible ? 2 : 0)), camera.lookAt(hips.x, 1.1, hips.z);
  if (c === 'rear') camera.position.set(hips.x, 1.7, hips.z - 8 - (oldRig.root.visible ? 2 : 0)), camera.lookAt(hips.x, 1.15, hips.z);
  if (c === 'game') camera.position.set(-0.6, 3.6, -11.5), camera.lookAt(0, 0.6, 14);
  if (c === 'close') camera.position.set(hips.x + 2.6, 1.7, hips.z + 1.2), camera.lookAt(hips.x, 1.45, hips.z);
  sun.position.set(hips.x + 6, 12, hips.z + 4); sun.target.position.copy(hips);
}

// perf statistics
const frameTimes: number[] = []; let last = performance.now(), statsAt = 0;
function stats(now: number) {
  frameTimes.push(now - last); last = now; if (frameTimes.length > 120) frameTimes.shift();
  if (now - statsAt < 500) return; statsAt = now;
  const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length, info = renderer.info;
  let tris = 0, bones = 0; model.traverse(o => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) { const g = (o as THREE.Mesh).geometry; tris += (g.index ? g.index.count : g.attributes.position!.count) / 3; bones = (o as THREE.SkinnedMesh).skeleton.bones.length; } });
  $('stats').textContent = `${(1000 / avg).toFixed(0)} fps (${avg.toFixed(1)} ms)\n${info.render.calls} draws · ${(info.render.triangles / 1000).toFixed(1)}k tris\ncharacter: ${(tris / 1000).toFixed(1)}k tris · ${bones} bones\ntextures ${info.memory.textures} · geometries ${info.memory.geometries}\n(DTM observation only; N150 untested)`;
}

let acc = 0, prev = performance.now();
function loop(now: number) {
  const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
  if (state.playing && actions.length) {
    acc += dt * state.speed * state.fps;
    while (acc >= 1) { acc -= 1; state.frame = (state.frame + 1) % state.frames; }
    applyFrame();
  }
  renderer.render(scene, camera); if (model) stats(now);
  requestAnimationFrame(loop);
}

// UI
function setPlaying(p: boolean) { state.playing = p; $('play').textContent = p ? 'Pause' : 'Play'; }
$('play').onclick = () => setPlaying(!state.playing);
$('prev').onclick = () => { setPlaying(false); state.frame = (state.frame + state.frames - 1) % state.frames; applyFrame(); };
$('next').onclick = () => { setPlaying(false); state.frame = (state.frame + 1) % state.frames; applyFrame(); };
$('scrub').oninput = e => { setPlaying(false); state.frame = Number((e.target as HTMLInputElement).value); applyFrame(); };
document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b => b.onclick = () => { state.speed = Number(b.dataset.speed); document.querySelectorAll('[data-speed]').forEach(x => x.classList.toggle('on', x === b)); });
const camButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-cam]')];
const setCam = (c: string) => { state.cam = c; camButtons.forEach(x => x.classList.toggle('on', x.dataset.cam === c)); if (model) applyFrame(); };
camButtons.forEach(b => b.onclick = () => setCam(b.dataset.cam!));
document.querySelectorAll('input[type=checkbox]').forEach(i => i.addEventListener('change', () => model && applyFrame()));
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); setPlaying(!state.playing); }
  if (e.code === 'ArrowLeft') $('prev').click();
  if (e.code === 'ArrowRight') $('next').click();
  const n = Number(e.key); if (n >= 1 && n <= 5) setCam(camButtons[n - 1]!.dataset.cam!);
});

/** Load a single-file glTF JSON (buffer embedded as base64) without fetching a data: URI, which strict content
 *  security policies can block: decode it here and hand GLTFLoader an in-memory GLB. */
async function loadEmbeddedGltf(url: string) {
  const json = await (await fetch(url)).json() as { buffers: { uri?: string; byteLength: number }[] };
  const uri = json.buffers[0]!.uri!; delete json.buffers[0]!.uri;
  const bin = Uint8Array.from(atob(uri.slice(uri.indexOf(',') + 1)), c => c.charCodeAt(0));
  const enc = new TextEncoder().encode(JSON.stringify(json));
  const jsonLen = (enc.length + 3) & ~3, binLen = (bin.length + 3) & ~3, total = 12 + 8 + jsonLen + 8 + binLen;
  const glb = new Uint8Array(total), dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jsonLen, true); dv.setUint32(16, 0x4e4f534a, true); glb.fill(0x20, 20, 20 + jsonLen); glb.set(enc, 20);
  const b0 = 20 + jsonLen; dv.setUint32(b0, binLen, true); dv.setUint32(b0 + 4, 0x004e4942, true); glb.set(bin, b0 + 8);
  return new GLTFLoader().parseAsync(glb.buffer, '');
}

// load
if (MODEL === 'batter') {
  const h1 = document.querySelector('h1'); if (h1) h1.textContent = 'VQP-001 · equipped batter (right-handed) — stance and forward defence';
  const p = h1?.nextElementSibling?.nextElementSibling; if (p) p.innerHTML = 'Same original body with helmet and grille, gloves, pads and a bat built to the simulation\'s bat geometry (0.96 m, 108 mm blade). Key poses authored from VBR-002 R11; both hands solved onto the handle by IK (grip error measured every frame). <b>First pass for Founder review — not accepted.</b>';
}
const base = new URL('./vqp/', location.href).href;
// Earlier revisions are kept for comparison (Founder review 17): ?rev=1|2|3; the default is the current revision.
const rev = new URLSearchParams(location.search).get('rev');
const suffix = MODEL === 'batter' ? '_batter' : rev && /^[123]$/.test(rev) ? `_r${rev}` : '';
const modelSel = document.getElementById('model') as HTMLSelectElement | null;
if (modelSel) {
  modelSel.value = MODEL;
  modelSel.addEventListener('change', () => { const u = new URL(location.href); u.searchParams.delete('rev'); if (modelSel.value === 'batter') u.searchParams.set('model', 'batter'); else u.searchParams.delete('model'); location.href = u.href; });
}
const revSel = document.getElementById('rev') as HTMLSelectElement | null;
if (revSel) {
  revSel.value = suffix && MODEL === 'bowler' ? rev! : 'current'; revSel.disabled = MODEL === 'batter';
  revSel.addEventListener('change', () => { const u = new URL(location.href); if (revSel.value === 'current') u.searchParams.delete('rev'); else u.searchParams.set('rev', revSel.value); location.href = u.href; });
}
Promise.all([
  loadEmbeddedGltf(base + `cricketer_anim${suffix}.gltf.json`),
  fetch(base + `cricketer_anim${suffix}_markers.json`).then(r => r.json() as Promise<Markers>),
]).then(([gl, mk]) => {
  markers = mk; model = gl.scene; scene.add(model);
  // the batter stands at the stumps' end facing up the pitch (+Z): stumps 0.95 m behind him, popping crease in front
  if (MODEL === 'batter') { model.position.z = 1.32 + 0.95; line(3.66, 1.32 + 1.22); }
  model.traverse(o => {
    if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.frustumCulled = false; }   // skinned + root motion: bind-pose bounds are wrong
    if ((o as THREE.Bone).isBone) bonesByName.set(o.name, o as THREE.Bone);
  });
  skelHelper = new THREE.SkeletonHelper(model); skelHelper.visible = false; scene.add(skelHelper);
  for (let i = 0; i < bonesByName.size; i++) jointGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false })));
  for (const c of mk.contacts) {
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.27), new THREE.MeshBasicMaterial({ color: c.foot === 'L' ? '#4cc9f0' : '#80ffdb', transparent: true, opacity: 0.25, depthWrite: false }));
    fp.rotation.x = -Math.PI / 2; fp.rotation.z = c.yaw * Math.PI / 180; fp.position.copy(toThreeB(c.pos)).setY(0.006); feet.add(fp);
  }
  releaseMark.position.copy(toThreeB(mk.release_point));
  // all clips together: the body and, for the batter, the separately animated bat
  mixer = new THREE.AnimationMixer(model);
  actions = gl.animations.map(c => { const a = mixer.clipAction(c); a.play(); a.paused = true; return a; });
  const dur = Math.max(...gl.animations.map(c => c.duration));
  state.fps = mk.fps; state.frames = Math.round(dur * mk.fps) + 1;
  ($('scrub') as HTMLInputElement).max = String(state.frames - 1); $('frames').textContent = String(state.frames - 1);
  applyFrame(); requestAnimationFrame(loop);
  (window as unknown as { __vqp: unknown }).__vqp = { state, applyFrame, setCam, setPlaying };
});
