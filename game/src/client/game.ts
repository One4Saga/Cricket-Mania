/**
 * Game modes (M2): BAT against a computer bowler, or BOWL against a computer batter. Both orchestrate the
 * engine-agnostic core (../sim): physics, contact, umpire calls, adjudication and the AI live there; this layer maps
 * input onto the authoritative timeline and draws state. Animation follows the simulation clock (release at t = 0).
 */
import * as THREE from 'three';
import {
  BAT, DELIVERIES, DeliveryClock, GEOMETRY as G, PROFILES, SHOTS, applyBall, callDelivery, eligibleBowlers, executeDelivery,
  handsHeightFor, idealSwingStart, mulberry32, newMatch, oversString, playBall, positionAt, remember, resolveBall, solveAim, bowl,
  swingAngle, terminalTime, toBallOutcome,
  type AIDecision, type BatterMemory, type BatterProfile, type DeliveryCall, type Execution, type MatchState, type ReleaseAim,
  type Resolution, type Rng, type ShotId, type Trajectory, type Vec3,
} from '../sim';
import { toThree } from './coords';
import { BatView, FIELD_M1, makeFigure, place } from './actors';
import { BatterRig, type BowlerStyle, familyFor, handWorld, makeRig, placeRig, poseBowler, poseKeeper, poseReady, poseSignal, poseUmpire, type Rig } from './figure';
import { play } from './audio';
import type { Stage } from './stage';

export type CameraId = 'batting' | 'broadcast' | 'bowling' | 'side';
export type Mode = 'bat' | 'bowl';
export interface Settings { overs: number; lineAssist: boolean; halfSpeed: boolean; camera: CameraId; mode: Mode }

type Phase = 'ready' | 'aim' | 'runup' | 'live' | 'dead' | 'innings-over';
const AFTER = 2.4;           // s to watch the ball after contact

export interface HudModel {
  score: string; overs: string; team: string; lastBall: string; detail: string; prompt: string; phase: Phase; summary: string | null;
  bowler: string; deliveries: { key: string; label: string; selected: boolean }[]; freeHit: boolean; meter: number | null;
}

/** Bowling roster for both sides: player index -> style and repertoire (original, generic roles). */
export const ATTACK: Record<number, { style: BowlerStyle; repertoire: string[]; label: string }> = {
  10: { style: { arm: 'R', family: 'pace', runup: 1.5, speed: 6.5 }, repertoire: ['pace', 'outswinger', 'inswinger', 'slower'], label: 'right-arm fast' },
  9:  { style: { arm: 'L', family: 'pace', runup: 1.4, speed: 6.2 }, repertoire: ['pace', 'inswinger', 'outswinger', 'slower'], label: 'left-arm fast-medium' },
  8:  { style: { arm: 'R', family: 'finger', runup: 0.9, speed: 3.2 }, repertoire: ['offbreak'], label: 'right-arm off-spin' },
  7:  { style: { arm: 'R', family: 'wrist', runup: 0.9, speed: 3.4 }, repertoire: ['legbreak'], label: 'right-arm leg-spin' },
  6:  { style: { arm: 'R', family: 'pace', runup: 1.3, speed: 5.6 }, repertoire: ['pace', 'outswinger', 'slower'], label: 'right-arm medium' },
};
const releaseY = (arm: 'R' | 'L') => (arm === 'R' ? -0.22 : 0.22);   // over the wicket (+y = off side for a RH batter)
const lengthName = (L: number, spin: boolean) => L < 0 ? 'full toss' : L < 1.0 ? 'yorker' : L < (spin ? 2.5 : 3.5) ? 'full' : L < (spin ? 5.5 : 7.5) ? 'good length' : 'short';
const KITS = { kites: { shirt: '#f4f4ef', cap: '#1d4f7a' }, rams: { shirt: '#f4f4ef', cap: '#7a2a1d' } };
const TEAMS = { kites: 'Harbour Kites', rams: 'Highveld Rams' };

