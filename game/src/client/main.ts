/**
 * Bootstrap: renderer, cameras, input, HUD, the match flow screens (M4) and the fixed-step loop.
 * Rendering and presentation only — rules, scoring, the toss and the scorecard come from ../sim.
 */
import * as THREE from 'three';
import { GEOMETRY as G, TEAMS, roleOf, teamByKey, teamSheet, toss, type InningsCard, type TossCall, type TossChoice, type TossResult, type Vec3 } from '../sim';
import { toThree } from './coords';
import { buildStage } from './stage';
import { VIG_LIMITS } from './skinned';
import { ATTACK, BattingMode, BowlingMode, type CameraId, type GameMode, type Settings } from './game';
import { MatchSession } from './session';
import { startLoop } from './loop';
import { setSound, unlockAudio } from './audio';
import * as FIG from './figure';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>('view');
const params = new URLSearchParams(location.search);
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

// ---------------------------------------------------------------- settings (persisted per browser; optional)
interface Prefs extends Settings { sound: boolean; res: number; shadows: boolean; perf: boolean; team: string; opponent: string; overs: number }
const DEFAULTS: Prefs = { footAssist: true, characters: 'skinned', lineAssist: true, halfSpeed: false, camera: 'batting', autoRun: true, sound: true, res: 1, shadows: true, perf: true, team: 'kites', opponent: 'rams', overs: 2 };
function loadPrefs(): Prefs {
  try { return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem('cm.prefs') ?? '{}') as Partial<Prefs>) }; } catch { return { ...DEFAULTS }; }
}
const prefs = loadPrefs();
function savePrefs() { try { localStorage.setItem('cm.prefs', JSON.stringify(prefs)); } catch { /* storage unavailable: settings last this visit */ } }
const settings: Settings = prefs;   // the modes read the live settings object

// ---------------------------------------------------------------- renderer
// WebGL2 baseline (ADR-001). Pixel ratio capped for integrated graphics; user-selectable scale.
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = prefs.shadows; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * prefs.res);
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
const stage = buildStage();
const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 600);
setSound(prefs.sound);

// ---------------------------------------------------------------- match state
let session: MatchSession | null = null;
let paused = false;
let pendingSetup: { human: string; opponent: string; overs: number } | null = null;
let tossResult: TossResult | null = null;
let matchSeed = Number(params.get('seed') ?? Date.now() % 1e6) || 1;
const game = (): GameMode | null => session?.mode ?? null;

// ---------------------------------------------------------------- cameras (experimental; none is final — review 09)
const CAMS: Record<CameraId, { pos: Vec3; look: Vec3 }> = {
  batting: { pos: [G.batterStumpsX + 4.6, 0.95, 2.35], look: [0, 0.1, 0.9] },
  broadcast: { pos: [G.bowlerStumpsX - 24, 1.3, 7.5], look: [G.batterStumpsX, 0, 0.8] },
  bowling: { pos: [G.bowlerStumpsX - 10, -0.6, 4.0], look: [G.batterStumpsX, 0, 0.4] },
  side: { pos: [-1.2, 7.5, 1.5], look: [-1.2, 0, 1.1] },
  close: { pos: [G.batterStumpsX - 3.2, 3.4, 1.35], look: [G.batterStumpsX - 0.8, 0, 0.95] },   // VIG-001: the striker from short extra cover
};
/** VIG-001 close-up: the bowler from mid-off until just after release, then the striker. */
const CLOSE_BOWLER: { pos: Vec3; look: Vec3 } = { pos: [2.6, 4.6, 2.3], look: [-0.9, 0.1, 1.25] };   // short mid-off, clear of the umpire
const AIMING: { pos: Vec3; look: Vec3 } = { pos: [G.batterStumpsX - 15, 0, 6.5], look: [G.batterStumpsX - 4.5, 0, 0] };
const MENU_CAM: { pos: Vec3; look: Vec3 } = { pos: [-34, 26, 14], look: [0, 0, 0] };
/** The camera follows the role: behind the batter when you bat, behind the bowler when you bowl, unless you chose one. */
function activeCam(): CameraId {
  const g = game();
  if (g instanceof BowlingMode && settings.camera === 'batting') return 'bowling';
  if (g instanceof BattingMode && settings.camera === 'bowling') return 'batting';
  return settings.camera;
}
const camLook = new THREE.Vector3(), camPos = new THREE.Vector3(), want = new THREE.Vector3(), wantLook = new THREE.Vector3();
function placeCamera(now: number, snap = false) {
  const g = game(), cam = activeCam();
  let c = g ? CAMS[cam] : MENU_CAM;
  if (g instanceof BowlingMode && (g.phase === 'aim' || g.phase === 'innings-over') && cam === 'bowling') c = AIMING;
  if (g && cam === 'close' && g.simTime(now) < 0.12) c = CLOSE_BOWLER;
  toThree(c.pos, want); toThree(c.look, wantLook);
  if (g?.hasContact(now) && (cam !== 'close' || g.simTime(now) > (g.contactT() ?? 0) + 0.7)) { toThree([G.batterStumpsX + 9, 0, 9], want); wantLook.copy(g.ballPosition()); }
  if (!g) { const a = now / 20000; want.set(Math.sin(a) * 40, 24, Math.cos(a) * 40); }
  if (snap || cam === 'close') { camPos.copy(want); camLook.copy(wantLook); }   // the close-up cuts, like a broadcast
  else { camPos.lerp(want, 0.05); camLook.lerp(wantLook, 0.1); }
  camera.position.copy(camPos); camera.lookAt(camLook);
}

