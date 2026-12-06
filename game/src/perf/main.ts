/**
 * PERF-V — progressive full-field rendering measurements for the VIG-001 character system (Founder review 21).
 * Scenes (URL ?scene=V01..V06 or run all with ?scene=all):
 *   V01 one equipped batter · V02 + bowler · V03 two batters, bowler, keeper · V04 all 13 active cricketers
 *   V05 V04 + two umpires · V06 V05 with shadows · V04L/V06L: distant characters animated at 1/3 rate (animation LOD)
 * The stage (pitch, outfield, stands) is always present; shadows are on only in V06/V06L.
 * Results are posted to window.__perf. Measurements are only as good as the machine they ran on: a software renderer
 * (SwiftShader) in a cloud container is NOT the N150 (RH-1) and gives relative numbers only.
 */
import * as THREE from 'three';
import { clone as skClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { buildStage } from '../client/stage';
import { toThree } from '../client/coords';
import { loadCharacters, type CharAssets } from '../client/skinned';
import { GEOMETRY as G, placement, FIELD_PRESETS, type Vec3 } from '../sim';

const canvas = document.getElementById('c') as HTMLCanvasElement;
const out = document.getElementById('out')!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setPixelRatio(1); renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 600);

interface Actor { root: THREE.Object3D; mixer: THREE.AnimationMixer; action: THREE.AnimationAction; far: boolean; phase: number }
type SceneId = 'V01' | 'V02' | 'V03' | 'V04' | 'V05' | 'V06' | 'V04L' | 'V06L' | 'V01G' | 'V04G' | 'V06G' | 'V06GS';
/** lod: animation LOD (distant at 1/3 rate). game: one-mesh game characters with mesh LOD by distance (else the review
 *  models). nearShadows: only characters within 25 m of the camera cast shadows. */
const SCENES: Record<SceneId, { batters: number; bowler: boolean; keeper: boolean; fielders: number; umpires: number; shadows: boolean; lod: boolean; game?: boolean; nearShadows?: boolean }> = {
  V01: { batters: 1, bowler: false, keeper: false, fielders: 0, umpires: 0, shadows: false, lod: false },
  V02: { batters: 1, bowler: true, keeper: false, fielders: 0, umpires: 0, shadows: false, lod: false },
  V03: { batters: 2, bowler: true, keeper: true, fielders: 0, umpires: 0, shadows: false, lod: false },
  V04: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 0, shadows: false, lod: false },
  V05: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 2, shadows: false, lod: false },
  V06: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 2, shadows: true, lod: false },
  V04L: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 0, shadows: false, lod: true },
  V06L: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 2, shadows: true, lod: true },
  V01G: { batters: 1, bowler: false, keeper: false, fielders: 0, umpires: 0, shadows: false, lod: false, game: true },
  V04G: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 0, shadows: false, lod: true, game: true },
  V06G: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 2, shadows: true, lod: true, game: true },
  V06GS: { batters: 2, bowler: true, keeper: true, fielders: 9, umpires: 2, shadows: true, lod: true, game: true, nearShadows: true },
};
type Sets = { review: CharAssets; game: [CharAssets, CharAssets, CharAssets] };
/** Mesh LOD by distance from the gameplay camera: < 25 m full, < 50 m ~9k, beyond ~2.5k. */
const lodFor = (d: number): 0 | 1 | 2 => (d < 25 ? 0 : d < 50 ? 1 : 2);

function actor(a: CharAssets, kind: 'batter' | 'bowler', at: Vec3, faceBowler: boolean, phase: number, far: boolean, shadow = true): Actor {
  const src = kind === 'batter' ? a.batter : a.bowler;
  const root = skClone(src.scene);
  root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = shadow; if (o.name === 'Bat' || o.name === 'Ball') o.visible = kind === 'batter'; });
  const mixer = new THREE.AnimationMixer(root);
  const clip = kind === 'batter' ? (src.animations.find(c => c.name === 'Cricketer') ?? src.animations[0]!) : src.animations[0]!;
  const action = mixer.clipAction(clip); action.play();
  if (kind === 'batter') { const bc = src.animations.find(c => c.name === 'Bat'); if (bc) mixer.clipAction(bc).play(); }
  toThree(at, root.position); root.position.y = 0;
  if (!faceBowler) root.rotation.y = Math.PI;
  return { root, mixer, action, far, phase };
}