abstract class BaseMode {
  match!: MatchState; phase: Phase = 'ready';
  protected rng: Rng;
  protected traj: Trajectory | null = null; protected deliveryId = 'pace'; protected clock: DeliveryClock | null = null;
  protected res: Resolution | null = null; protected call: DeliveryCall = { noBall: false, wide: false, reasons: [] };
  protected committed = false; protected aim: ReleaseAim | null = null; protected bowlerId = 10;
  protected flags = { pitch: false, contact: false, stumps: false, signal: 0 };
  protected signal: 'noball' | 'wide' | 'out' | 'four' | 'six' | null = null;
  protected bowler: Rig; protected batter: BatterRig; protected nonStriker: Rig; protected keeper: Rig; protected umpire: Rig;
  protected ball: THREE.Mesh; protected bat: BatView; protected pitchMark: THREE.Mesh;
  protected tmp = new THREE.Vector3();
  hud: HudModel = { score: '0/0', overs: '0.0', team: '', lastBall: '', detail: '', prompt: '', phase: 'ready', summary: null, bowler: '', deliveries: [], freeHit: false, meter: null };
  aimDeg = 0;

  constructor(protected stage: Stage, public settings: Settings, seed: number, bowlingKit: { shirt: string; cap: string }, battingKit: { shirt: string; cap: string }) {
    this.rng = mulberry32(seed);
    const scene = stage.scene;
    this.bowler = makeRig({ shirt: bowlingKit.shirt, cap: bowlingKit.cap }, 1.9);
    this.batter = new BatterRig(scene, { shirt: battingKit.shirt, cap: battingKit.cap });
    this.nonStriker = makeRig({ shirt: battingKit.shirt, cap: battingKit.cap, pads: true });
    this.keeper = makeRig({ shirt: bowlingKit.shirt, cap: bowlingKit.cap, pads: true });
    this.umpire = makeRig({ shirt: '#e9e6dc', trousers: '#2a2a2a', cap: '#e9e6dc' }, 1.78);
    for (const r of [this.bowler, this.nonStriker, this.keeper, this.umpire]) scene.add(r.root);
    placeRig(this.nonStriker, [0.7, 1.5, 0], [1, 0, 0]); poseReady(this.nonStriker, 0.2);
    placeRig(this.keeper, [G.batterStumpsX + 1.6, 0.35, 0], [-1, 0, 0]); poseKeeper(this.keeper);
    placeRig(this.umpire, [G.bowlerStumpsX - 1.7, 0.55, 0], [1, 0, 0]);   // beside the bowler's line, out of the bowling camera
    for (const [x, y] of FIELD_M1) { const f = makeFigure(bowlingKit.cap); place(f, [x, y, 0], [G.batterStumpsX - x, -y, 0]); scene.add(f.root); }
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), new THREE.MeshLambertMaterial({ color: '#b3141b' }));
    this.ball.castShadow = true; this.ball.visible = false; scene.add(this.ball);
    this.bat = new BatView(scene);
    this.pitchMark = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.09, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
    this.pitchMark.rotation.x = -Math.PI / 2; this.pitchMark.visible = false; scene.add(this.pitchMark);
  }

  protected newMatchFor(bowlingSide: 'kites' | 'rams'): MatchState {
    const mk = (key: 'kites' | 'rams') => ({ name: TEAMS[key], players: Array.from({ length: 11 }, (_, i) => ({ id: `${key}-${i + 1}`, name: `${key === 'kites' ? 'Kites' : 'Rams'} ${i + 1}` })) });
    const batting = bowlingSide === 'kites' ? 'rams' : 'kites';
    return newMatch({ oversPerInnings: this.settings.overs, playersPerSide: 11, ballsPerOver: 6, freeHit: true,
      maxOversPerBowler: Math.max(1, Math.ceil(this.settings.overs / 5)), teams: [mk(batting), mk(bowlingSide)] });
  }

  get inn() { return this.match.innings[0]!; }
  get style(): BowlerStyle {
    const a = ATTACK[this.bowlerId] ?? ATTACK[10]!, f = familyFor(this.deliveryId);
    return { ...a.style, family: a.style.family === 'pace' ? f : a.style.family };
  }
  simTime(wall: number) { return this.clock ? this.clock.simTime(wall) : -9; }
  pause(wall: number) { this.clock?.pause(wall); }
  resume(wall: number) { this.clock?.resume(wall); }
  hasContact(now: number) { const c = this.res?.contact; return !!c && !!this.res?.after && this.simTime(now) >= c.t; }
  ballPosition(): THREE.Vector3 { return this.ball.position; }
  get releaseAt() { return this.clock?.releaseWallTime ?? 0; }

  protected pickBowlerIfNeeded() {
    if (this.inn.currentBowler !== null) { this.bowlerId = this.inn.currentBowler; return; }
    const el = eligibleBowlers(this.match).filter(i => ATTACK[i]);
    if (!el.includes(this.bowlerId)) this.bowlerId = el[0] ?? eligibleBowlers(this.match)[0]!;
  }
  /** Change bowler — allowed only before the first ball of an over. */
  cycleBowler() {
    if (this.inn.currentBowler !== null || (this.phase !== 'ready' && this.phase !== 'dead' && this.phase !== 'aim')) return;
    const el = eligibleBowlers(this.match).filter(i => ATTACK[i]);
    if (el.length) { this.bowlerId = el[(el.indexOf(this.bowlerId) + 1) % el.length]!; this.onBowlerChanged(); this.refreshHud(); }
  }
  protected onBowlerChanged() {}

  /** Common per-ball transitions, sounds and signals. Ends the ball once it is dead. */
  protected tick(now: number, swingShot: ShotId | null) {
    if (!this.traj) return;
    const t = this.simTime(now);
    if (this.phase === 'runup' && t >= 0) this.phase = 'live';
    if (this.phase !== 'live') return;
    const ev = this.traj.events, contactT = this.res?.contact?.t;
    if (ev.bounce && t >= ev.bounce.t && (contactT === undefined || ev.bounce.t < contactT) && !this.flags.pitch) { this.flags.pitch = true; play('pitch'); }
    if (contactT !== undefined && t >= contactT && !this.flags.contact) {
      this.flags.contact = true; play(swingShot === 'defend' ? 'block' : ((this.res?.edge ?? 0) > 0.25 ? 'edge' : 'middle'));
    }
    const bowled = this.res?.kind === 'bowled' || this.res?.kind === 'played-on';
    const stumpT = this.res?.kind === 'played-on' ? (contactT ?? 0) + 0.12 : ev.atStumps?.t;
    if (bowled && stumpT !== undefined && t >= stumpT && !this.flags.stumps) { this.flags.stumps = true; play('stumps'); }
    if (this.call.noBall && t > 0.15 && !this.flags.signal) { this.flags.signal = 1; this.signal = 'noball'; play('call'); }
    const end = contactT !== undefined ? contactT + AFTER : (ev.atStumps ? ev.atStumps.t + 0.9 : 1.6);
    if (t >= end) this.finishBall(now);
  }
  protected abstract finishBall(now: number): void;

  /** Apply the adjudicated ball to the match with its replay trace (MCH-009). Returns the umpire's note. */
  protected commit(trace: Record<string, unknown>): { note?: string } {
    const res = this.res ?? resolveBall(this.traj!, null);
    const freeHit = this.inn.freeHit;
    const { outcome, note } = toBallOutcome(res, this.bowlerId, this.call, freeHit);
    if (res.kind === 'four' || res.kind === 'six') play('boundary');
    applyBall(this.match, outcome, { ...trace, call: { noBall: this.call.noBall, wide: this.call.wide }, freeHit });
    this.committed = true;
    this.signal = this.call.wide ? 'wide' : outcome.dismissal ? 'out' : res.kind === 'six' ? 'six' : res.kind === 'four' ? 'four' : this.call.noBall ? 'noball' : null;
    if (outcome.dismissal) play('appeal');
    return note ? { note } : {};
  }

  protected endBallState() {
    this.flags = { pitch: false, contact: false, stumps: this.flags.stumps, signal: 0 };
    this.phase = this.inn.complete ? 'innings-over' : 'dead';
    if (this.inn.complete) {
      const inn = this.inn, names = this.match.config.teams[inn.battingTeam].players;
      const bf = inn.batterRuns.map((r, id) => ({ id, r, b: inn.batterBalls[id]!, out: inn.out[id] }))
        .filter(x => x.b > 0 || x.out || x.id === inn.striker || x.id === inn.nonStriker);
      this.hud.summary = `Innings complete: ${inn.runs}/${inn.wickets} in ${oversString(inn.legalBalls)} overs. ` +
        bf.map(x => `${names[x.id]!.name}: ${x.r}${x.out ? ` (${x.out})` : '*'} ${x.b}b`).join(' · ') + '. Press Space to play again.';
    }
    this.refreshHud();
  }

  protected refreshHud() {
    const inn = this.inn;
    this.hud.team = this.match.config.teams[inn.battingTeam].name;
    this.hud.score = `${inn.runs}/${inn.wickets}`; this.hud.overs = `${oversString(inn.legalBalls)} / ${this.settings.overs}`;
    this.hud.phase = this.phase; this.hud.freeHit = inn.freeHit;
    const a = ATTACK[this.bowlerId];
    this.hud.bowler = `${this.match.config.teams[(1 - inn.battingTeam) as 0 | 1].players[this.bowlerId]!.name} · ${a?.label ?? ''}`;
  }

  /** Shared presentation: bowler action synced to release, ball in hand until release, stumps, umpire, pitch mark. */
  protected renderCommon(now: number) {
    const t = this.clock ? this.simTime(now) : -9;
    const style = this.style, y0 = releaseY(style.arm);
    const active = this.phase === 'runup' || this.phase === 'live' || (this.phase === 'dead' && t < 1.2);
    if (active) placeRig(this.bowler, poseBowler(this.bowler, style, Math.max(-style.runup, t), y0), [1, 0, 0]);
    else { placeRig(this.bowler, [-style.runup * style.speed * 0.8 - 1, y0 - 0.4, 0], [1, 0, 0]); poseReady(this.bowler, 0.1); }
    if (this.phase === 'runup' || (this.phase === 'live' && t < 0)) {
      handWorld(this.bowler, style.arm, this.ball.position); this.ball.visible = true;
    } else if (this.traj && t >= 0 && (this.phase === 'live' || this.phase === 'dead')) {
      const c = this.res?.contact, after = this.res?.after;
      const p: Vec3 = c && after && t >= c.t ? positionAt(after.samples, t - c.t) : positionAt(this.traj.samples, t);
      toThree(p, this.ball.position); this.ball.visible = true;
    } else this.ball.visible = false;
    const w = this.stage.strikerWicket;
    const broken = this.flags.stumps && (this.phase === 'live' || this.phase === 'dead');
    w.children.forEach((c, i) => {
      if (i < 3) { c.rotation.x = broken ? (i - 1) * 0.25 : 0; c.rotation.z = broken ? 0.35 : 0; }
      else { c.position.y = G.stumpHeight + 0.012 + (broken ? 0.25 + 0.1 * i : 0); c.rotation.z = broken ? i : 0; }
    });
    if (this.signal && (this.phase === 'dead' || this.phase === 'live')) poseSignal(this.umpire, this.signal, now / 1000);
    else poseUmpire(this.umpire, t);
    const b = this.traj?.events.bounce;
    this.pitchMark.visible = !!b && t >= (b?.t ?? 99) && (this.phase === 'live' || this.phase === 'dead');
    if (b) toThree([b.p[0], b.p[1], 0.004], this.pitchMark.position);
  }
  protected resetBallVisuals() { this.flags.stumps = false; this.signal = null; }
}

