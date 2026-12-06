/**
 * Game modes: BAT against a computer attack and field, or BOWL (and set the field) against a computer batter.
 * Both orchestrate the engine-agnostic core (../sim): physics, contact, the fielding play (play.ts), umpire calls,
 * adjudication and AI all live there. This layer maps input onto the authoritative timeline and draws state.
 * Animation follows the simulation clock (release at t = 0; the play's own fixed-step timeline after the bat).
 */
import * as THREE from 'three';
import { STANCE_HANDS_X, batterMotion, contactXFor, type Foot,
  AI, BAT, DELIVERIES, DeliveryClock, shotInputOf, footworkTimeline, batFrame, FIELD_PRESETS, GEOMETRY as G, PROFILES, PlaySim, RUNNERS, SHOTS, TRAITS, applyBall, bowl,
  callDelivery, DEFAULT_VENUE, eligibleBowlers, executeDelivery, handsHeightFor, idealSwingStart, layoutField, mulberry32,
  outcomeFromPlay, oversString, passTime, playBall, positionAt, remember, resolveBall, solveAim, swingAngle, terminalTime,
  type AIDecision, type BatterMemory, type BatterProfile, type DeliveryCall, type Execution, type Fielder, type FielderTraits,
  type Kit, type MatchState, type PlayEvent, type ReleaseAim, type Resolution, type Rng, type RunnerTraits, type ShotId, type Trajectory, type Vec3,
} from '../sim';
import { fromThree, toThree } from './coords';
import { BatView } from './actors';
import { SkinnedBatter, SkinnedBowler, loadCharacters, type CharAssets } from './skinned';
let assetsP: Promise<CharAssets> | null = null;
const characterAssets = () => (assetsP ??= loadCharacters());
import {
  BatterRig, InstancedRigs, type BowlerStyle, familyFor, handWorld, makeRig, placeRig, poseBowler, poseHands, poseKeeper, poseReady,
  poseRun, poseSignal, poseThrow, poseUmpire, poseWalk, type Rig,
} from './figure';
import { play } from './audio';
import type { Stage } from './stage';

export type CameraId = 'batting' | 'broadcast' | 'bowling' | 'side' | 'close';
export type Mode = 'bat' | 'bowl';
export interface Settings { lineAssist: boolean; halfSpeed: boolean; camera: CameraId; autoRun: boolean; footAssist: boolean;
  /** VIG-001: skinned characters (bowler and striker) or the classic figures */
  characters?: 'skinned' | 'classic' }
/** What a mode needs to play one innings of a shared match. */
export interface ModeCtx { match: MatchState; seed: number; bowlingKit: Kit; battingKit: Kit }

type Phase = 'ready' | 'aim' | 'runup' | 'live' | 'dead' | 'innings-over';
export interface HudModel {
  score: string; overs: string; team: string; lastBall: string; detail: string; prompt: string; phase: Phase; summary: string | null;
  bowler: string; deliveries: { key: string; label: string; selected: boolean }[]; freeHit: boolean; meter: number | null;
  field: string; live: string; chase: string;
}

/** Bowling roster for both sides: player index -> style and repertoire (original, generic roles). */
export const ATTACK: Record<number, { style: BowlerStyle; repertoire: string[]; label: string }> = {
  10: { style: { arm: 'R', family: 'pace', runup: 1.5, speed: 6.5 }, repertoire: ['pace', 'outswinger', 'inswinger', 'slower'], label: 'right-arm fast' },
  9:  { style: { arm: 'L', family: 'pace', runup: 1.4, speed: 6.2 }, repertoire: ['pace', 'inswinger', 'outswinger', 'slower'], label: 'left-arm fast-medium' },
  8:  { style: { arm: 'R', family: 'finger', runup: 0.9, speed: 3.2 }, repertoire: ['offbreak'], label: 'right-arm off-spin' },
  7:  { style: { arm: 'R', family: 'wrist', runup: 0.9, speed: 3.4 }, repertoire: ['legbreak'], label: 'right-arm leg-spin' },
  6:  { style: { arm: 'R', family: 'pace', runup: 1.3, speed: 5.6 }, repertoire: ['pace', 'outswinger', 'slower'], label: 'right-arm medium' },
};
const KEEPER = 4;   // the wicketkeeper's index in both XIs
// Over the wicket (ICC playing conditions, Appendix A 9: the wicket is on the same side as the bowling arm), so a
// right-armer releases on the OFF side of a right-hander (+y), a left-armer on the leg side. Until 2026-12-06 the signs
// were swapped: every bowler was in fact bowling round the wicket.
const releaseY = (arm: 'R' | 'L') => (arm === 'R' ? 0.22 : -0.22);
const lengthName = (L: number, spin: boolean) => L < 0 ? 'full toss' : L < 1.0 ? 'yorker' : L < (spin ? 2.5 : 3.5) ? 'full' : L < (spin ? 5.5 : 7.5) ? 'good length' : 'short';
const PRESETS = Object.keys(FIELD_PRESETS);
/** Fielding traits by player: keeper, bowlers, and a deterministic mix of athletes and regulars (public information). */
const traitsOf = (p: number): FielderTraits => p === KEEPER ? TRAITS.keeper : p >= 6 ? TRAITS.bowlerT : p % 2 === 0 ? TRAITS.athlete : TRAITS.regular;
const profileOf = (p: number): BatterProfile => p < 5 ? PROFILES.pro : p < 8 ? PROFILES.club : PROFILES.tailender;
const runnerOf = (p: number): RunnerTraits => p < 4 ? RUNNERS.quick : p < 8 ? RUNNERS.average : RUNNERS.slow;
const EVENT_TEXT: Partial<Record<PlayEvent['kind'], (e: PlayEvent) => string>> = {
  call: () => 'Yes! Running', another: () => 'Coming back for another', 'send-back': () => 'No! Sent back', catch: e => `Caught by ${e.who}`,
  drop: e => `Dropped by ${e.who}`, collect: e => `Fielded by ${e.who}`, fumble: e => `Fumbled by ${e.who}`, take: e => `Taken by ${e.who}`,
  throw: e => `${e.who} throws ${e.detail}`, 'wicket-broken': e => `Wicket broken${e.detail?.includes('direct') ? ' — direct hit!' : ''}`,
  'run-out': e => `Run out! ${e.who}`, 'not-out': () => 'Made the ground', boundary: e => e.detail?.startsWith('six') ? 'SIX!' : 'FOUR!', won: () => 'Winning run',
};

