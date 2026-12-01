/**
 * M1 playable: a batting innings against a computer bowler, in 3D, on the engine-agnostic core.
 * The controller only orchestrates: physics, contact and adjudication come from ../sim; the renderer draws state.
 * Timing: each delivery has a simulation timeline (t = 0 at release). Input event timestamps are mapped onto it, so
 * frame rate never changes when the swing started (REQ-081).
 */
import * as THREE from 'three';
import {
  BAT, DELIVERIES, DeliveryClock, GEOMETRY as G, SHOTS, applyBall, eligibleBowlers, handsHeightFor, idealSwingStart, newMatch,
  oversString, positionAt, resolveBall, solveAim, bowl, swingAngle, terminalTime, toBallOutcome,
  type MatchState, type ReleaseAim, type Resolution, type ShotId, type Trajectory, type Vec3,
} from '../sim';
import { toThree } from './coords';
import { BatView, FIELD_M1, makeFigure, place, type Figure } from './actors';
import { play } from './audio';
import type { Stage } from './stage';

export type CameraId = 'batting' | 'broadcast';
export interface Settings { overs: number; lineAssist: boolean; halfSpeed: boolean; camera: CameraId }

/** Seeded PRNG for the computer bowler's choices (reproducible sessions; not used for outcomes). */
function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

type Phase = 'ready' | 'runup' | 'live' | 'dead' | 'innings-over';
const RUNUP = 1.3;           // s of run-up before release (presentation)
const AFTER = 2.4;           // s to watch the ball after contact

export interface HudModel { score: string; overs: string; lastBall: string; detail: string; prompt: string; phase: Phase; summary: string | null }

export class NetsGame {
  match: MatchState; phase: Phase = 'ready';
  private rand: () => number;
  private traj: Trajectory | null = null; private deliveryId = 'pace'; private clock: DeliveryClock | null = null;
  private swing: { shot: ShotId; ts: number; aimDeg: number; yLine: number } | null = null;
  private res: Resolution | null = null; private deadAt = 0; private handsZ: number = BAT.handsZ;
  aimDeg = 0; yLine = 0.05;
  private bowlerId = 10; private bowlerFig: Figure; private batterFig: Figure; private nonStriker: Figure; private keeper: Figure;
  private ball: THREE.Mesh; private bat: BatView; private tmp = new THREE.Vector3();
  private aimArrow: THREE.ArrowHelper;
  hud: HudModel = { score: '0/0', overs: '0.0', lastBall: '', detail: '', prompt: 'Press Space to face the first ball', phase: 'ready', summary: null };