/** You bat; the computer bowls (M1 flow, now with animated bowlers and umpire calls). */
export class BattingMode extends BaseMode {
  private swing: { shot: ShotId; ts: number; aimDeg: number; yLine: number } | null = null;
  private handsZ: number = BAT.handsZ; yLine = 0.05;

  constructor(stage: Stage, settings: Settings, seed = 2026) {
    super(stage, settings, seed, KITS.rams, KITS.kites);
    this.match = this.newMatchFor('rams');
    this.refreshHud();
  }

  restart() { this.match = this.newMatchFor('rams'); this.phase = 'ready'; this.hud.summary = null; this.hud.lastBall = ''; this.hud.detail = ''; this.traj = null; this.clock = null; this.resetBallVisuals(); this.refreshHud(); }

  /** Space: the computer bowler chooses from its repertoire (seeded) and runs in. */
  primary(now: number) {
    if (this.phase === 'innings-over') { this.restart(); return; }
    if (this.phase !== 'ready' && this.phase !== 'dead') return;
    this.resetBallVisuals();
    this.pickBowlerIfNeeded();
    const rep = ATTACK[this.bowlerId]?.repertoire ?? ['pace'];
    this.deliveryId = rep[Math.floor(this.rng() * rep.length)]!;
    const d = DELIVERIES[this.deliveryId]!, spin = d.spinRev > 0;
    const length = spin ? 2.5 + this.rng() * 4.5 : 2.5 + this.rng() * 7;
    const line = -0.2 + this.rng() * 0.6;
    this.aim = solveAim(d, G.batterStumpsX - length, line, releaseY(this.style.arm)).aim;
    this.traj = bowl(d, this.aim);
    this.handsZ = handsHeightFor(this.traj.samples);
    const deadline = this.traj.events.atStumps?.t ?? this.traj.samples[this.traj.samples.length - 1]!.t;
    this.clock = new DeliveryClock(now, this.style.runup, { speed: this.settings.halfSpeed ? 0.5 : 1, lineAssist: this.settings.lineAssist }, deadline);
    this.swing = null; this.res = null; this.committed = false; this.phase = 'runup';
    this.call = callDelivery(this.traj, false, false);
    this.hud.lastBall = ''; this.hud.detail = ''; this.refreshHud();
  }