abstract class BaseMode {
  match!: MatchState; phase: Phase = 'ready';
  protected rng: Rng;
  protected traj: Trajectory | null = null; protected deliveryId = 'pace'; protected clock: DeliveryClock | null = null;
  protected res: Resolution | null = null; protected call: DeliveryCall = { noBall: false, wide: false, reasons: [] };
  protected committed = false; protected aim: ReleaseAim | null = null; protected bowlerId = 10;
  protected flags = { pitch: false, contact: false, stumps: false, signal: 0, events: 0 };
  protected signal: 'noball' | 'wide' | 'out' | 'four' | 'six' | null = null;
  protected bowler: Rig; protected batter: BatterRig; protected nonStriker: Rig; protected keeper: Rig; protected umpire: Rig;
  protected crowd: InstancedRigs;
  protected ball: THREE.Mesh; protected bat: BatView; protected pitchMark: THREE.Mesh;
  protected tmp = new THREE.Vector3();
  protected fieldPreset = 'standard'; protected field: Fielder[] = [];
  protected playSim: PlaySim | null = null; protected calls: { t: number; kind: 'run' | 'stop' }[] = [];
  private runPhase = new Map<string, number>(); private lastPos = new Map<string, Vec3>();
  hud: HudModel = { score: '0/0', overs: '0.0', team: '', lastBall: '', detail: '', prompt: '', phase: 'ready', summary: null, bowler: '', deliveries: [], freeHit: false, meter: null, field: '', live: '', chase: '' };
  aimDeg = 0;
  /** Simulation cost of the last frame (ms): play and judgement only, for the performance overlay. */
  simMs = 0;

  /** All of this mode's scene objects, so the innings can hand over to the next mode cleanly. */
  readonly root = new THREE.Group();
  /** The innings this mode plays (fixed: the match moves on to the next innings when this one completes). */
  readonly innIdx: number;