// ---------------------------------------------------------------- HUD
function drawHud() {
  const g = game();
  document.body.dataset.mode = g instanceof BowlingMode ? 'bowl' : g ? 'bat' : 'none';
  if (!g) return;
  const h = g.hud;
  $('team').textContent = h.team; $('score').textContent = h.score; $('overs').textContent = h.overs;
  $('chase').textContent = h.chase; $('chase').hidden = !h.chase;
  $('last').textContent = h.live && (h.phase === 'live') ? h.live : h.lastBall; $('detail').textContent = h.phase === 'live' ? '' : h.detail;
  $('fieldName').textContent = h.field;
  $('prompt').textContent = paused ? '' : h.prompt;
  $('bowlerName').textContent = h.bowler;
  $('freehit').hidden = !h.freeHit;
  const dl = $('deliveries');
  const html = h.deliveries.map(d => `<span class="dl${d.selected ? ' sel' : ''}"><kbd>${d.key}</kbd> ${esc(d.label)}</span>`).join('');
  if (dl.innerHTML !== html) dl.innerHTML = html;
  const meter = $('meter');
  meter.hidden = h.meter === null;
  if (h.meter !== null) $('meterFill').style.width = `${Math.min(100, (h.meter / 1.4) * 100)}%`;
  if (g instanceof BattingMode) $('aim').textContent = `${g.aimDeg > 0 ? g.aimDeg + '° off side' : g.aimDeg < 0 ? -g.aimDeg + '° leg side' : 'straight'}`;
  else $('aim').textContent = `${g.target.length < 0 ? 'full toss' : g.target.length.toFixed(1) + ' m'} · ${Math.round(Math.abs(g.target.line) * 100)} cm ${g.target.line >= 0 ? 'off' : 'leg'}`;
}

// Performance overlay (DTM-1 observations only; not N150 compliance).
const frames: number[] = [], simCost: number[] = [], animCost: number[] = []; let lastFrame = performance.now();
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
export const perfStats = { fps: 0, avg: 0, p95: 0, draws: 0, tris: 0, sim: 0, anim: 0, heapMB: 0 };
function perf(now: number, animMs: number) {
  frames.push(now - lastFrame); lastFrame = now; simCost.push(game()?.simMs ?? 0); animCost.push(animMs);
  for (const a of [frames, simCost, animCost]) if (a.length > 240) a.shift();
  if (frames.length % 30 === 0) {
    const sorted = [...frames].sort((a, b) => a - b), avg = mean(frames);
    const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0, info = renderer.info.render;
    const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    Object.assign(perfStats, { fps: 1000 / avg, avg, p95, draws: info.calls, tris: info.triangles, sim: mean(simCost), anim: mean(animCost), heapMB: mem ? mem.usedJSHeapSize / 1048576 : 0 });
    $('perf').hidden = !prefs.perf;
    $('perf').textContent = `${(1000 / avg).toFixed(0)} fps · ${avg.toFixed(1)} ms (p95 ${p95.toFixed(1)}) · ${info.calls} draws · ${(info.triangles / 1000).toFixed(0)}k tris · sim ${perfStats.sim.toFixed(2)} ms · anim ${perfStats.anim.toFixed(2)} ms${mem ? ` · heap ${perfStats.heapMB.toFixed(0)} MB` : ''}`;
  }
}