  private get assist() { return this.clock?.settings.lineAssist ?? this.settings.lineAssist; }
  private trueLine(): number { return this.traj!.samples.find(s => s.p[0] >= BAT.handsX)?.p[1] ?? 0; }

  /** Shot input with its event timestamp; accepted against the delivery timeline (CTL-012). */
  shot(shot: ShotId, eventTime: number) {
    if (!this.traj || !this.clock || this.swing || this.committed) return;
    const ts = this.clock.acceptSwing(eventTime);
    if (ts === null) return;
    if (this.assist) this.yLine = this.trueLine();
    this.swing = { shot, ts, aimDeg: this.aimDeg, yLine: this.yLine };
    this.res = resolveBall(this.traj, { ...this.swing, handsZ: this.handsZ });
    this.call = callDelivery(this.traj, false, !!this.res.contact);
  }
  pointerRay(ray: THREE.Ray) {
    if (this.swing || this.assist) return;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -BAT.handsX);
    const hit = ray.intersectPlane(plane, this.tmp);
    if (hit) this.yLine = Math.max(-0.8, Math.min(0.8, -hit.x));
  }
  nudgeAim(dir: -1 | 1) { if (!this.swing) this.aimDeg = Math.max(-75, Math.min(75, this.aimDeg + 15 * dir)); }

  update(now: number) { if (this.traj && (this.phase === 'runup' || this.phase === 'live')) this.tick(now, this.swing?.shot ?? null); }

  protected finishBall() {
    if (!this.res) this.res = resolveBall(this.traj!, null);
    const res = this.res;
    const trace = { mode: 'bat', delivery: this.deliveryId, bowler: this.bowlerId, aim: this.aim, pitch: 'baseline',
      swing: this.swing ? { ...this.swing, handsZ: this.handsZ } : null, contactT: res.contact?.t ?? null, stumpsT: this.traj!.events.atStumps?.t ?? null };
    const { note } = this.commit(trace);
    const sw = this.swing, d = DELIVERIES[this.deliveryId]!;
    const b = this.traj!.events.bounce, L = b ? G.batterStumpsX - b.p[0] : -1;
    const detail: string[] = [`${d.label}, ${lengthName(L, d.spinRev > 0)}${L >= 0 ? ` (${L.toFixed(1)} m)` : ''}`];
    if (this.call.reasons.length) detail.unshift(this.call.reasons.join('; '));
    if (note) detail.push(note);
    if (sw) {
      const ideal = idealSwingStart(this.traj!.samples, { shot: sw.shot, aimDeg: sw.aimDeg, yLine: sw.yLine, handsZ: this.handsZ }, terminalTime(this.traj!));
      if (ideal !== null) { const e = Math.round((sw.ts - ideal) * 1000); detail.push(e === 0 ? 'timing perfect' : `${Math.abs(e)} ms ${e < 0 ? 'early' : 'late'}`); }
      else detail.push('no timing could reach that ball from your line');
      const off = Math.round((sw.yLine - this.trueLine()) * 100);
      detail.push(off === 0 ? 'bat on the line' : `bat ${Math.abs(off)} cm ${off > 0 ? 'outside' : 'inside'} the line`);
      if (res.impact) detail.push(`${Math.round(Math.hypot(...res.impact.v) * 3.6)} km/h off the bat`);
    }
    this.hud.lastBall = this.call.wide ? 'Wide' : (this.call.noBall ? 'No ball · ' : '') + res.label; this.hud.detail = detail.join(' · ');
    this.endBallState();
  }

  protected override refreshHud() {
    super.refreshHud();
    this.hud.deliveries = []; this.hud.meter = null;
    this.hud.prompt = this.phase === 'innings-over' ? 'Press Space to play again'
      : this.phase === 'runup' || this.phase === 'live' ? '' : this.phase === 'ready' ? 'Press Space to face the first ball' : 'Press Space for the next ball';
  }

  render(now: number) {
    this.renderCommon(now);
    const t = this.clock ? this.simTime(now) : -9;
    const th = this.swing ? swingAngle(this.swing.shot, this.swing.ts, t)
      : (t < -0.4 ? -20 : -20 + (SHOTS.drive.th0 + 20) * Math.min(1, (t + 0.4) / 0.4));
    const yLine = this.assist && this.traj && !this.swing ? this.trueLine() : (this.swing?.yLine ?? this.yLine);
    const aim = this.swing?.aimDeg ?? this.aimDeg;
    this.bat.update(th, aim, yLine, this.handsZ);
    const stride = this.swing ? Math.min(1, Math.max(0, (t - this.swing.ts + 0.12) / 0.16)) : 0;
    const follow = this.swing ? Math.min(1, Math.max(0, (t - this.swing.ts - SHOTS[this.swing.shot].T) / 0.3)) : 0;
    this.batter.update(yLine, th, aim, this.handsZ, stride, follow);
  }

  debugIdeal(shot: ShotId): number | null {
    if (!this.traj) return null;
    const yLine = this.assist ? this.trueLine() : this.yLine;
    return idealSwingStart(this.traj.samples, { shot, aimDeg: this.aimDeg, yLine, handsZ: this.handsZ }, terminalTime(this.traj));
  }
}