  constructor(protected stage: Stage, public settings: Settings, ctx: ModeCtx) {
    this.match = ctx.match; this.innIdx = ctx.match.current;
    this.rng = mulberry32(ctx.seed);
    const scene = this.root; stage.scene.add(this.root);
    const bowlingKit = ctx.bowlingKit, battingKit = ctx.battingKit;
    this.bowler = makeRig({ shirt: bowlingKit.shirt, cap: bowlingKit.cap }, 1.9);
    this.batter = new BatterRig(scene, { shirt: battingKit.shirt, cap: battingKit.cap });
    this.nonStriker = makeRig({ shirt: battingKit.shirt, cap: battingKit.cap, pads: true });
    this.keeper = makeRig({ shirt: bowlingKit.shirt, cap: bowlingKit.cap, pads: true });
    this.umpire = makeRig({ shirt: '#e9e6dc', trousers: '#2a2a2a', cap: '#e9e6dc' }, 1.78);
    for (const r of [this.bowler, this.nonStriker, this.keeper, this.umpire]) scene.add(r.root);
    placeRig(this.umpire, [G.bowlerStumpsX - 1.7, 0.55, 0], [1, 0, 0]);   // beside the bowler's line, out of the bowling camera
    this.crowd = new InstancedRigs(scene, Array.from({ length: 9 }, () => ({ shirt: bowlingKit.shirt, cap: bowlingKit.cap })));
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), new THREE.MeshLambertMaterial({ color: '#b3141b' }));
    this.ball.castShadow = true; this.ball.visible = false; scene.add(this.ball);
    this.bat = new BatView(scene);
    this.pitchMark = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.09, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
    this.pitchMark.rotation.x = -Math.PI / 2; this.pitchMark.visible = false; scene.add(this.pitchMark);
    // VIG-001: skinned bowler and batter (loaded once, cloned per mode); the classic figures remain the fallback
    characterAssets().then(a => { this.skBowler = new SkinnedBowler(a, scene); this.skBatter = new SkinnedBatter(a, scene); })
      .catch(e => console.warn('VIG-001 characters unavailable; classic figures', e));
  }
  /** VIG-001: the front-foot call drawn on the skinned bowler (BowlingMode: the player's execution). */
  protected frontFootOver(): boolean { return false; }
  protected skBowler: SkinnedBowler | null = null; protected skBatter: SkinnedBatter | null = null;
  protected get skinned() { return (this.settings.characters ?? 'skinned') === 'skinned'; }
  /** Draw the striker: the authoritative bat, and either the skinned batter (arms solved onto that bat) or the classic figure. */
  protected drawStriker(t: number, th: number, aim: number, yLine: number, hz: number, hx: number, stride: number, follow: number,
                        foot: 'front' | 'back', shot: ShotId | null, ts: number | null, tc: number | null, contactH: Vec3 | null) {
    this.bat.update(th, aim, yLine, hz, hx);
    const sk = this.skBatter;
    if (sk && this.skinned) {
      sk.update(t, shot, ts, tc, stride, batFrame(th, aim, yLine, hz, hx), [STANCE_HANDS_X, yLine, hz], contactH, foot);
      this.bat.group.visible = false;   // the skinned batter draws its modelled bat (on the authoritative bat from 60% of the downswing)
      this.batter.hideAll();
    } else {
      sk?.hide(); this.bat.group.visible = true;
      this.batter.update(yLine, th, aim, hz, stride, follow, foot, hx);
    }
  }

  get inn() { return this.match.innings[this.innIdx]!; }
  get overs() { return this.match.config.oversPerInnings; }
  get paused() { return this.clock?.paused ?? false; }
  /** Remove this mode's actors from the scene and free their GPU resources. */
  dispose() {
    this.stage.scene.remove(this.root);
    this.root.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach(x => x.dispose()); else mat?.dispose();
    });
  }
  get style(): BowlerStyle {
    const a = ATTACK[this.bowlerId] ?? ATTACK[10]!, f = familyFor(this.deliveryId);
    return { ...a.style, family: a.style.family === 'pace' ? f : a.style.family };
  }
  protected get fieldingNames() { return this.match.config.teams[(1 - this.inn.battingTeam) as 0 | 1].players; }
  protected get battingNames() { return this.match.config.teams[this.inn.battingTeam].players; }
  simTime(wall: number) { return this.clock ? this.clock.simTime(wall) : -9; }
  pause(wall: number) { this.clock?.pause(wall); }
  resume(wall: number) { this.clock?.resume(wall); }
  contactT(): number | null { return this.res?.contact?.t ?? null; }
  hasContact(now: number) { const c = this.res?.contact; return !!c && !!this.res?.after && this.simTime(now) >= c.t; }
  ballPosition(): THREE.Vector3 { return this.ball.position; }
  get releaseAt() { return this.clock?.releaseWallTime ?? 0; }

  /** Field: a preset, laid out for this bowler and keeper (any preset; not one fixed field). */
  protected setField(preset: string) {
    this.fieldPreset = preset;
    const pace = (ATTACK[this.bowlerId]?.style.family ?? 'pace') === 'pace';
    this.field = layoutField(preset, this.bowlerId, KEEPER, traitsOf, { pace, batterHand: 'R' });
    this.hud.field = FIELD_PRESETS[preset]!.label;
  }
  /** The computer captain's field: spin field for spinners; attack early, defend late. */
  protected aiField(): string {
    const fam = ATTACK[this.bowlerId]?.style.family ?? 'pace', total = this.overs * 6, b = this.inn.legalBalls;
    if (fam === 'finger' || fam === 'wrist') return 'spin';
    if (b < 6 && this.overs >= 3) return 'attacking';
    if (this.overs >= 5 && total - b <= 12) return 'defensive';
    return 'standard';
  }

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

  /** Runs this delivery needs for victory (target minus score minus this ball's own extras), if chasing. */
  protected runsToWin(): number | null {
    if (this.match.target === null) return null;
    return Math.max(1, this.match.target - this.inn.runs - (this.call.noBall ? 1 : 0) - (this.call.wide ? 1 : 0));
  }
  protected abstract playCalls(): 'ai' | 'human' | 'assist';

  /** Start the fielding play when the ball passes the bat (struck or not), unless the wicket is already down. */
  private startPlay(t: number) {
    const r = this.res ?? (this.res = resolveBall(this.traj!, null));
    if (r.kind === 'bowled' || r.kind === 'played-on') return;
    const contactT = r.after ? r.contact!.t : null;
    if (t < (contactT ?? passTime(this.traj!))) return;
    const inn = this.inn, bn = this.battingNames;
    this.playSim = new PlaySim({ delivery: this.traj!, contactT, after: r.after?.samples ?? null, fielders: this.field,
      names: { fielders: this.field.map((_, i) => this.fielderName(i)), striker: bn[inn.striker]!.name, nonStriker: bn[inn.nonStriker]!.name },
      runners: { striker: runnerOf(inn.striker), nonStriker: runnerOf(inn.nonStriker) }, venue: DEFAULT_VENUE,
      runsToWin: this.runsToWin(), calls: this.playCalls(), seed: (this.match.events.length + 1) * 7919 + this.bowlerId,
      catchDismisses: !this.call.noBall && !this.inn.freeHit });
    this.flags.events = 0;
  }
  protected fielderName(i: number) {
    const f = this.field[i]; if (!f) return '';
    const n = this.fieldingNames[f.player]!.name;
    return `${n}${f.role === 'keeper' || f.role === 'bowler' ? '' : ` (${f.role})`}`;
  }

  /** Common per-ball progression: sounds, signals, the play, and the end of the ball. */
  protected tick(now: number, swingShot: ShotId | null) {
    if (!this.traj) return;
    const t = this.simTime(now);
    if (this.phase === 'runup' && t >= 0) this.phase = 'live';
    if (this.phase !== 'live') return;
    const ev = this.traj.events, contactT = this.res?.after ? this.res.contact?.t : undefined;
    if (ev.bounce && t >= ev.bounce.t && (contactT === undefined || ev.bounce.t < contactT) && !this.flags.pitch) { this.flags.pitch = true; play('pitch'); }
    if (contactT !== undefined && t >= contactT && !this.flags.contact) {
      this.flags.contact = true; play(swingShot === 'defend' ? 'block' : ((this.res?.edge ?? 0) > 0.25 ? 'edge' : 'middle'));
    }
    const bowled = this.res?.kind === 'bowled' || this.res?.kind === 'played-on';
    const stumpT = this.res?.kind === 'played-on' ? (contactT ?? 0) + 0.12 : ev.atStumps?.t;
    if (bowled && stumpT !== undefined && t >= stumpT && !this.flags.stumps) { this.flags.stumps = true; play('stumps'); }
    if (this.call.noBall && t > 0.15 && !this.flags.signal) { this.flags.signal = 1; this.signal = 'noball'; play('call'); }
    if (bowled) { if (t >= (stumpT ?? 0) + 1.2) this.finishBall(); return; }
    const t0 = performance.now();
    if (!this.playSim) this.startPlay(t);
    const ps = this.playSim;
    if (ps) {
      ps.advanceTo(t);
      for (; this.flags.events < ps.events.length; this.flags.events++) {
        const e = ps.events[this.flags.events]!, txt = EVENT_TEXT[e.kind]?.(e);
        if (txt) this.hud.live = txt;
        if (e.kind === 'wicket-broken') play('stumps');
        if (e.kind === 'catch' || e.kind === 'run-out') play('appeal');
        if (e.kind === 'boundary') play('boundary');
        if (e.kind === 'drop') play('edge');
      }
      if (ps.done && t >= ps.result!.deadAt + 1.0) this.finishBall();
    }
    this.simMs = performance.now() - t0;
  }
  protected abstract finishBall(): void;

  /** Apply the adjudicated ball to the match with its replay trace (MCH-009): delivery, input, play events, calls. */
  protected commit(trace: Record<string, unknown>): { note?: string } {
    const res = this.res ?? resolveBall(this.traj!, null);
    const freeHit = this.inn.freeHit;
    const pr = this.playSim?.result ?? null;
    const { outcome, note } = outcomeFromPlay(res, pr, this.bowlerId, this.call, freeHit);
    applyBall(this.match, outcome, { ...trace, call: { noBall: this.call.noBall, wide: this.call.wide }, freeHit, field: this.fieldPreset,
      play: pr ? { events: pr.events, deadAt: pr.deadAt, reason: pr.reason } : null, calls: this.calls });
    this.committed = true;
    this.signal = this.call.wide ? 'wide' : outcome.dismissal ? 'out' : outcome.boundary === 6 ? 'six' : outcome.boundary === 4 ? 'four' : this.call.noBall ? 'noball' : null;
    if (outcome.dismissal && (res.kind === 'bowled' || res.kind === 'played-on')) play('appeal');
    return note ? { note } : {};
  }

  /** One line describing how the play ended, for the feedback strip. */
  protected playSummary(): string | null {
    const pr = this.playSim?.result; if (!pr) return null;
    const parts: string[] = [];
    if (pr.dismissal?.kind === 'caught') parts.push(`caught by ${pr.dismissal.fielder}`);
    else if (pr.dismissal?.kind === 'run out') parts.push(`run out (${pr.dismissal.fielder})${pr.dismissal.crossed ? ' — had crossed' : ''}`);
    else {
      const last = [...pr.events].reverse().find(e => e.kind === 'collect' || e.kind === 'take');
      if (last) parts.push(`${last.kind === 'take' ? 'taken' : 'fielded'} by ${last.who}`);
    }
    const drops = pr.events.filter(e => e.kind === 'drop').length; if (drops) parts.push(`${drops === 1 ? 'a chance' : `${drops} chances`} dropped`);
    return parts.length ? parts.join(' · ') : null;
  }

  protected endBallState() {
    this.flags = { pitch: false, contact: false, stumps: this.flags.stumps, signal: 0, events: 0 };
    this.phase = this.inn.complete ? 'innings-over' : 'dead';   // the match session takes over at the end of the innings
    this.refreshHud();
  }

  protected refreshHud() {
    const inn = this.inn;
    this.hud.team = this.match.config.teams[inn.battingTeam].name;
    this.hud.score = `${inn.runs}/${inn.wickets}`; this.hud.overs = `${oversString(inn.legalBalls)} / ${this.overs}`;
    this.hud.phase = this.phase; this.hud.freeHit = inn.freeHit;
    const a = ATTACK[this.bowlerId];
    this.hud.bowler = `${this.fieldingNames[this.bowlerId]!.name} · ${a?.label ?? ''}`;
    this.hud.field = FIELD_PRESETS[this.fieldPreset]?.label ?? '';
    const tgt = this.match.target;
    if (tgt !== null && this.innIdx === 1) {
      const need = tgt - inn.runs, balls = this.overs * 6 - inn.legalBalls;
      this.hud.chase = need > 0 ? `Need ${need} from ${balls} ball${balls === 1 ? '' : 's'} · target ${tgt}` : `Target ${tgt} reached`;
    } else this.hud.chase = '';
  }

  protected resetBall() {
    this.flags.stumps = false; this.signal = null; this.playSim = null; this.calls = []; this.hud.live = '';
    this.runPhase.clear(); this.lastPos.clear();
  }

  /** Advance a figure's run-cycle phase by the ground it covered (feet in step with speed). */
  private cycle(key: string, p: Vec3): number {
    const last = this.lastPos.get(key) ?? p, d = Math.hypot(p[0] - last[0], p[1] - last[1]);
    this.lastPos.set(key, p);
    const ph = (this.runPhase.get(key) ?? 0) + d / 2.6;
    this.runPhase.set(key, ph); return ph;
  }

  /** Shared presentation: bowler action synced to release, ball, field, runners, stumps, umpire, pitch mark. */
  protected renderCommon(now: number): { striking: boolean } {
    const t = this.clock ? this.simTime(now) : -9;
    const style = this.style, y0 = releaseY(style.arm);
    const ps = this.playSim, snap = ps?.snapshot();
    const live = this.phase === 'runup' || this.phase === 'live' || this.phase === 'dead';
    const bIdx = this.field.findIndex(f => f.role === 'bowler'), kIdx = this.field.findIndex(f => f.role === 'keeper');
    // bowler: the action until the follow-through ends, then the play's bowler
    const skB = this.skBowler && this.skinned && style.family !== 'finger' && style.family !== 'wrist' && live && this.clock && (t < 0.9 || !snap) ? this.skBowler : null;
    if (skB) {
      const rel: Vec3 = this.traj?.samples[0]?.p ?? [0, y0, DELIVERIES[this.deliveryId]?.releaseHeight ?? 2.2];
      skB.update(t, rel, style.arm, style.runup, this.frontFootOver()); this.bowler.root.visible = false;
    } else { this.skBowler?.hide(); this.bowler.root.visible = true; }
    if (skB) { /* skinned bowler drawn */ }
    else if (live && this.clock && (t < 0.9 || !snap)) placeRig(this.bowler, poseBowler(this.bowler, style, Math.max(-style.runup, t), y0), [1, 0, 0]);
    else if (snap && bIdx >= 0) this.poseFielder(this.bowler, 'bowler', snap.fielders[bIdx]!.pos, snap.fielders[bIdx]!.speed, bIdx, snap.ball, t);
    else { placeRig(this.bowler, [-style.runup * style.speed * 0.8 - 1, y0 - 0.4, 0], [1, 0, 0]); poseReady(this.bowler, 0.1); }
    // keeper
    const kp = snap && kIdx >= 0 ? snap.fielders[kIdx]! : null;
    if (kp && snap && (kp.speed > 0.3 || this.ballNear(kp.pos, snap.ball))) this.poseFielder(this.keeper, 'keeper', kp.pos, kp.speed, kIdx, snap.ball, t);
    else { const h = kp?.pos ?? this.field[kIdx]?.home ?? [G.batterStumpsX + 13, 0.4, 0]; placeRig(this.keeper, h, [-1, 0, 0]); this.keeperPhase(h, t, live); }
    // fielders (instanced): walk in with the bowler and set as the ball reaches the striker (BMR-002 §4), then the play
    // until the delivery is computed (at the front-foot call), estimate its arrival from the release speed, so the
    // walk-in does not jump when the real trajectory appears (it then differs by a few hundredths of a second)
    const tSet = this.traj ? (this.res?.contact?.t ?? passTime(this.traj))
      : G.batterCreaseX / (0.9 * (DELIVERIES[this.deliveryId]?.speed ?? 30));   // bowling crease at x = 0
    {
      const others = this.field.map((f, i) => ({ f, i })).filter(x => x.f.role !== 'bowler' && x.f.role !== 'keeper');
      others.forEach(({ f, i }, k) => {
        const rig = this.crowd.rigs[k]; if (!rig) return;
        const s = snap?.fielders[i];
        if (!s && this.walkIn(rig, `f${i}`, f.home, t, tSet)) return;
        this.poseFielder(rig, `f${i}`, s?.pos ?? f.home, s?.speed ?? 0, i, snap?.ball ?? null, t);
      });
    }
    this.crowd.sync();
    // ball: in the hand until release; the play's ball once it has started; otherwise the delivery
    if (this.phase === 'runup' || (this.phase === 'live' && t < 0)) { if (skB) skB.ballWorld(this.ball.position); else handWorld(this.bowler, style.arm, this.ball.position); this.ball.visible = true; }
    else if (snap && (this.phase === 'live' || this.phase === 'dead')) { toThree(snap.ball, this.ball.position); this.ball.visible = true; }
    else if (this.traj && t >= 0 && (this.phase === 'live' || this.phase === 'dead')) {
      const c = this.res?.contact, after = this.res?.after;
      const p: Vec3 = c && after && t >= c.t ? positionAt(after.samples, t - c.t) : positionAt(this.traj.samples, t);
      toThree(p, this.ball.position); this.ball.visible = true;
    } else this.ball.visible = false;
    // the striker's wicket: bowled, or broken in the play at the keeper's end
    const w = this.stage.strikerWicket;
    const brokenInPlay = !!ps?.events.some(e => e.kind === 'wicket-broken' && e.detail?.startsWith('keeper'));
    const broken = (this.flags.stumps || brokenInPlay) && (this.phase === 'live' || this.phase === 'dead');
    w.children.forEach((c, i) => {
      if (i < 3) { c.rotation.x = broken ? (i - 1) * 0.25 : 0; c.rotation.z = broken ? 0.35 : 0; }
      else { c.position.y = G.stumpHeight + 0.012 + (broken ? 0.25 + 0.1 * i : 0); c.rotation.z = broken ? i : 0; }
    });
    // umpire: in line behind the bowler's stumps, about 3.5 m back (SRC-079), a little to the side away from the run-up
    // (a bowler over the wicket runs in on his bowling-arm side)
    placeRig(this.umpire, [G.bowlerStumpsX - UMPIRE_BACK, style.arm === 'R' ? -0.3 : 0.3, 0], [1, 0, 0]);
    if (this.signal && (this.phase === 'dead' || this.phase === 'live')) poseSignal(this.umpire, this.signal, now / 1000);
    else poseUmpire(this.umpire, t);
    const b = this.traj?.events.bounce;
    this.pitchMark.visible = !!b && t >= (b?.t ?? 99) && (this.phase === 'live' || this.phase === 'dead');
    if (b) toThree([b.p[0], b.p[1], 0.004], this.pitchMark.position);
    // runners
    const runners = snap?.runners;
    const sr = runners?.[0], ns = runners?.[1];
    const striking = !sr || (sr.state === 'set' && snap!.completed === 0 && sr.x > G.batterCreaseX - 1.5 && !ps!.events.some(e => e.kind === 'call'));
    const nsP: Vec3 = [ns?.x ?? 0.9, -1.0, 0];
    if (ns && ns.state !== 'set') { placeRig(this.nonStriker, nsP, [ns.dir, 0, 0]); poseRun(this.nonStriker, this.cycle('ns', nsP), ns.v); }
    else { placeRig(this.nonStriker, nsP, [1, 0, 0]); poseReady(this.nonStriker, 0.2); }
    if (!striking && sr) {
      const p: Vec3 = [sr.x, 1.0, 0];
      this.skBatter?.hide();
      this.batter.run(sr.x, 1.0, sr.state === 'set' ? (sr.x > 9 ? -1 : 1) : sr.dir, this.cycle('st', p), sr.state === 'set' ? 0 : sr.v);
      this.bat.group.visible = false;
    } else this.bat.group.visible = true;
    return { striking };
  }

  /**
   * Keeper phases (BMR-002 §5): full crouch through the run-up; out of the stance onto the balls of the feet at the
   * delivery stride; gloves low until the bounce; then body and gloves rise with the ball to gather it about waist
   * height where it reaches him, with a short give. Frozen at the bat's contact (the play takes over from there).
   */
  private keeperPhase(h: Vec3, t: number, live: boolean) {
    const tr = this.traj;
    if (!tr || !live || this.phase === 'dead') { poseKeeper(this.keeper, this.phase === 'dead' ? 0.7 : 0.15); return; }
    const tc = this.res?.contact?.t ?? null, tt = tc !== null ? Math.min(t, tc) : t;
    let rise = tt < -0.45 ? 0 : 0.15 * Math.min(1, (tt + 0.45) / 0.35), handsH: number | null = null, give = 0;
    const tb = tr.events.bounce?.t;
    const at = arrivalAt(tr.samples, h[0]);                     // where and when the ball reaches him
    if (tb !== undefined && at && tt >= tb) {
      const u = Math.min(1, (tt - tb) / Math.max(0.05, at.t - tb)), e = u * u * (3 - 2 * u);
      const z = Math.max(0.15, at.p[2]);
      rise = rise + (Math.min(1, Math.max(0.15, (z - 0.48) / 0.44)) - rise) * e;   // pelvis to the ball's height
      handsH = 0.12 + (z - 0.12) * e;
      if (tt > at.t) give = Math.min(1, (tt - at.t) / 0.12);
    }
    poseKeeper(this.keeper, rise, handsH, give);
  }

  /** Fielders walk in 2-3 steps with the bowler (SRC-078) and arrive at their place as the ball reaches the striker. */
  private walkIn(rig: Rig, key: string, home: Vec3, t: number, tSet: number): boolean {
    const dx = G.batterStumpsX - home[0], dy = -home[1], d = Math.hypot(dx, dy);
    if (d < WALK_IN.closeCatcher) return false;                // slips, gully, short leg: already set
    const dir: Vec3 = [dx / d, dy / d, 0];
    const pre = this.phase === 'ready' || this.phase === 'aim';
    const walking = (this.phase === 'runup' || this.phase === 'live') && t < tSet;
    if (!pre && !walking) return false;
    const t0 = tSet - WALK_IN.dist / WALK_IN.speed;
    const u = pre ? 0 : Math.min(1, Math.max(0, (t - t0) / (tSet - t0)));
    const p: Vec3 = [home[0] - dir[0] * WALK_IN.dist * (1 - u), home[1] - dir[1] * WALK_IN.dist * (1 - u), 0];
    placeRig(rig, p, dir);
    if (pre || u <= 0) poseReady(rig, 0.15);
    else if (u < 0.92) poseWalk(rig, this.cycle(key, p) * 2.6 / 1.5, 0.15 + 0.35 * u);
    else poseReady(rig, 0.6);                                  // the ready ('goalkeeper') position as the ball arrives
    return true;
  }

  private ballNear(p: Vec3, ball: Vec3) { return Math.hypot(ball[0] - p[0], ball[1] - p[1]) < 3; }
  private poseFielder(rig: Rig, key: string, pos: Vec3, speed: number, idx: number, ball: Vec3 | null, t: number) {
    const ev = this.playSim?.events ?? [], name = this.fielderName(idx);
    let thr: PlayEvent | undefined; for (let i = ev.length - 1; i >= 0; i--) if (ev[i]!.kind === 'throw' && ev[i]!.who === name) { thr = ev[i]; break; }
    let face: Vec3 = ball ? [ball[0] - pos[0], ball[1] - pos[1], 0] : [G.batterStumpsX - pos[0], -pos[1], 0];
    if (Math.hypot(face[0], face[1]) < 0.01) face = [1, 0, 0];
    placeRig(rig, pos, face);
    if (thr && t - thr.t < 0.45) poseThrow(rig, (t - thr.t + 0.25) / 0.7);
    else if (speed > 0.6) poseRun(rig, this.cycle(key, pos), speed);
    else if (ball && this.ballNear(pos, ball) && ball[2] > 0.3) poseHands(rig, ball[2]);
    else poseReady(rig, this.phase === 'live' ? 0.6 : 0.3);
  }
}