  constructor(private stage: Stage, public settings: Settings, seed = 2026) {
    this.rand = mulberry32(seed);
    this.match = this.freshMatch();
    const scene = stage.scene;
    this.bowlerFig = makeFigure('#1f6f8b'); this.batterFig = makeFigure('#f1f1f1', '#f1f1f1');
    this.nonStriker = makeFigure('#f1f1f1', '#f1f1f1'); this.keeper = makeFigure('#1f6f8b');
    for (const f of [this.bowlerFig, this.batterFig, this.nonStriker, this.keeper]) scene.add(f.root);
    place(this.batterFig, [G.batterCreaseX + 0.25, -0.45, 0], [0, 1, 0]);
    place(this.nonStriker, [0.6, -1.6, 0], [1, 0, 0]);
    place(this.keeper, [G.batterStumpsX + 12, 0.4, 0], [-1, 0, 0]);
    for (const [x, y] of FIELD_M1) { const f = makeFigure('#1f6f8b'); place(f, [x, y, 0], [G.batterStumpsX - x, -y, 0]); scene.add(f.root); }
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), new THREE.MeshLambertMaterial({ color: '#b3141b' }));
    this.ball.castShadow = true; this.ball.visible = false; scene.add(this.ball);
    this.bat = new BatView(scene);
    this.aimArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), toThree([G.batterCreaseX - 0.4, 0, 0.03]), 2.4, 0xffd166, 0.35, 0.22);
    scene.add(this.aimArrow);
    this.refreshHud();
  }

  private freshMatch(): MatchState {
    const names = (p: string) => Array.from({ length: 11 }, (_, i) => ({ id: `${p.toLowerCase()}-${i + 1}`, name: `${p} ${i + 1}` }));
    return newMatch({ oversPerInnings: this.settings.overs, playersPerSide: 11, ballsPerOver: 6,
      maxOversPerBowler: Math.max(1, Math.ceil(this.settings.overs / 5)), freeHit: true,
      teams: [{ name: 'Harbour Kites', players: names('Kites') }, { name: 'Highveld Rams', players: names('Rams') }] });
  }

  restart() { this.match = this.freshMatch(); this.phase = 'ready'; this.hud.summary = null; this.hud.lastBall = ''; this.hud.detail = ''; this.refreshHud(); }

  /** Computer bowler: picks a delivery and a target (seeded). Execution is the solver's exact aim for now. */
  nextBall(now: number) {
    if (this.phase === 'innings-over') { this.restart(); return; }
    if (this.phase !== 'ready' && this.phase !== 'dead') return;
    const inn = this.match.innings[0]!;
    if (inn.currentBowler === null) { const el = eligibleBowlers(this.match); this.bowlerId = el.includes(10) ? 10 : el.includes(9) ? 9 : el[0]!; }
    const ids = Object.keys(DELIVERIES);
    this.deliveryId = ids[Math.floor(this.rand() * ids.length)]!;
    const d = DELIVERIES[this.deliveryId]!;
    const spin = d.spinRev > 0;
    const length = spin ? 2.5 + this.rand() * 4.5 : 2.5 + this.rand() * 7;        // metres from the stumps
    const line = -0.2 + this.rand() * 0.6;                                         // around off and middle
    this.aim = solveAim(d, G.batterStumpsX - length, line).aim;
    this.traj = bowl(d, this.aim!);
    this.handsZ = handsHeightFor(this.traj.samples);
    // Settings are locked for this delivery (CTL-011). Swings may start until the ball reaches the stumps plane.
    const deadline = this.traj.events.atStumps?.t ?? this.traj.samples[this.traj.samples.length - 1]!.t;
    this.clock = new DeliveryClock(now, RUNUP, { speed: this.settings.halfSpeed ? 0.5 : 1, lineAssist: this.settings.lineAssist }, deadline);
    this.swing = null; this.res = null; this.committed = false; this.phase = 'runup'; this.ball.visible = false;
    this.hud.lastBall = ''; this.hud.detail = ''; this.refreshHud();
  }

  simTime(wall: number) { return this.clock ? this.clock.simTime(wall) : -9; }
  private get assist() { return this.clock?.settings.lineAssist ?? this.settings.lineAssist; }
  /** Tab hidden / shown: freeze and resume the delivery timeline. */
  pause(wall: number) { this.clock?.pause(wall); }
  resume(wall: number) { this.clock?.resume(wall); }

  private trueLine(): number { return this.traj!.samples.find(s => s.p[0] >= BAT.handsX)?.p[1] ?? 0; }

  /** Shot input with its event timestamp (performance.now clock). Accepted against the delivery timeline, not the
   *  frame phase (CTL-012): the ball is only committed well after the swing deadline, and input events queued during a
   *  frame stall are dispatched before the next frame's update, so a timely keypress is never lost to a slow frame. */
  shot(shot: ShotId, eventTime: number) {
    if (!this.traj || !this.clock || this.swing || this.committed) return;
    const ts = this.clock.acceptSwing(eventTime);
    if (ts === null) return;
    if (this.assist) this.yLine = this.trueLine();
    this.swing = { shot, ts, aimDeg: this.aimDeg, yLine: this.yLine };
    this.res = resolveBall(this.traj, { ...this.swing, handsZ: this.handsZ });
  }

  setLineFromRay(ray: THREE.Ray) {
    if (this.swing || this.assist) return;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -BAT.handsX);      // sim x = handsX  <=> three z = handsX
    const hit = ray.intersectPlane(plane, this.tmp);
    if (hit) this.yLine = Math.max(-0.8, Math.min(0.8, -hit.x));
  }
  nudgeAim(dir: -1 | 1) { if (!this.swing) this.aimDeg = Math.max(-75, Math.min(75, this.aimDeg + 15 * dir)); }

  update(now: number) {
    if (!this.traj || this.phase === 'ready' || this.phase === 'innings-over') return;
    const t = this.simTime(now);
    if (this.phase === 'runup' && t >= 0) { this.phase = 'live'; this.ball.visible = true; }
    if (this.phase === 'live') {
      const ev = this.traj.events;
      const contactT = this.res?.contact?.t;
      if (ev.bounce && t >= ev.bounce.t && (contactT === undefined || ev.bounce.t < contactT) && !this.flags.pitch) { this.flags.pitch = true; play('pitch'); }
      if (contactT !== undefined && t >= contactT && !this.flags.contact) {
        this.flags.contact = true;
        play(this.swing!.shot === 'defend' ? 'block' : (this.res!.edge > 0.25 ? 'edge' : 'middle'));
      }
      const end = contactT !== undefined ? contactT + AFTER : (ev.atStumps ? ev.atStumps.t + 0.6 : 1.6);
      if ((this.res?.kind === 'bowled' || (!this.res && ev.atStumps?.hits)) && ev.atStumps && t >= ev.atStumps.t && !this.flags.stumps) { this.flags.stumps = true; play('stumps'); }
      if (t >= end) this.finishBall(now);
    }
  }
  private flags = { pitch: false, contact: false, stumps: false };
  private committed = false;
  private aim: ReleaseAim | null = null;

  private finishBall(now: number) {
    const res = this.res ?? resolveBall(this.traj!, null);
    if (res.kind === 'four' || res.kind === 'six') play('boundary');
    // Replay trace (MCH-009): the delivery and the input are enough to re-simulate the ball under the same SIM_VERSION.
    const trace = { delivery: this.deliveryId, aim: this.aim, pitch: 'baseline', swing: this.swing ? { ...this.swing, handsZ: this.handsZ } : null,
      contactT: res.contact?.t ?? null, stumpsT: this.traj!.events.atStumps?.t ?? null };
    applyBall(this.match, toBallOutcome(res, this.bowlerId), trace); this.committed = true;
    const sw = this.swing, d = DELIVERIES[this.deliveryId]!;
    const detail: string[] = [`${d.label}, pitched ${(G.batterStumpsX - this.traj!.events.bounce!.p[0]).toFixed(1)} m from the stumps`];
    if (sw) {
      const ideal = idealSwingStart(this.traj!.samples, { shot: sw.shot, aimDeg: sw.aimDeg, yLine: sw.yLine, handsZ: this.handsZ }, terminalTime(this.traj!));
      if (ideal !== null) { const e = Math.round((sw.ts - ideal) * 1000); detail.push(e === 0 ? 'timing perfect' : `${Math.abs(e)} ms ${e < 0 ? 'early' : 'late'}`); }
      else detail.push('no timing could reach that ball from your line');
      const off = Math.round((sw.yLine - this.trueLine()) * 100);
      detail.push(off === 0 ? 'bat on the line' : `bat ${Math.abs(off)} cm ${off > 0 ? 'outside' : 'inside'} the line`);
      if (res.impact) detail.push(`${Math.round(Math.hypot(...res.impact.v) * 3.6)} km/h off the bat`);
    }
    this.hud.lastBall = res.label; this.hud.detail = detail.join(' · ');
    this.flags = { pitch: false, contact: false, stumps: false };
    this.deadAt = now;
    const inn = this.match.innings[0]!;
    this.phase = inn.complete ? 'innings-over' : 'dead';
    if (inn.complete) {
      // Scorecard keeps actual player ids (CTL-013): batters who came in, in batting order, by name.
      const names = this.match.config.teams[inn.battingTeam].players;
      const bf = inn.batterRuns.map((r, id) => ({ id, r, b: inn.batterBalls[id]!, out: inn.out[id] }))
        .filter(x => x.b > 0 || x.out || x.id === inn.striker || x.id === inn.nonStriker);
      this.hud.summary = `Innings complete: ${inn.runs}/${inn.wickets} in ${oversString(inn.legalBalls)} overs. ` +
        bf.map(x => `${names[x.id]!.name}: ${x.r}${x.out ? ` (${x.out})` : '*'} ${x.b}b`).join(' · ') + '. Press Space to play again.';
    }
    this.refreshHud();
  }

  private refreshHud() {
    const inn = this.match.innings[0]!;
    this.hud.score = `${inn.runs}/${inn.wickets}`; this.hud.overs = `${oversString(inn.legalBalls)} / ${this.settings.overs}`;
    this.hud.phase = this.phase;
    this.hud.prompt = this.phase === 'innings-over' ? 'Press Space to play again'
      : this.phase === 'runup' || this.phase === 'live' ? '' : 'Press Space for the next ball';
  }

  /** Per-frame presentation (interpolated by simulation time). */
  render(now: number) {
    const t = this.traj ? this.simTime(now) : -9;
    // bowler run-up and arm (presentation only)
    const runX = Math.min(-0.3, -0.3 + Math.min(0, t) * 6.5);
    place(this.bowlerFig, [runX, 0.3, 0], [1, 0, 0]);
    this.bowlerFig.armR.rotation.x = -Math.PI * Math.max(0, Math.min(1, (t + 0.3) / 0.35)) * 1.6;
    // bat: drawn from the authoritative frame
    const th = this.swing ? swingAngle(this.swing.shot, this.swing.ts, t)
      : (t < -0.4 ? -20 : -20 + (SHOTS.drive.th0 + 20) * Math.min(1, (t + 0.4) / 0.4));
    const yLine = this.assist && this.traj && !this.swing ? this.trueLine() : (this.swing?.yLine ?? this.yLine);
    this.bat.update(th, this.swing?.aimDeg ?? this.aimDeg, yLine, this.handsZ);
    place(this.batterFig, [G.batterCreaseX + 0.25, yLine - 0.42, 0], [0, 1, 0]);
    // aim arrow
    const a = (this.swing?.aimDeg ?? this.aimDeg) * Math.PI / 180;
    toThree([G.batterCreaseX - 0.4, yLine, 0.03], this.aimArrow.position);
    this.aimArrow.setDirection(toThree([-Math.cos(a), Math.sin(a), 0]).normalize());
    // ball
    if (this.traj && t >= 0 && this.ball.visible) {
      let p: Vec3;
      const c = this.res?.contact, after = this.res?.after;
      if (c && after && t >= c.t) p = positionAt(after.samples, t - c.t);
      else p = positionAt(this.traj.samples, t);
      toThree(p, this.ball.position);
    }
  }

  /** Where the camera should look, for the follow camera after contact. */
  ballPosition(): THREE.Vector3 { return this.ball.position; }
  /** Test support: ideal swing start (sim time) for the current ball on the current line. */
  debugIdeal(shot: ShotId): number | null {
    if (!this.traj) return null;
    const yLine = this.assist ? this.trueLine() : this.yLine;
    return idealSwingStart(this.traj.samples, { shot, aimDeg: this.aimDeg, yLine, handsZ: this.handsZ }, terminalTime(this.traj));
  }
  get releaseAt() { return this.clock?.releaseWallTime ?? 0; }
  hasContact(now: number) { const c = this.res?.contact; return !!c && this.res?.after && this.simTime(now) >= c.t; }
}