/** You bowl; the computer bats with perception, judgement and execution limits (sim/batterAI.ts). */
export class BowlingMode extends BaseMode {
  target = { length: 5.0, line: 0.05 };
  private selected = 0; private exec: Execution | null = null; private decision: AIDecision | null = null;
  private memory: BatterMemory = { recent: [] }; private aiRng: Rng;
  private targetRing: THREE.Mesh; private bands: THREE.Group; private bandSpin: boolean | null = null;
  private pressedAt: number | null = null;

  constructor(stage: Stage, settings: Settings, seed = 2027) {
    super(stage, settings, seed, KITS.kites, KITS.rams);
    this.aiRng = mulberry32(seed ^ 0x5eed);
    this.match = this.newMatchFor('kites');
    this.targetRing = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.25, 32), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.95 }));
    this.targetRing.rotation.x = -Math.PI / 2; stage.scene.add(this.targetRing);
    this.bands = new THREE.Group(); stage.scene.add(this.bands);
    this.phase = 'aim'; this.pickBowlerIfNeeded(); this.deliveryId = this.repertoire[0]!; this.refreshHud();
  }

  restart() {
    this.match = this.newMatchFor('kites'); this.memory = { recent: [] }; this.traj = null; this.clock = null; this.resetBallVisuals();
    this.phase = 'aim'; this.hud.summary = null; this.hud.lastBall = ''; this.hud.detail = ''; this.pickBowlerIfNeeded(); this.refreshHud();
  }

  get repertoire(): string[] { return ATTACK[this.bowlerId]?.repertoire ?? ['pace']; }
  selectDelivery(i: number) {
    if ((this.phase === 'aim' || this.phase === 'dead') && i < this.repertoire.length) { this.selected = i; this.deliveryId = this.repertoire[i]!; this.refreshHud(); }
  }
  protected override onBowlerChanged() { this.selected = 0; this.deliveryId = this.repertoire[0]!; }
  private get stride() { const f = familyFor(this.deliveryId); return f === 'finger' || f === 'wrist' ? 0.18 : 0.26; }

  /** Pitch-map aiming: the mouse ray on the ground sets the target (length from the striker's stumps, line). */
  pointerRay(ray: THREE.Ray) {
    if (this.phase !== 'aim' && this.phase !== 'dead') return;
    const hit = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), this.tmp);
    if (!hit) return;
    const x = hit.z, y = -hit.x;   // three -> sim (coords.ts)
    this.target = { length: Math.max(-0.8, Math.min(12, G.batterStumpsX - x)), line: Math.max(-0.9, Math.min(0.9, y)) };
  }
  nudgeAim(dir: -1 | 1) { this.target.line = Math.max(-0.9, Math.min(0.9, this.target.line - 0.05 * dir)); }

  /** Space: start the run-up; Space/click again as the front foot lands; Space after the ball: next. */
  primary(now: number) {
    if (this.phase === 'innings-over') { this.restart(); return; }
    if (this.phase === 'dead') { this.phase = 'aim'; this.resetBallVisuals(); this.pickBowlerIfNeeded(); this.selected = Math.min(this.selected, this.repertoire.length - 1); this.deliveryId = this.repertoire[this.selected]!; this.refreshHud(); return; }
    if (this.phase === 'aim') {
      this.pickBowlerIfNeeded();
      this.deliveryId = this.repertoire[this.selected]!;
      this.clock = new DeliveryClock(now, this.style.runup, { speed: this.settings.halfSpeed ? 0.5 : 1, lineAssist: false }, Infinity);
      this.traj = null; this.res = null; this.decision = null; this.exec = null; this.committed = false; this.pressedAt = null;
      this.resetBallVisuals(); this.call = { noBall: false, wide: false, reasons: [] };
      this.phase = 'runup'; this.hud.lastBall = ''; this.hud.detail = ''; this.refreshHud();
      return;
    }
    if (this.phase === 'runup' && this.pressedAt === null) this.release(now);
  }
  shot(_s: ShotId, eventTime: number) { if (this.phase === 'runup' && this.pressedAt === null) this.release(eventTime); }

  /** Front-foot timing -> execution (sim/bowling.ts) -> flight -> computer batter -> resolution -> umpire. */
  private release(eventWall: number) {
    if (!this.clock) return;
    const t = this.clock.simTime(eventWall);
    if (t < -this.stride - 0.35) return;                 // still running in: too early to count
    this.pressedAt = t;
    const err = t - (-this.stride);
    const d = DELIVERIES[this.deliveryId]!;
    this.exec = executeDelivery({ deliveryId: this.deliveryId, length: this.target.length, line: this.target.line }, err, { accuracy: 0.75 }, this.rng);
    const tx = G.batterStumpsX - Math.max(-1.5, Math.min(14, this.exec.target.length)), ty = Math.max(-1.2, Math.min(1.2, this.exec.target.line));
    this.aim = solveAim(d, tx, ty, releaseY(this.style.arm)).aim;     // released from the bowler's side of the stumps
    this.traj = bowl(d, this.aim);
    const inn = this.inn, total = this.settings.overs * 6;
    const profile: BatterProfile = inn.striker < 5 ? PROFILES.pro : inn.striker < 8 ? PROFILES.club : PROFILES.tailender;
    this.decision = playBall(this.traj, this.deliveryId, profile, this.memory,
      { runsNeeded: null, ballsLeft: total - inn.legalBalls, wicketsDown: inn.wickets, oversTotal: this.settings.overs, ballsBowled: inn.legalBalls }, this.aiRng);
    const dc = this.decision;
    this.res = resolveBall(this.traj, dc.shot ? { shot: dc.shot, ts: dc.ts, aimDeg: dc.aimDeg, yLine: dc.yLine, handsZ: dc.handsZ } : null);
    this.call = callDelivery(this.traj, this.exec.overstepped, !!this.res.contact);
    this.refreshHud();
  }

  update(now: number) {
    if (this.phase === 'runup' && this.clock && this.pressedAt === null && this.simTime(now) > -this.stride + 0.12) {
      // no press: the stride over-reaches (counts as pressed at the late limit; front foot over the line)
      this.release(this.clock.releaseWallTime - (this.stride - 0.121) * 1000 / this.clock.settings.speed);
    }
    if (this.traj && (this.phase === 'runup' || this.phase === 'live')) this.tick(now, this.decision?.shot ?? null);
  }

  protected finishBall() {
    const res = this.res!, dc = this.decision!, ex = this.exec!, d = DELIVERIES[this.deliveryId]!;
    const trace = { mode: 'bowl', delivery: this.deliveryId, bowler: this.bowlerId, aim: this.aim, pitch: 'baseline', execution: { ...ex },
      ai: { shot: dc.shot, ts: dc.ts, aimDeg: dc.aimDeg, yLine: dc.yLine, handsZ: dc.handsZ, read: dc.read, reason: dc.reason },
      contactT: res.contact?.t ?? null, stumpsT: this.traj!.events.atStumps?.t ?? null };
    const { note } = this.commit(trace);
    this.memory = remember(this.memory, this.deliveryId);
    const b = this.traj!.events.bounce, L = b ? G.batterStumpsX - b.p[0] : -1;
    const lineAt = this.traj!.samples.find(s => s.p[0] >= G.batterStumpsX)?.p[1] ?? 0;
    const lineTxt = Math.abs(lineAt) <= G.stumpHalfWidth ? 'on the stumps' : `${Math.round((Math.abs(lineAt) - G.stumpHalfWidth) * 100)} cm ${lineAt > 0 ? 'outside off' : 'down leg'}`;
    const detail = [`${d.label} · ${Math.round(d.speed * 3.6)} km/h · ${lengthName(L, d.spinRev > 0)}${L >= 0 ? ` (${L.toFixed(1)} m)` : ''} · ${lineTxt} · ${ex.quality}`];
    if (this.call.reasons.length) detail.unshift(this.call.reasons.join('; '));
    if (note) detail.push(note);
    detail.push(`Batter: ${dc.reason}`);
    this.hud.lastBall = this.call.wide ? 'Wide' : (this.call.noBall ? 'No ball · ' : '') + res.label;
    this.hud.detail = detail.join(' · ');
    this.endBallState();
  }

  protected override refreshHud() {
    super.refreshHud();
    this.hud.deliveries = this.repertoire.map((id, i) => ({ key: String(i + 1), label: DELIVERIES[id]!.label, selected: i === this.selected }));
    const change = this.inn.currentBowler === null ? ' · B change bowler' : '';
    this.hud.prompt = this.phase === 'innings-over' ? 'Press Space to play again'
      : this.phase === 'aim' ? `Aim with the mouse · 1–${this.repertoire.length} delivery${change} · Space to run in`
      : this.phase === 'runup' ? (this.pressedAt === null ? 'Space or click as the front foot lands' : '') : this.phase === 'dead' ? 'Press Space for the next ball' : '';
  }

  render(now: number) {
    this.renderCommon(now);
    const t = this.clock ? this.simTime(now) : -9;
    this.hud.meter = this.phase === 'runup' && this.pressedAt === null ? Math.max(0, Math.min(1.4, (t + this.stride + 0.35) / 0.35)) : null;
    const dc = this.decision;
    const shuffle = dc ? Math.min(1, Math.max(0, (t - 0.05) / Math.max(0.1, (dc.ts || 0.5) - 0.05))) : 0;
    const yLine = (this.phase === 'live' || this.phase === 'dead') && dc ? dc.yLine * shuffle : 0;
    const handsZ = dc?.handsZ ?? BAT.handsZ;
    let th = t < -0.4 ? -20 : -20 + (SHOTS.drive.th0 + 20) * Math.min(1, (t + 0.4) / 0.4);
    if (dc?.shot) th = swingAngle(dc.shot, dc.ts, t);
    else if (dc && t > 0.2) th = -150;                    // leave: bat lifted out of the way
    const aim = dc?.aimDeg ?? 0;
    this.bat.update(th, aim, yLine, handsZ);
    const stride = dc?.shot ? Math.min(1, Math.max(0, (t - dc.ts + 0.12) / 0.16)) : 0;
    const follow = dc?.shot ? Math.min(1, Math.max(0, (t - dc.ts - SHOTS[dc.shot].T) / 0.3)) : 0;
    this.batter.update(yLine, th, aim, handsZ, stride, follow);
    const spin = DELIVERIES[this.deliveryId]!.spinRev > 0;
    toThree([G.batterStumpsX - this.target.length, this.target.line, 0.006], this.targetRing.position);
    this.targetRing.visible = this.phase === 'aim' || this.phase === 'runup';
    this.drawBands(spin);
  }

  private drawBands(spin: boolean) {
    this.bands.visible = this.phase === 'aim' || this.phase === 'runup';
    if (this.bandSpin === spin) return;
    this.bandSpin = spin; this.bands.clear();
    const edges = spin ? [0, 1.0, 2.5, 5.5, 9] : [0, 1.0, 3.5, 7.5, 12];
    const cols = ['#e63946', '#f4a261', '#2a9d8f', '#457b9d'];
    for (let i = 0; i < 4; i++) {
      const L0 = edges[i]!, L1 = edges[i + 1]!;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * G.pitchHalfWidth * 0.9, L1 - L0), new THREE.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: 0.3, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; toThree([G.batterStumpsX - (L0 + L1) / 2, 0, 0.004], m.position); this.bands.add(m);
    }
  }

  /** Test support: wall time of the ideal front-foot press for the current run-up. */
  get idealPressAt() { return this.clock ? this.clock.releaseWallTime - this.stride * 1000 / this.clock.settings.speed : 0; }
}

export type GameMode = BattingMode | BowlingMode;