/** When and how high the delivery reaches x (sim): from the samples, or extrapolated ballistically past the last one
 *  (the flight is only integrated to 3 m behind the stumps; a keeper standing back is ~13 m). Presentation only. */
function arrivalAt(samples: readonly { t: number; p: Vec3 }[], x: number): { t: number; p: Vec3 } | null {
  const hit = samples.find(q => q.p[0] >= x); if (hit) return hit;
  const n = samples.length; if (n < 2) return null;
  const a = samples[n - 2]!, b = samples[n - 1]!, dt = b.t - a.t; if (dt <= 0) return null;
  const vx = (b.p[0] - a.p[0]) / dt, vz = (b.p[2] - a.p[2]) / dt; if (vx <= 0.5) return null;
  const tau = (x - b.p[0]) / vx;
  return { t: b.t + tau, p: [x, b.p[1] + (b.p[1] - a.p[1]) / dt * tau, Math.max(0.05, b.p[2] + vz * tau - 4.905 * tau * tau)] };
}

/** Walk-in (BMR-002 §4; SRC-078: 2-3 steps): distance (m), walking speed (m/s), and the distance from the striker
 *  inside which a fielder is a close catcher and does not walk in. PROPOSAL values. */
const WALK_IN = { dist: 2.4, speed: 1.5, closeCatcher: 15 };
/** Bowler's-end umpire distance behind the stumps (m): SRC-079 suggests about 3-4 m. */
const UMPIRE_BACK = 3.5;