// ---------------------------------------------------------------- screens
type ScreenId = 'menu' | 'teams' | 'toss' | 'lineups' | 'break' | 'result' | 'scorecard' | 'settings' | 'pause' | 'help';
let screen: ScreenId | null = 'menu';
let returnTo: ScreenId | null = null;   // where Back goes from settings / scorecard / help
function show(id: ScreenId | null) {
  screen = id;
  document.querySelectorAll<HTMLElement>('.screen').forEach(s => { s.hidden = s.id !== `s-${id}`; });
  $('screens').hidden = id === null;
  if (id) ($(`s-${id}`).querySelector<HTMLElement>('[data-primary]') ?? $(`s-${id}`).querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
}

function teamOptions(sel: HTMLSelectElement, value: string) {
  sel.innerHTML = TEAMS.map(t => `<option value="${t.key}">${esc(t.name)}</option>`).join(''); sel.value = value;
}
teamOptions($('teamSel'), prefs.team); teamOptions($('oppSel'), prefs.opponent);
$<HTMLSelectElement>('oversSel').value = String(prefs.overs);
function syncTeamPreview() {
  const a = $<HTMLSelectElement>('teamSel').value, b = $<HTMLSelectElement>('oppSel').value;
  $('teamsErr').textContent = a === b ? 'Choose two different teams.' : '';
  $<HTMLButtonElement>('toToss').disabled = a === b;
  for (const [id, key] of [['kitA', a], ['kitB', b]] as const) $(id).style.background = teamByKey(key).kit.cap;
}
$('teamSel').addEventListener('change', syncTeamPreview); $('oppSel').addEventListener('change', syncTeamPreview); syncTeamPreview();

function lineupHtml(key: string, title: string) {
  const t = teamByKey(key), s = teamSheet(t);
  return `<div class="lineup"><h3><span class="kit" style="background:${t.kit.cap}"></span>${esc(title)}: ${esc(t.name)}</h3><ol>` +
    s.players.map((p, i) => {
      const r = roleOf(i), a = ATTACK[i];
      return `<li><span>${esc(p.name)}</span><span class="role">${r === 'bowler' && a ? esc(a.label) : r}</span></li>`;
    }).join('') + '</ol></div>';
}

function inningsTable(c: InningsCard) {
  const bat = c.batting.filter(b => b.batted).map(b => `<tr><td>${esc(b.name)}</td><td class="how">${esc(b.howOut)}</td><td>${b.runs}${b.notOut ? '*' : ''}</td><td>${b.balls}</td><td>${b.fours}</td><td>${b.sixes}</td><td>${b.balls ? (100 * b.runs / b.balls).toFixed(0) : '–'}</td></tr>`).join('');
  const dnb = c.batting.filter(b => !b.batted).map(b => esc(b.name)).join(', ');
  const bowl = c.bowling.map(b => `<tr><td>${esc(b.name)}</td><td>${b.overs}</td><td>${b.maidens}</td><td>${b.runs}</td><td>${b.wickets}</td><td>${b.wides}</td><td>${b.noBalls}</td></tr>`).join('');
  const e = c.extras;
  return `<section class="inn"><h3>${esc(c.team)} — ${c.runs}/${c.wickets} (${c.overs} ov)</h3>
    <table class="bat"><thead><tr><th>Batter</th><th></th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr></thead><tbody>${bat}</tbody></table>
    <p class="note">Extras ${e.total} (w ${e.wides}, nb ${e.noBalls}, b ${e.byes}, lb ${e.legByes})${dnb ? ` · Did not bat: ${dnb}` : ''}</p>
    ${c.fallOfWickets.length ? `<p class="note">Fall of wickets: ${esc(c.fallOfWickets.join(', '))}</p>` : ''}
    <table><thead><tr><th>Bowler</th><th>O</th><th>M</th><th>R</th><th>W</th><th>Wd</th><th>NB</th></tr></thead><tbody>${bowl}</tbody></table></section>`;
}
function fillScorecard() {
  if (!session) return;
  const sc = session.card;
  $('cardBody').innerHTML = sc.innings.map(inningsTable).join('') + (sc.result ? `<p class="resline">${esc(sc.result)}</p>` : sc.target ? `<p class="note">Target ${sc.target}</p>` : '');
}

// Menu
$('mPlay').addEventListener('click', () => show('teams'));
$('mSettings').addEventListener('click', () => { returnTo = 'menu'; show('settings'); });
$('mHelp').addEventListener('click', () => { returnTo = 'menu'; show('help'); });
$('teamsBack').addEventListener('click', () => show('menu'));
// Teams -> toss
$('toToss').addEventListener('click', () => {
  const human = $<HTMLSelectElement>('teamSel').value, opponent = $<HTMLSelectElement>('oppSel').value, overs = Number($<HTMLSelectElement>('oversSel').value);
  if (human === opponent) return;
  Object.assign(prefs, { team: human, opponent, overs }); savePrefs();
  pendingSetup = { human, opponent, overs }; tossResult = null; startToss();
});
function startToss() {
  const s = pendingSetup!; matchSeed = (matchSeed * 1103515245 + 12345) % 2147483647 || 1;
  $('tossTitle').textContent = `${teamByKey(s.human).name} v ${teamByKey(s.opponent).name} · ${s.overs} over${s.overs === 1 ? '' : 's'} a side`;
  $('tossCall').hidden = false; $('tossWon').hidden = true; $('tossLost').hidden = true; $('tossText').textContent = 'Your captain calls…';
  show('toss');
}
function callToss(call: TossCall) {
  // The coin is decided by the seed alone; your call only decides who won it.
  const peek = toss(matchSeed, call, 'bat');
  $('tossCall').hidden = true;
  if (peek.humanWon) { $('tossText').textContent = `It's ${peek.coin}. You won the toss.`; $('tossWon').hidden = false; $('tossWon').querySelector<HTMLElement>('button')?.focus(); tossCallMade = call; }
  else {
    tossResult = peek;
    const opp = teamByKey(pendingSetup!.opponent).name;
    $('tossText').textContent = `It's ${peek.coin}. ${opp} won the toss and chose to ${peek.choice} first.`;
    $('tossLost').hidden = false; $('tossLost').querySelector<HTMLElement>('button')?.focus();
  }
}
let tossCallMade: TossCall = 'heads';
function chooseAfterToss(choice: TossChoice) { tossResult = toss(matchSeed, tossCallMade, choice); toLineups(); }
$('heads').addEventListener('click', () => callToss('heads')); $('tails').addEventListener('click', () => callToss('tails'));
$('chooseBat').addEventListener('click', () => chooseAfterToss('bat')); $('chooseBowl').addEventListener('click', () => chooseAfterToss('bowl'));
$('tossOk').addEventListener('click', () => toLineups());
function toLineups() {
  const s = pendingSetup!, t = tossResult!;
  $('lineupText').textContent = t.humanBatsFirst ? `You bat first. ${teamByKey(s.opponent).name} will chase.` : `You bowl first, then chase.`;
  $('lineupBody').innerHTML = lineupHtml(s.human, 'Your XI') + lineupHtml(s.opponent, 'Opposition');
  show('lineups');
}
$('startMatch').addEventListener('click', () => startMatch());
function startMatch() {
  const s = pendingSetup!, t = tossResult!;
  session?.dispose();
  session = new MatchSession(stage, settings, { ...s, humanBatsFirst: t.humanBatsFirst }, matchSeed);
  paused = false; inningsShown = 0; show(null); unlockAudio(); placeCamera(performance.now(), true);
}
let inningsShown = 0;   // which end-of-innings screens have been shown (avoid re-opening each frame)
function checkFlow() {
  if (!session || screen !== null) return;
  if (session.inningsOver && session.matchOver && inningsShown < 2) {
    inningsShown = 2; fillScorecard();
    const human = teamByKey(session.setup.human).name, res = session.match.result ?? '';
    $('resultText').textContent = res;
    $('resultSub').textContent = res.startsWith(human) ? 'Victory.' : res === 'Match tied' ? 'A tie — the Super Over arrives in a later build.' : 'Defeat.';
    $('resultCard').innerHTML = $('cardBody').innerHTML; show('result');
  } else if (session.inningsOver && !session.matchOver && inningsShown < 1) {
    inningsShown = 1; fillScorecard();
    const c = session.card.innings[0]!, tgt = session.match.target!;
    const chasing = session.match.config.teams[session.humanTeam].name !== c.team;
    $('breakText').textContent = `${c.team} made ${c.runs}/${c.wickets} in ${c.overs} overs.`;
    $('breakTarget').textContent = `${chasing ? 'You need' : `${session.match.config.teams[(1 - session.humanTeam) as 0 | 1].name} need`} ${tgt} to win from ${session.match.config.oversPerInnings * 6} balls.`;
    $('breakCard').innerHTML = inningsTable(c); show('break');
  }
}
$('secondInnings').addEventListener('click', () => { session?.startSecondInnings(); show(null); placeCamera(performance.now(), true); });
$('breakCardBtn').addEventListener('click', () => { returnTo = 'break'; fillScorecard(); show('scorecard'); });
$('resultCardBtn').addEventListener('click', () => { returnTo = 'result'; show('scorecard'); });
$('cardBack').addEventListener('click', () => show(returnTo ?? 'menu'));
$('rematch').addEventListener('click', () => { if (pendingSetup) startToss(); });
$('toMenu').addEventListener('click', () => quitToMenu());
function quitToMenu() { session?.dispose(); session = null; paused = false; show('menu'); }

// Pause (P or Esc): freezes the delivery timeline; input is ignored until resumed (CTL-012/014).
function setPaused(on: boolean) {
  const g = game(); if (!g) return;
  const t = performance.now();
  paused = on; if (on) { g.pause(t); show('pause'); } else { g.resume(t); show(null); }
}
$('resume').addEventListener('click', () => setPaused(false));
$('pSettings').addEventListener('click', () => { returnTo = 'pause'; show('settings'); });
$('pCard').addEventListener('click', () => { returnTo = 'pause'; fillScorecard(); show('scorecard'); });
$('pQuit').addEventListener('click', () => quitToMenu());
$('helpBack').addEventListener('click', () => show(returnTo ?? 'menu'));

// Settings screen
const bindCheck = (id: string, key: 'footAssist' | 'lineAssist' | 'halfSpeed' | 'autoRun' | 'sound' | 'shadows' | 'perf', apply?: (v: boolean) => void) => {
  const el = $<HTMLInputElement>(id); el.checked = prefs[key];
  el.addEventListener('change', () => { prefs[key] = el.checked; apply?.(el.checked); savePrefs(); });
};
bindCheck('assist', 'lineAssist'); bindCheck('footassist', 'footAssist'); bindCheck('slow', 'halfSpeed'); bindCheck('autorun', 'autoRun');
{ const el = $('skinned') as HTMLInputElement; el.checked = (prefs.characters ?? 'skinned') === 'skinned';
  el.addEventListener('change', () => { prefs.characters = el.checked ? 'skinned' : 'classic'; savePrefs(); }); }
$('vigLimits').innerHTML = VIG_LIMITS.map(l => `<li>${l}</li>`).join('');
bindCheck('sound', 'sound', v => setSound(v)); bindCheck('perfOn', 'perf', v => { $('perf').hidden = !v; });
bindCheck('shadows', 'shadows', v => { renderer.shadowMap.enabled = v; stage.scene.traverse(o => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.needsUpdate = true; }); });
$<HTMLSelectElement>('cam').value = prefs.camera;
$('cam').addEventListener('change', e => { prefs.camera = (e.target as HTMLSelectElement).value as CameraId; savePrefs(); placeCamera(performance.now(), true); });
$<HTMLSelectElement>('res').value = String(prefs.res);
$('res').addEventListener('change', e => { prefs.res = Number((e.target as HTMLSelectElement).value); savePrefs(); resize(); });
$('setBack').addEventListener('click', () => show(returnTo ?? 'menu'));
$('gear').addEventListener('click', () => { if (game() && !paused) setPaused(true); else if (!game()) { returnTo = screen; show('settings'); } });

