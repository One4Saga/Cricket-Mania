/** Bootstrap: renderer, cameras, input, HUD and the fixed-step loop. Rendering only — no rules or physics here. */
import * as THREE from 'three';
import { GEOMETRY as G, type Vec3 } from '../sim';
import { toThree } from './coords';
import { buildStage } from './stage';
import { BattingMode, BowlingMode, type CameraId, type GameMode, type Mode, type Settings } from './game';
import { startLoop } from './loop';
import { setSound, unlockAudio } from './audio';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $('view') as HTMLCanvasElement;
const params = new URLSearchParams(location.search);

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
const mode: Mode = params.get('mode') === 'bowl' ? 'bowl' : 'bat';
const settings: Settings = { overs: Number(params.get('overs') ?? 2) || 2, lineAssist: params.get('assist') !== '0', halfSpeed: false, camera: mode === 'bowl' ? 'bowling' : 'batting', mode, autoRun: params.get('autorun') !== '0' };
const game: GameMode = mode === 'bowl' ? new BowlingMode(stage, settings) : new BattingMode(stage, settings);

// Cameras (experimental; none is final — review 09). Positions in sim coordinates.
const CAMS: Record<CameraId, { pos: Vec3; look: Vec3 }> = {
  batting: { pos: [G.batterStumpsX + 4.6, 0.95, 2.35], look: [0, 0.1, 0.9] },
  broadcast: { pos: [G.bowlerStumpsX - 24, 1.3, 7.5], look: [G.batterStumpsX, 0, 0.8] },
  bowling: { pos: [G.bowlerStumpsX - 10, -0.6, 4.0], look: [G.batterStumpsX, 0, 0.4] },
  side: { pos: [-1.2, 7.5, 1.5], look: [-1.2, 0, 1.1] },   // side-on at the bowler's crease (action review)
};
const AIMING: { pos: Vec3; look: Vec3 } = { pos: [G.batterStumpsX - 15, 0, 6.5], look: [G.batterStumpsX - 4.5, 0, 0] };   // pitch-map view
const camLook = new THREE.Vector3(), camPos = new THREE.Vector3(), want = new THREE.Vector3(), wantLook = new THREE.Vector3();
function placeCamera(now: number, snap = false) {
  let c = CAMS[settings.camera];
  if (game instanceof BowlingMode && (game.phase === 'aim' || game.phase === 'innings-over') && settings.camera === 'bowling') c = AIMING;
  toThree(c.pos, want); toThree(c.look, wantLook);
  if (game.hasContact(now)) {             // follow the shot from above the striker's end (presentation only)
    toThree([G.batterStumpsX + 9, 0, 9], want); wantLook.copy(game.ballPosition());
  }
  if (snap) { camPos.copy(want); camLook.copy(wantLook); }
  else { camPos.lerp(want, 0.05); camLook.lerp(wantLook, 0.1); }
  camera.position.copy(camPos); camera.lookAt(camLook);
}

// HUD
function drawHud() {
  const h = game.hud;
  $('team').textContent = h.team; $('score').textContent = h.score; $('overs').textContent = h.overs;
  $('last').textContent = h.live && (h.phase === 'live') ? h.live : h.lastBall; $('detail').textContent = h.phase === 'live' ? '' : h.detail;
  $('fieldName').textContent = h.field;
  $('prompt').textContent = h.summary ?? h.prompt;
  $('bowlerName').textContent = h.bowler;
  $('freehit').hidden = !h.freeHit;
  const dl = $('deliveries');
  const html = h.deliveries.map(d => `<span class="dl${d.selected ? ' sel' : ''}"><kbd>${d.key}</kbd> ${d.label}</span>`).join('');
  if (dl.innerHTML !== html) dl.innerHTML = html;
  const meter = $('meter');
  meter.hidden = h.meter === null;
  if (h.meter !== null) ($('meterFill') as HTMLElement).style.width = `${Math.min(100, (h.meter / 1.4) * 100)}%`;
  if (game instanceof BattingMode) $('aim').textContent = `${game.aimDeg > 0 ? game.aimDeg + '° off side' : game.aimDeg < 0 ? -game.aimDeg + '° leg side' : 'straight'}`;
  else $('aim').textContent = `${game.target.length < 0 ? 'full toss' : game.target.length.toFixed(1) + ' m'} · ${Math.round(Math.abs(game.target.line) * 100)} cm ${game.target.line >= 0 ? 'off' : 'leg'}`;
}