/** You bat; the computer bowls and fields. */
/** Loft intent for the lofted drive (deg past vertical at contact; RES-003 §3.1): Q lower, E higher. */
export const LOFT_LEVELS = [{ label: 'low', deg: 18 }, { label: 'medium', deg: 26 }, { label: 'high', deg: 32 }] as const;
export class BattingMode extends BaseMode {
  private swing: { shot: ShotId; ts: number; aimDeg: number; yLine: number; foot: Foot; decidedAt: number; loftDeg?: number } | null = null;
  loftLevel = 1;
  /** Q / E: how high the lofted drive is aimed (decided before the ball; timing then varies it around this). */
  setLoft(delta: -1 | 1) { this.loftLevel = Math.max(0, Math.min(LOFT_LEVELS.length - 1, this.loftLevel + delta)); this.refreshHud(); }
  /** Footwork chosen this ball (W forward, S back); null = not chosen (assist decides, or front foot without assist). */
  private footChoice: Foot | null = null;
  private footAt: number | null = null;
  private handsZ: number = BAT.handsZ; yLine = 0.05;

  constructor(stage: Stage, settings: Settings, ctx: ModeCtx) {
    super(stage, settings, ctx);
    this.pickBowlerIfNeeded(); this.setField(this.aiField());
    this.refreshHud();
  }
  protected playCalls() { return this.settings.autoRun ? 'assist' as const : 'human' as const; }