// ---------------------------------------------------------------- input
// Event timestamps share the performance.now clock with the loop (REQ-081). Nothing reaches the game while a screen
// is open or the game is paused, so a pause is predictable: no input is buffered across it.
const playing = () => !!game() && screen === null && !paused;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointermove', e => {
  if (!playing()) return;
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); game()!.pointerRay(ray.ray);
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  unlockAudio(); if (!playing()) return;
  if (e.button === 2) game()!.shot('defend', e.timeStamp); else if (e.button === 0) game()!.shot(e.shiftKey ? 'loft' : 'drive', e.timeStamp);
});
window.addEventListener('keydown', e => {
  const tag = (e.target as HTMLElement).tagName;
  if (e.repeat) return;
  unlockAudio();
  if ((e.code === 'Escape' || e.code === 'KeyP') && game()) {
    e.preventDefault();
    if (screen === null && !paused) setPaused(true);
    else if (screen === 'pause') setPaused(false);
    else if (paused && (screen === 'settings' || screen === 'scorecard')) show('pause');
    return;
  }
  if (screen === 'pause' && e.code === 'Space') { e.preventDefault(); return; }   // no native button activation either
  if (screen !== null) {                  // screens: Space/Enter activates the focused (or primary) button
    // Space/Enter activate the primary button — except on the pause screen, where only P/Esc or a click resumes, so a
    // habitual Space press can never unpause into a live delivery.
    if (e.code === 'Space' && screen !== 'pause' && tag !== 'BUTTON' && tag !== 'SELECT' && tag !== 'INPUT') {
      e.preventDefault();
      [...$(`s-${screen}`).querySelectorAll<HTMLButtonElement>('[data-primary]')].find(b => b.offsetParent !== null && !b.disabled)?.click();
    }
    return;
  }
  if (!playing()) return;
  const g = game()!;
  // A / ←  moves the aim (batting) or target (bowling) toward whatever is on the SCREEN's left for the active camera:
  // project an off-side and a leg-side point near the striker and compare (no per-camera sign constants to get wrong).
  const offP = toThree([G.batterStumpsX - 4, 2, 0]).project(camera), legP = toThree([G.batterStumpsX - 4, -2, 0]).project(camera);
  const side = (offP.x < legP.x ? 1 : -1) as 1 | -1;
  if (e.code === 'Space') { e.preventDefault(); g.primary(e.timeStamp); }
  const left = (g instanceof BowlingMode ? -side : side) as 1 | -1;   // BowlingMode.nudgeAim(+1) moves the target toward leg
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') g.nudgeAim(left);
  if (e.code === 'KeyD' || e.code === 'ArrowRight') g.nudgeAim((-left) as 1 | -1);
  if (e.code === 'KeyF') g.shot('defend', e.timeStamp);
  if (g instanceof BattingMode && (e.code === 'KeyW' || e.code === 'ArrowUp')) g.setFoot('front', e.timeStamp);
  if (g instanceof BattingMode && (e.code === 'KeyS' || e.code === 'ArrowDown')) g.setFoot('back', e.timeStamp);
  if (g instanceof BattingMode && e.code === 'KeyQ') g.setLoft(-1);
  if (g instanceof BattingMode && e.code === 'KeyE') g.setLoft(1);
  if (e.code === 'KeyB') g.cycleBowler();
  if (e.code === 'KeyG') g.cycleField();
  if (e.code === 'KeyR') g.runCall('run', e.timeStamp);
  if (e.code === 'KeyX') g.runCall('stop', e.timeStamp);
  if (e.code === 'KeyC') { const order: CameraId[] = ['batting', 'broadcast', 'bowling', 'side', 'close']; prefs.camera = order[(order.indexOf(prefs.camera) + 1) % order.length]!; $<HTMLSelectElement>('cam').value = prefs.camera; savePrefs(); }
  if (g instanceof BowlingMode && /^Digit[1-4]$/.test(e.code)) g.selectDelivery(Number(e.code.slice(5)) - 1);
});