// Performance overlay (DTM-1 observations only; not N150 compliance). Monitored from M1 (review M3 §6):
// frame time, draw calls, triangles, simulation cost (play + judgement), animation/posing cost, JS heap (Chromium only).
const frames: number[] = [], simCost: number[] = [], animCost: number[] = []; let lastFrame = performance.now();
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
export const perfStats = { fps: 0, avg: 0, p95: 0, draws: 0, tris: 0, sim: 0, anim: 0, heapMB: 0 };
function perf(now: number, animMs: number) {
  frames.push(now - lastFrame); lastFrame = now; simCost.push(game.simMs); animCost.push(animMs);
  for (const a of [frames, simCost, animCost]) if (a.length > 240) a.shift();
  if (frames.length % 30 === 0) {
    const sorted = [...frames].sort((a, b) => a - b), avg = mean(frames);
    const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0, info = renderer.info.render;
    const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    Object.assign(perfStats, { fps: 1000 / avg, avg, p95, draws: info.calls, tris: info.triangles, sim: mean(simCost), anim: mean(animCost), heapMB: mem ? mem.usedJSHeapSize / 1048576 : 0 });
    $('perf').textContent = `${(1000 / avg).toFixed(0)} fps · ${avg.toFixed(1)} ms (p95 ${p95.toFixed(1)}) · ${info.calls} draws · ${(info.triangles / 1000).toFixed(0)}k tris · sim ${perfStats.sim.toFixed(2)} ms · anim ${perfStats.anim.toFixed(2)} ms${mem ? ` · heap ${perfStats.heapMB.toFixed(0)} MB` : ''}`;
  }
}

// Input — event timestamps share the performance.now clock with the loop (REQ-081)
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); game.pointerRay(ray.ray);
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  unlockAudio();
  if (e.button === 2) game.shot('defend', e.timeStamp); else if (e.button === 0) game.shot(e.shiftKey ? 'loft' : 'drive', e.timeStamp);
});
window.addEventListener('keydown', e => {
  if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return;
  if (e.repeat) return;
  unlockAudio();
  const side = settings.camera === 'broadcast' ? -1 : 1;     // screen-left = off side when facing the bowler
  if (e.code === 'Space') { e.preventDefault(); if (!$('start').hidden) return begin(); game.primary(e.timeStamp); }
  const left = (game instanceof BowlingMode ? (settings.camera === 'batting' ? -1 : 1) : side) as 1 | -1;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') game.nudgeAim(left);
  if (e.code === 'KeyD' || e.code === 'ArrowRight') game.nudgeAim((-left) as 1 | -1);
  if (e.code === 'KeyF') game.shot('defend', e.timeStamp);
  if (e.code === 'KeyB') game.cycleBowler();
  if (e.code === 'KeyG') game.cycleField();
  if (e.code === 'KeyR') game.runCall('run', e.timeStamp);
  if (e.code === 'KeyX') game.runCall('stop', e.timeStamp);
  if (game instanceof BowlingMode && /^Digit[1-4]$/.test(e.code)) game.selectDelivery(Number(e.code.slice(5)) - 1);
});

// Settings
($('cam') as HTMLSelectElement).value = settings.camera;
$('cam').addEventListener('change', e => { settings.camera = (e.target as HTMLSelectElement).value as CameraId; placeCamera(performance.now(), true); });
$('assist').addEventListener('change', e => { settings.lineAssist = (e.target as HTMLInputElement).checked; });
$('slow').addEventListener('change', e => { settings.halfSpeed = (e.target as HTMLInputElement).checked; });
($('autorun') as HTMLInputElement).checked = settings.autoRun;
$('autorun').addEventListener('change', e => { settings.autoRun = (e.target as HTMLInputElement).checked; });
$('sound').addEventListener('change', e => setSound((e.target as HTMLInputElement).checked));
$('res').addEventListener('change', e => { resScale = Number((e.target as HTMLSelectElement).value); resize(); });
document.body.dataset.mode = mode;
($(mode === 'bowl' ? 'modeBowl' : 'modeBat') as HTMLInputElement).checked = true;
($('oversSel') as HTMLSelectElement).value = String(settings.overs);
function begin() {
  const chosen: Mode = ($('modeBowl') as HTMLInputElement).checked ? 'bowl' : 'bat';
  const overs = Number(($('oversSel') as HTMLSelectElement).value);
  const assist = ($('assistStart') as HTMLInputElement).checked;
  if (chosen !== mode) {                                  // a mode owns its scene actors: reload into the other mode
    const q = new URLSearchParams(location.search); q.set('mode', chosen); q.set('overs', String(overs)); q.set('assist', assist ? '1' : '0'); q.set('go', '1');
    location.search = q.toString(); return;
  }
  settings.overs = overs; settings.lineAssist = assist; ($('assist') as HTMLInputElement).checked = assist;
  $('start').hidden = true; unlockAudio(); game.restart(); placeCamera(performance.now(), true);
}
$('go').addEventListener('click', begin);
if (params.has('go')) begin();

window.addEventListener('resize', resize);
// Tab interruption: freeze the delivery timeline while hidden (CTL-012/014).
document.addEventListener('visibilitychange', () => { const t = performance.now(); if (document.hidden) game.pause(t); else game.resume(t); });
resize(); placeCamera(performance.now(), true);
startLoop({
  update: () => { game.update(performance.now()); },
  render: (_alpha, now) => { const a0 = performance.now(); game.render(now); const anim = performance.now() - a0; placeCamera(now); renderer.render(stage.scene, camera); drawHud(); perf(now, anim); },
});

// Automated-check hook, only with ?debug in the URL (read-only use by tests; never needed to play)
if (params.has('debug')) (window as unknown as { __cm: unknown }).__cm = { game, settings, renderer, perfStats };