  /** Space: the computer bowler chooses from its repertoire (seeded) and runs in. */
  primary(now: number) {
    if (this.phase !== 'ready' && this.phase !== 'dead') return;
    this.resetBall();
    this.pickBowlerIfNeeded(); this.setField(this.aiField());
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
    this.swing = null; this.footChoice = null; this.footAt = null; this.res = null; this.committed = false; this.phase = 'runup';
    this.call = callDelivery(this.traj, false, false);
    this.hud.lastBall = ''; this.hud.detail = ''; this.refreshHud();
  }

  private get assist() { return this.clock?.settings.lineAssist ?? this.settings.lineAssist; }
  private trueLine(foot: Foot = this.foot()): number { return this.traj!.samples.find(s => s.p[0] >= contactXFor(foot))?.p[1] ?? 0; }
  /** The footwork used: the player's choice, else the assist's (back to the short ball), else front foot. */
  private foot(): Foot {
    if (this.footChoice) return this.footChoice;
    if (!this.settings.footAssist || !this.traj) return 'front';
    const b = this.traj.events.bounce, L = b ? G.batterStumpsX - b.p[0] : -1;
    return L > (DELIVERIES[this.deliveryId]!.spinRev > 0 ? 4.6 : 6.4) ? 'back' : 'front';
  }
  /** W / S: choose footwork for this ball (before the swing). */
  setFoot(foot: Foot, eventTime: number) {
    if (!this.traj || !this.clock || this.swing || this.committed || this.footChoice) return;   // one footwork decision per ball
    this.footChoice = foot; this.footAt = this.clock.simTime(eventTime);
    this.handsZ = handsHeightFor(this.traj.samples, foot);
  }
  /** BAT-006: when the footwork used was decided — the player's key press; the assist reads the length when the
   *  computer batter would (release + AI.decisionTime); with neither, the swing press itself commits the front foot. */
  private footDecidedAt(ts: number): number {
    if (this.footChoice && this.footAt !== null) return this.footAt;
    if (this.settings.footAssist) return AI.decisionTime;
    return ts;
  }

  /** Shot input with its event timestamp; accepted against the delivery timeline (CTL-012). */
  shot(shot: ShotId, eventTime: number) {
    if (!this.traj || !this.clock || this.swing || this.committed) return;
    const ts = this.clock.acceptSwing(eventTime);
    if (ts === null) return;
    const foot = this.foot();
    this.handsZ = handsHeightFor(this.traj.samples, foot);
    if (this.assist) this.yLine = this.trueLine(foot);
    this.swing = { shot, ts, aimDeg: this.aimDeg, yLine: this.yLine, foot, decidedAt: this.footDecidedAt(ts),
      ...(shot === 'loft' ? { loftDeg: LOFT_LEVELS[this.loftLevel]!.deg } : {}) };
    this.res = resolveBall(this.traj, { ...this.swing, handsZ: this.handsZ });
    this.call = callDelivery(this.traj, false, !!this.res.after);
  }
  /** Running calls: R = run / another, X = stop / send back. Logged with simulation time for replays. */
  runCall(kind: 'run' | 'stop', eventTime: number) {
    if (!this.playSim || this.playSim.done || !this.clock) return;
    this.calls.push({ t: Math.round(this.clock.simTime(eventTime) * 1000) / 1000, kind });
    this.playSim.call(kind);
  }
  pointerRay(ray: THREE.Ray) {
    if (this.swing || this.assist) return;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -contactXFor(this.foot()));
    const hit = ray.intersectPlane(plane, this.tmp);
    if (hit) this.yLine = Math.max(-0.8, Math.min(0.8, fromThree(hit)[1]));
  }
  nudgeAim(dir: -1 | 1) { if (!this.swing) this.aimDeg = Math.max(-75, Math.min(75, this.aimDeg + 15 * dir)); }
  cycleField() {}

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
    const ps = this.playSummary(); if (ps) detail.push(ps);
    if (sw) {
      const ideal = idealSwingStart(this.traj!.samples, { shot: sw.shot, aimDeg: sw.aimDeg, yLine: sw.yLine, handsZ: this.handsZ, foot: sw.foot, decidedAt: sw.decidedAt }, terminalTime(this.traj!));
      detail.push((sw.foot === 'back' ? 'back foot' : 'front foot') + (footworkTimeline({ ...sw, handsZ: this.handsZ }).late ? ' (decided late — the step was delayed)' : ''));
      if (ideal !== null) { const e = Math.round((sw.ts - ideal) * 1000); detail.push(e === 0 ? 'timing perfect' : `${Math.abs(e)} ms ${e < 0 ? 'early' : 'late'}`); }
      if (res.impact) detail.push(`${Math.round(Math.hypot(...res.impact.v) * 3.6)} km/h off the bat`);
    }
    this.hud.lastBall = ballLabel(this.match); this.hud.detail = detail.join(' · ');
    this.endBallState();
  }

  protected override refreshHud() {
    super.refreshHud();
    this.hud.deliveries = []; this.hud.meter = null;
    this.hud.prompt = this.phase === 'innings-over' ? ''
      : this.phase === 'live' && this.playSim && !this.playSim.done ? (this.settings.autoRun ? 'R run · X stop (otherwise your partner calls)' : 'R run / another · X stop')
      : this.phase === 'runup' || this.phase === 'live' ? `Loft: ${LOFT_LEVELS[this.loftLevel]!.label} (Q/E)`
      : (this.phase === 'ready' ? 'Press Space to face the first ball' : 'Press Space for the next ball') + ` · loft: ${LOFT_LEVELS[this.loftLevel]!.label} (Q/E)`;
  }

  render(now: number) {
    if (this.phase === 'live') this.refreshHud();
    const { striking } = this.renderCommon(now);
    if (!striking) return;
    const t = this.clock ? this.simTime(now) : -9;
    const th = this.swing ? swingAngle(this.swing.shot, this.swing.ts, t)
      : (t < -0.4 ? -20 : -20 + (SHOTS.drive.th0 + 20) * Math.min(1, (t + 0.4) / 0.4));
    const yLine = this.assist && this.traj && !this.swing ? this.trueLine() : (this.swing?.yLine ?? this.yLine);
    const aim = this.swing?.aimDeg ?? this.aimDeg;
    const foot = this.swing?.foot ?? this.foot();
    const mo = this.swing ? batterMotion({ ...this.swing, handsZ: this.handsZ }, t) : null;
    const hx = mo ? mo.bat.H[0] : STANCE_HANDS_X;
    const hz = mo ? mo.bat.H[2] : this.handsZ;
    const sw = this.swing, tc = this.res?.contact?.t ?? (sw ? sw.ts + SHOTS[sw.shot].T * 0.5 : null);
    const cH = sw && tc !== null ? batterMotion({ ...sw, handsZ: this.handsZ }, tc).bat.H : null;
    this.drawStriker(t, th, aim, yLine, hz, hx, mo?.stride ?? 0, mo?.follow ?? 0, foot, sw?.shot ?? null, sw?.ts ?? null, tc, cH);
  }

  debugIdeal(shot: ShotId): number | null {
    if (!this.traj) return null;
    const foot = this.foot(), yLine = this.assist ? this.trueLine(foot) : this.yLine;
    return idealSwingStart(this.traj.samples, { shot, aimDeg: this.aimDeg, yLine, handsZ: handsHeightFor(this.traj.samples, foot), foot }, terminalTime(this.traj));
  }
  get play() { return this.playSim; }
}