window.addEventListener('keyup', e => { if (screen === 'pause' && e.code === 'Space') e.preventDefault(); });
window.addEventListener('resize', resize);
// Tab interruption: pause the match (same predictable pause as P/Esc).
document.addEventListener('visibilitychange', () => { if (document.hidden && playing()) setPaused(true); });
resize(); placeCamera(performance.now(), true); show('menu');
startLoop({
  update: () => { if (!paused) game()?.update(performance.now()); checkFlow(); },
  render: (_alpha, now) => {
    const a0 = performance.now(); game()?.render(now); const anim = performance.now() - a0;
    placeCamera(now); renderer.render(stage.scene, camera); drawHud(); perf(now, anim);
  },
});

// Quick start for automated checks: ?quick=bat|bowl&overs=n starts a match directly (read-only test use; never needed to play).
const quick = params.get('quick');
if (quick === 'bat' || quick === 'bowl') {
  pendingSetup = { human: 'kites', opponent: 'rams', overs: Number(params.get('overs') ?? 1) || 1 };
  tossResult = { coin: 'heads', humanWon: true, choice: quick, humanBatsFirst: quick === 'bat' }; startMatch();
}
if (params.has('debug')) (window as unknown as { __cm: unknown }).__cm = { get game() { return game(); }, get session() { return session; }, settings, renderer, camera, perfStats, setPaused, show, fig: FIG };