async function run(id: SceneId, sets: Sets) {
  const cfg = SCENES[id];
  toThree([G.bowlerStumpsX - 10, -0.6, 4.0], camera.position);
  // each actor's asset set: review models, or the game LOD for its distance from the camera
  const pick = (at: Vec3) => {
    const d = toThree(at).distanceTo(camera.position);
    return { a: cfg.game ? sets.game[lodFor(d)] : sets.review, shadow: !cfg.nearShadows || d < 25 };
  };
  const mk = (kind: 'batter' | 'bowler', at: Vec3, face: boolean, phase: number, far: boolean) => { const p = pick(at); return actor(p.a, kind, at, face, phase, far, p.shadow); };
  const stage = buildStage(); const scene = stage.scene;
  renderer.shadowMap.enabled = cfg.shadows; stage.sun.castShadow = cfg.shadows;
  const actors: Actor[] = [];
  for (let i = 0; i < cfg.batters; i++) actors.push(mk('batter', i === 0 ? [G.batterStumpsX - 0.9, 0.3, 0] : [0.9, -1.2, 0], true, 0, i > 0));
  if (cfg.bowler) actors.push(mk('bowler', [-2, -0.5, 0], true, 0.3, false));
  if (cfg.keeper) actors.push(mk('batter', [G.batterStumpsX + 1.5, 0.3, 0], false, 0.1, false));   // keeper: equipped body (no keeper clip yet)
  const pos = FIELD_PRESETS.standard!.positions;
  for (let i = 0; i < cfg.fielders; i++) actors.push(mk('bowler', placement(pos[i % pos.length]!), false, (i * 0.37) % 1, true));
  for (let i = 0; i < cfg.umpires; i++) actors.push(mk('bowler', i === 0 ? [G.bowlerStumpsX - 1.7, 0.55, 0] : [G.batterStumpsX - 2, -22, 0], true, 0.5, i > 0));
  const lodCount = [0, 0, 0]; if (cfg.game) for (const x of actors) lodCount[lodFor(x.root.position.distanceTo(camera.position))]!++;
  for (const x of actors) scene.add(x.root);
  camera.lookAt(toThree([G.batterStumpsX, 0, 0.4]));   // the bowling (gameplay) camera
  const frames: number[] = [], animMs: number[] = [], renderMs: number[] = [];
  let calls = 0, tris = 0, last = performance.now(), n = 0;
  const N = Number(new URLSearchParams(location.search).get('frames') ?? 240);
  await new Promise<void>(done => {
    const tick = (now: number) => {
      frames.push(now - last); last = now;
      const a0 = performance.now();
      for (const x of actors) {
        if (cfg.lod && x.far && n % 3 !== 0) continue;                  // animation LOD: distant actors at 1/3 rate
        const d = x.action.getClip().duration; x.action.time = ((now / 1000) + x.phase * d) % d; x.mixer.update(0);
      }
      const a1 = performance.now();
      renderer.render(scene, camera);
      const a2 = performance.now();
      animMs.push(a1 - a0); renderMs.push(a2 - a1);
      calls = renderer.info.render.calls; tris = renderer.info.render.triangles;
      if (++n < N) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });
  const q = (arr: number[], p: number) => { const s = arr.slice(10).sort((x, y) => x - y); return s[Math.floor(s.length * p)] ?? 0; };
  const mean = (arr: number[]) => { const s = arr.slice(10); return s.reduce((x, y) => x + y, 0) / Math.max(1, s.length); };
  const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
  const r = { scene: id, characters: actors.length, shadows: cfg.shadows, animLOD: cfg.lod, models: cfg.game ? `game LOD0/1/2 = ${lodCount.join('/')}` : 'review', nearShadowsOnly: !!cfg.nearShadows, frames: n,
    frameMsMean: +mean(frames).toFixed(2), frameMsP95: +q(frames, 0.95).toFixed(2), frameMsP99: +q(frames, 0.99).toFixed(2),
    animCpuMs: +mean(animMs).toFixed(3), renderCpuMs: +mean(renderMs).toFixed(2), drawCalls: calls, triangles: tris,
    geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures,
    heapMB: mem ? +(mem.usedJSHeapSize / 1048576).toFixed(1) : null };
  for (const x of actors) scene.remove(x.root);
  renderer.renderLists.dispose();
  return r;
}

(async () => {
  const which = new URLSearchParams(location.search).get('scene') ?? 'all';
  const ids = (which === 'all' ? Object.keys(SCENES) : which.split(',')) as SceneId[];
  const needReview = ids.some(i => !SCENES[i].game), needGame = ids.some(i => SCENES[i].game);
  const review = needReview ? await loadCharacters({ review: true }) : (null as unknown as CharAssets);
  const game = (needGame ? await Promise.all([0, 1, 2].map(l => loadCharacters({ lod: l as 0 | 1 | 2 }))) : []) as Sets['game'];
  const sets: Sets = { review, game };
  const gl = renderer.getContext(); const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : 'unknown';
  const results = [];
  for (const id of ids) { out.textContent = `running ${id}…`; results.push(await run(id, sets)); }
  const report = { harness: 'PERF-V (VIG-001)', gpu, viewport: [canvas.width, canvas.height], ua: navigator.userAgent, results };
  (window as unknown as { __perf: unknown }).__perf = report;
  out.textContent = JSON.stringify(report, null, 1);
})();