/** You bowl and set the field; the computer bats (sim/batterAI.ts) and runs (sim/play.ts). */
export class BowlingMode extends BaseMode {
  target = { length: 5.0, line: 0.05 };
  protected override frontFootOver(): boolean { return this.exec?.overstepped ?? false; }
  private selected = 0; private exec: Execution | null = null; private decision: AIDecision | null = null;
  private memory: BatterMemory = { recent: [] }; private aiRng: Rng;
  private targetRing: THREE.Mesh; private bands: THREE.Group; private bandSpin: boolean | null = null;
  private pressedAt: number | null = null; private fieldChosen = false;

  constructor(stage: Stage, settings: Settings, ctx: ModeCtx) {
    super(stage, settings, ctx);
    this.aiRng = mulberry32(ctx.seed ^ 0x5eed);
    this.targetRing = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.25, 32), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.95 }));
    this.targetRing.rotation.x = -Math.PI / 2; this.root.add(this.targetRing);
    this.bands = new THREE.Group(); this.root.add(this.bands);
    this.phase = 'aim'; this.pickBowlerIfNeeded(); this.deliveryId = this.repertoire[0]!; this.setField(this.aiField()); this.refreshHud();
  }
  protected playCalls() { return 'ai' as const; }

  get repertoire(): string[] { return ATTACK[this.bowlerId]?.repertoire ?? ['pace']; }
  selectDelivery(i: number) {
    if ((this.phase === 'aim' || this.phase === 'dead') && i < this.repertoire.length) { this.selected = i; this.deliveryId = this.repertoire[i]!; this.refreshHud(); }
  }
  /** G: cycle field presets (between deliveries). */
  cycleField() {
    if (this.phase !== 'aim' && this.phase !== 'dead') return;
    this.fieldChosen = true; this.setField(PRESETS[(PRESETS.indexOf(this.fieldPreset) + 1) % PRESETS.length]!); this.refreshHud();
  }
  protected override onBowlerChanged() { this.selected = 0; this.deliveryId = this.repertoire[0]!; this.setField(this.fieldChosen ? this.fieldPreset : this.aiField()); }
  private get stride() { const f = familyFor(this.deliveryId); return f === 'finger' || f === 'wrist' ? 0.18 : 0.26; }

  /** Pitch-map aiming: the mouse ray on the ground sets the target (length from the striker's stumps, line). */
  pointerRay(ray: THREE.Ray) {
    if (this.phase !== 'aim' && this.phase !== 'dead') return;
    const hit = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), this.tmp);
    if (!hit) return;
    const [x, y] = fromThree(hit);   // three -> sim (coords.ts)
    this.target = { length: Math.max(-0.8, Math.min(12, G.batterStumpsX - x)), line: Math.max(-0.9, Math.min(0.9, y)) };
  }
  nudgeAim(dir: -1 | 1) { this.target.line = Math.max(-0.9, Math.min(0.9, this.target.line - 0.05 * dir)); }
  runCall() {}

  /** Space: start the run-up; Space/click again as the front foot lands; Space after the ball: next. */
  primary(now: number) {
    if (this.phase === 'innings-over') return;
    if (this.phase === 'dead') {
      this.phase = 'aim'; this.resetBall(); const before = this.bowlerId; this.pickBowlerIfNeeded();
      if (before !== this.bowlerId) this.onBowlerChanged();
      this.selected = Math.min(this.selected, this.repertoire.length - 1); this.deliveryId = this.repertoire[this.selected]!; this.refreshHud(); return;
    }
    if (this.phase === 'aim') {
      this.pickBowlerIfNeeded(); this.setField(this.fieldPreset);
      this.deliveryId = this.repertoire[this.selected]!;
      this.clock = new DeliveryClock(now, this.style.runup, { speed: this.settings.halfSpeed ? 0.5 : 1, lineAssist: false }, Infinity);
      this.traj = null; this.res = null; this.decision = null; this.exec = null; this.committed = false; this.pressedAt = null;
      this.resetBall(); this.call = { noBall: false, wide: false, reasons: [] };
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
    if (t < -this.stride - 0.35) return;
    this.pressedAt = t;
    const err = t - (-this.stride);
    const d = DELIVERIES[this.deliveryId]!;
    this.exec = executeDelivery({ deliveryId: this.deliveryId, length: this.target.length, line: this.target.line }, err, { accuracy: 0.75 }, this.rng);
    const tx = G.batterStumpsX - Math.max(-1.5, Math.min(14, this.exec.target.length)), ty = Math.max(-1.2, Math.min(1.2, this.exec.target.line));
    this.aim = solveAim(d, tx, ty, releaseY(this.style.arm)).aim;
    this.traj = bowl(d, this.aim);
    const inn = this.inn, total = this.overs * 6;
    this.decision = playBall(this.traj, this.deliveryId, profileOf(inn.striker), this.memory,
      { runsNeeded: this.match.target === null ? null : this.match.target - inn.runs, ballsLeft: total - inn.legalBalls, wicketsDown: inn.wickets,
        oversTotal: this.overs, ballsBowled: inn.legalBalls, field: this.field.map(f => f.home) }, this.aiRng);
    const dc = this.decision;
    this.res = resolveBall(this.traj, shotInputOf(dc));
    this.call = callDelivery(this.traj, this.exec.overstepped, !!this.res.after);
    this.refreshHud();
  }

  update(now: number) {
    if (this.phase === 'runup' && this.clock && this.pressedAt === null && this.simTime(now) > -this.stride + 0.12) {
      this.release(this.clock.releaseWallTime - (this.stride - 0.121) * 1000 / this.clock.settings.speed);   // no press: over-strides
    }
    if (this.traj && (this.phase === 'runup' || this.phase === 'live')) this.tick(now, this.decision?.shot ?? null);
  }

  protected finishBall() {
    const res = this.res!, dc = this.decision!, ex = this.exec!, d = DELIVERIES[this.deliveryId]!;
    const trace = { mode: 'bowl', delivery: this.deliveryId, bowler: this.bowlerId, aim: this.aim, pitch: 'baseline', execution: { ...ex },
      ai: { ...shotInputOf(dc), shot: dc.shot, read: dc.read, reason: dc.reason },
      contactT: res.contact?.t ?? null, stumpsT: this.traj!.events.atStumps?.t ?? null };
    const { note } = this.commit(trace);
    this.memory = remember(this.memory, this.deliveryId);
    const b = this.traj!.events.bounce, L = b ? G.batterStumpsX - b.p[0] : -1;
    const lineAt = this.traj!.samples.find(s => s.p[0] >= G.batterStumpsX)?.p[1] ?? 0;
    const lineTxt = Math.abs(lineAt) <= G.stumpHalfWidth ? 'on the stumps' : `${Math.round((Math.abs(lineAt) - G.stumpHalfWidth) * 100)} cm ${lineAt > 0 ? 'outside off' : 'down leg'}`;
    const detail = [`${d.label} · ${Math.round(d.speed * 3.6)} km/h · ${lengthName(L, d.spinRev > 0)}${L >= 0 ? ` (${L.toFixed(1)} m)` : ''} · ${lineTxt} · ${ex.quality}`];
    if (this.call.reasons.length) detail.unshift(this.call.reasons.join('; '));
    if (note) detail.push(note);
    const ps = this.playSummary(); if (ps) detail.push(ps);
    detail.push(`Batter: ${dc.reason}`);
    this.hud.lastBall = ballLabel(this.match);
    this.hud.detail = detail.join(' · ');
    this.endBallState();
  }

  protected override refreshHud() {
    super.refreshHud();
    this.hud.deliveries = this.repertoire.map((id, i) => ({ key: String(i + 1), label: DELIVERIES[id]!.label, selected: i === this.selected }));
    const change = this.inn.currentBowler === null ? ' · B change bowler' : '';
    this.hud.prompt = this.phase === 'innings-over' ? ''
      : this.phase === 'aim' ? `Aim with the mouse · 1–${this.repertoire.length} delivery · G field${change} · Space to run in`
      : this.phase === 'runup' ? (this.pressedAt === null ? 'Space or click as the front foot lands' : '') : this.phase === 'dead' ? 'Press Space for the next ball' : '';
  }

  render(now: number) {
    const { striking } = this.renderCommon(now);
    const t = this.clock ? this.simTime(now) : -9;
    this.hud.meter = this.phase === 'runup' && this.pressedAt === null ? Math.max(0, Math.min(1.4, (t + this.stride + 0.35) / 0.35)) : null;
    const spin = DELIVERIES[this.deliveryId]!.spinRev > 0;
    toThree([G.batterStumpsX - this.target.length, this.target.line, 0.006], this.targetRing.position);
    this.targetRing.visible = this.phase === 'aim' || this.phase === 'runup';
    this.drawBands(spin);
    if (!striking) return;
    const dc = this.decision;
    const shuffle = dc ? Math.min(1, Math.max(0, (t - 0.05) / Math.max(0.1, (dc.ts || 0.5) - 0.05))) : 0;
    let yLine = (this.phase === 'live' || this.phase === 'dead') && dc ? dc.yLine * shuffle : 0;
    let handsZ = dc?.handsZ ?? BAT.handsZ;
    let th = t < -0.4 ? -20 : -20 + (SHOTS.drive.th0 + 20) * Math.min(1, (t + 0.4) / 0.4);
    if (dc?.shot) th = swingAngle(dc.shot, dc.ts, t);
    else if (dc && t > 0.2) th = -150;
    const aim = dc?.aimDeg ?? 0;
    const si = dc ? shotInputOf(dc) : null;
    const mo = si ? batterMotion(si, t) : null;
    // from the swing start the drawn bat is the authoritative bat (line, hands height, late steering, step)
    if (mo && si && t >= si.ts) { yLine = mo.bat.H[1]; handsZ = mo.bat.H[2]; }
    const hx = mo ? mo.bat.H[0] : STANCE_HANDS_X;
    const tc = si ? (this.res?.contact?.t ?? si.ts + SHOTS[si.shot].T * 0.5) : null;
    const cH = si && tc !== null ? batterMotion(si, tc).bat.H : null;
    this.drawStriker(t, th, aim, yLine, handsZ, hx, mo?.stride ?? 0, mo?.follow ?? 0, dc?.foot ?? 'front', si?.shot ?? null, si?.ts ?? null, tc, cH);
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
  get play() { return this.playSim; }
}

/** Headline for the last ball, from the match record (what was actually scored). */
function ballLabel(m: MatchState): string {
  const e = m.events[m.events.length - 1]; if (!e) return '';
  const o = e.outcome;
  if (o.dismissal) return `OUT — ${o.dismissal.kind}${o.dismissal.fielder ? ` (${o.dismissal.fielder})` : ''}`;
  const parts: string[] = [];
  if (o.wide !== undefined) parts.push(o.wide > 1 ? `${o.wide} wides` : 'Wide');
  if (o.noBall) parts.push('No ball');
  if (o.boundary === 6) parts.push('SIX'); else if (o.boundary === 4) parts.push('FOUR');
  else if (o.batRuns) parts.push(`${o.batRuns} run${o.batRuns > 1 ? 's' : ''}`);
  if (o.byes) parts.push(`${o.byes} bye${o.byes > 1 ? 's' : ''}`);
  return parts.join(' + ') || 'No run';
}

export type GameMode = BattingMode | BowlingMode;
