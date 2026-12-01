/** Bootstrap: renderer, cameras, input, HUD and the fixed-step loop. Rendering only — no rules or physics here. */
import * as THREE from 'three';
import { GEOMETRY as G } from '../sim';
import { toThree } from './coords';
import { buildStage } from './stage';
import { NetsGame, type CameraId, type Settings } from './game';
import { startLoop } from './loop';
import { setSound, unlockAudio } from './audio';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $('view') as HTMLCanvasElement;

// Renderer: WebGL2 baseline (ADR-001). Pixel ratio capped for integrated graphics; user-selectable scale.
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
let resScale = 1;
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * resScale);
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}

const stage = buildStage();
const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 600);
const settings: Settings = { overs: 2, lineAssist: true, halfSpeed: false, camera: 'batting' };
const game = new NetsGame(stage, settings);

// Experimental cameras (none is final; review 09). Positions in sim coordinates.
const CAMS: Record<CameraId, { pos: [number, number, number]; look: [number, number, number] }> = {
  batting: { pos: [G.batterStumpsX + 4.6, 0.95, 2.35], look: [0, 0.1, 0.9] },
  broadcast: { pos: [G.bowlerStumpsX - 24, 1.3, 7.5], look: [G.batterStumpsX, 0, 0.8] },
};
const camLook = new THREE.Vector3(), camPos = new THREE.Vector3(), want = new THREE.Vector3(), wantLook = new THREE.Vector3();
function placeCamera(now: number, snap = false) {
  const c = CAMS[settings.camera];
  toThree(c.pos, want); toThree(c.look, wantLook);
  if (game.hasContact(now)) {             // follow the shot from above the batter (presentation only)
    const b = game.ballPosition();
    toThree([G.batterStumpsX + 9, 0, 9], want); wantLook.copy(b);
  }
  if (snap) { camPos.copy(want); camLook.copy(wantLook); }
  else { camPos.lerp(want, 0.06); camLook.lerp(wantLook, 0.12); }
  camera.position.copy(camPos); camera.lookAt(camLook);
}

// HUD
function drawHud() {
  const h = game.hud;
  $('score').textContent = h.score; $('overs').textContent = h.overs;
  $('last').textContent = h.lastBall; $('detail').textContent = h.detail;
  $('prompt').textContent = h.summary ?? h.prompt;
  $('aim').textContent = `${game.aimDeg > 0 ? game.aimDeg + '° off side' : game.aimDeg < 0 ? -game.aimDeg + '° leg side' : 'straight'}`;
}

// Performance overlay (DTM-1 observations only; not N150 compliance)
const frames: number[] = []; let lastFrame = performance.now();
function perf(now: number) {
  frames.push(now - lastFrame); lastFrame = now; if (frames.length > 240) frames.shift();
  if (frames.length % 30 === 0) {
    const sorted = [...frames].sort((a, b) => a - b), avg = frames.reduce((a, b) => a + b, 0) / frames.length;
    const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0, info = renderer.info.render;
    $('perf').textContent = `${(1000 / avg).toFixed(0)} fps · ${avg.toFixed(1)} ms avg · p95 ${p95.toFixed(1)} ms · ${info.calls} draws · ${(info.triangles / 1000).toFixed(0)}k tris`;
  }
}

// Input — event timestamps share the performance.now clock with the loop (REQ-081)
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); game.setLineFromRay(ray.ray);
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  unlockAudio();
  if (e.button === 2) game.shot('defend', e.timeStamp); else if (e.button === 0) game.shot(e.shiftKey ? 'loft' : 'drive', e.timeStamp);
});
window.addEventListener('keydown', e => {
  if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return;
  unlockAudio();
  const side = settings.camera === 'batting' ? 1 : -1;     // screen-left = off side when facing the bowler
  if (e.code === 'Space') { e.preventDefault(); if (!$('start').hidden) return begin(); game.nextBall(e.timeStamp); }
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') game.nudgeAim(side as 1 | -1);
  if (e.code === 'KeyD' || e.code === 'ArrowRight') game.nudgeAim(-side as 1 | -1);
  if (e.code === 'KeyF') game.shot('defend', e.timeStamp);
});

// Settings
$('cam').addEventListener('change', e => { settings.camera = (e.target as HTMLSelectElement).value as CameraId; placeCamera(performance.now(), true); });
$('assist').addEventListener('change', e => { settings.lineAssist = (e.target as HTMLInputElement).checked; });
$('slow').addEventListener('change', e => { settings.halfSpeed = (e.target as HTMLInputElement).checked; });
$('sound').addEventListener('change', e => setSound((e.target as HTMLInputElement).checked));
$('res').addEventListener('change', e => { resScale = Number((e.target as HTMLSelectElement).value); resize(); });
function begin() {
  settings.overs = Number(($('oversSel') as HTMLSelectElement).value);
  settings.lineAssist = ($('assistStart') as HTMLInputElement).checked; ($('assist') as HTMLInputElement).checked = settings.lineAssist;
  $('start').hidden = true; unlockAudio(); game.restart();
}
$('go').addEventListener('click', begin);

window.addEventListener('resize', resize);
// Tab interruption: freeze the delivery timeline while hidden (CTL-012).
document.addEventListener('visibilitychange', () => { const t = performance.now(); if (document.hidden) game.pause(t); else game.resume(t); });
resize(); placeCamera(performance.now(), true);
startLoop({
  update: () => { game.update(performance.now()); },
  render: (_alpha, now) => { game.render(now); placeCamera(now); renderer.render(stage.scene, camera); drawHud(); perf(now); },
});

// Automated-check hook, only with ?debug in the URL (read-only use by tests; never needed to play)
if (new URLSearchParams(location.search).has('debug')) (window as unknown as { __cm: unknown }).__cm = { game, settings, renderer };
