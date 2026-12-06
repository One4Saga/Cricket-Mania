/**
 * BAT-008 / BAT-010 diagnostic environment: outcome distributions of the batting model over its input factors.
 * Development tool only, not part of the game or of `npm test`. Run with `npm run diag`.
 * Writes ../docs/development/diagnostics/outcomes-<SIM_VERSION>.md (summary) and .csv (every row).
 *
 * Layer A (controlled sweep): shot × delivery × length × line × footwork × aim × timing error × line error, with the
 *   batter's swing start set to the model's ideal and then offset. This shows what the physics gives for an execution.
 * Layer B (capability): the computer batter (pro / club / tailender) plays seeded random deliveries; this shows what
 *   real decisions and motor noise produce.
 * Layer C (environment): venue boundary radius and pitch restitution candidates at near-ideal timing.
 */
import { it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { DELIVERIES, bowl, solveAim } from '../src/sim/delivery';
import { GEOMETRY as G, PITCHES, type PitchProfile } from '../src/sim/params';
import { BAT, SHOTS, bladePoint, frameAt, handsHeightFor, idealSwingStart, contactXFor, type Foot, type ShotId, type ShotInput } from '../src/sim/bat';
import { resolveBall, terminalTime, type Resolution, type VenueGeometry } from '../src/sim/adjudicate';
import { PROFILES, playBall, shotInputOf, type Situation } from '../src/sim/batterAI';
import { FIELD_PRESETS, TRAITS, layoutField } from '../src/sim/field';
const FIELD_NAMES = Object.keys(FIELD_PRESETS);
import { mulberry32 } from '../src/sim/rng';
import { SIM_VERSION } from '../src/sim/match';

type Row = Record<string, string | number>;
const deg = (v: readonly number[]) => Math.atan2(v[2]!, Math.hypot(v[0]!, v[1]!)) * 180 / Math.PI;
const spd = (v: readonly number[]) => Math.hypot(v[0]!, v[1]!, v[2]!);

function measure(r: Resolution, input: ShotInput | null): Row {
  const c = r.contact, imp = r.impact;
  if (!c || !imp || !input) return { kind: r.kind, runs: r.runs };
  const f1 = frameAt(input, c.t - 0.002), f2 = frameAt(input, c.t + 0.002);
  const tip = spd([0, 1, 2].map(i => (bladePoint(f2, BAT.toe)[i]! - bladePoint(f1, BAT.toe)[i]!) / 0.004));
  const land = r.after?.firstLand, carry = land ? Math.hypot(land[0] - G.batterStumpsX, land[1]) : '';
  return {
    kind: r.kind, runs: r.runs, s: +c.s.toFixed(3), edge: +imp.edge.toFixed(2), face: +deg(c.f.n0).toFixed(1),
    tipSpeed: +tip.toFixed(1), contactSpeed: +imp.batSpeed.toFixed(1), mEff: +imp.mEff.toFixed(2), e: +imp.e.toFixed(2),
    exitSpeed: +spd(imp.v).toFixed(1), launch: +deg(imp.v).toFixed(1), carry: carry === '' ? '' : +carry.toFixed(1),
  };
}

const delivered = (id: string, length: number, line: number, pitch: PitchProfile = PITCHES.baseline!) => {
  const d = DELIVERIES[id]!; return bowl(d, solveAim(d, G.batterStumpsX - length, line, 0, pitch).aim, pitch);
};

// ---------- aggregation ----------
const KINDS = ['missed', 'bowled', 'played-on', 'runs', 'four', 'six'] as const;
function summarise(rows: Row[], key: (r: Row) => string): string {
  const groups = new Map<string, Row[]>();
  for (const r of rows) { const k = key(r); (groups.get(k) ?? groups.set(k, []).get(k)!).push(r); }
  const head = `| ${'group'} | n | ${KINDS.join(' | ')} | mean runs | exit m/s (median) | launch° (median) | contact bat m/s (median) | tip m/s (median) |`;
  const sep = `|${'---|'.repeat(KINDS.length + 8)}`;
  const med = (xs: number[]) => { if (!xs.length) return '—'; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]!.toFixed(1); };
  const lines = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })).map(([k, g]) => {
    const pct = (kind: string) => (100 * g.filter(r => r.kind === kind).length / g.length).toFixed(1) + '%';
    const hit = g.filter(r => typeof r.exitSpeed === 'number');
    const num = (f: string) => hit.map(r => r[f] as number);
    const runs = g.reduce((a, r) => a + (r.runs as number), 0) / g.length;
    return `| ${k} | ${g.length} | ${KINDS.map(pct).join(' | ')} | ${runs.toFixed(2)} | ${med(num('exitSpeed'))} | ${med(num('launch'))} | ${med(num('contactSpeed'))} | ${med(num('tipSpeed'))} |`;
  });
  return [head, sep, ...lines].join('\n');
}
const toCsv = (rows: Row[]) => {
  const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
  return [cols.join(','), ...rows.map(r => cols.map(c => r[c] ?? '').join(','))].join('\n');
};

it('outcome distributions', () => {
  const t0 = Date.now();
  // ---------- Layer A ----------
  const A: Row[] = [];
  const lengths: Record<string, number[]> = { pace: [1.5, 3, 4.5, 6, 7.5, 9], outswinger: [3, 6], slower: [3, 6], offbreak: [1.5, 3, 4.5, 6], legbreak: [3, 5] };
  const TIMING = [-40, -25, -15, -8, 0, 8, 15, 25, 40];   // ms, + = late
  for (const shot of ['defend', 'drive', 'loft'] as ShotId[]) for (const [id, Ls] of Object.entries(lengths)) for (const L of Ls)
    for (const line of [-0.3, 0, 0.15, 0.4]) for (const foot of ['front', 'back'] as Foot[]) {
      const tr = delivered(id, L, line), tEnd = terminalTime(tr);
      const at = tr.samples.find(s => s.p[0] >= contactXFor(foot));
      if (!at) continue;
      const base = { shot, aimDeg: 0, yLine: at.p[1], handsZ: handsHeightFor(tr.samples, foot), foot, decidedAt: 0.13 };
      for (const aim of [-40, 0, 40]) {
      const ideal = idealSwingStart(tr.samples, { ...base, aimDeg: aim }, tEnd);   // ideal for this direction
      for (const dt of TIMING) for (const le of [0, 0.03, -0.03]) {
        if (le !== 0 && (aim !== 0 || Math.abs(dt) > 15)) continue;   // line error sampled near ideal timing only
        const row: Row = { layer: 'A', shot, delivery: id, length: L, line, foot, aim, timingMs: dt, lineErr: le };
        if (ideal === null) { A.push({ ...row, kind: 'missed', runs: 0 }); continue; }
        const input = { ...base, aimDeg: aim, yLine: base.yLine + le, ts: ideal + dt / 1000 };
        A.push({ ...row, ...measure(resolveBall(tr, input), input) });
      }
      }
    }
  // ---------- Layer B ----------
  const B: Row[] = [];
  const sit: Situation = { runsNeeded: null, ballsLeft: 60, wicketsDown: 0, oversTotal: 10, ballsBowled: 0 };
  const ids = Object.keys(lengths);
  for (const [pname, prof] of Object.entries(PROFILES)) {
    const rng = mulberry32(7 + pname.length);
    for (let i = 0; i < 300; i++) {
      const id = ids[Math.floor(rng() * ids.length)]!, spin = DELIVERIES[id]!.spinRev > 0;
      const L = spin ? 1.5 + rng() * 5 : 1.5 + rng() * 8, line = -0.25 + rng() * 0.6;
      const tr = delivered(id, L, line);
      // a real field and match phase (the game passes both): presets rotate; 60 / 30 / 12 balls left; 0 / 4 / 8 down
      const preset = FIELD_NAMES[i % FIELD_NAMES.length]!, ballsLeft = [60, 30, 12][Math.floor(i / 3) % 3]!, wk = [0, 4, 8][Math.floor(i / 9) % 3]!;
      const field = layoutField(preset, 10, 4, () => TRAITS.regular).map(f => f.home);
      const d = playBall(tr, id, prof, { recent: [] }, { ...sit, ballsLeft, wicketsDown: wk, ballsBowled: 60 - ballsLeft, runsNeeded: i % 2 ? Math.round(ballsLeft * 1.5) : null, field }, rng);
      const si = shotInputOf(d);
      B.push({ layer: 'B', profile: pname, field: preset, ballsLeft, wicketsDown: wk, delivery: id, length: +L.toFixed(2), line: +line.toFixed(2), shot: d.shot ?? 'none', foot: d.foot, ...measure(resolveBall(tr, si), si) });
    }
  }
  // ---------- Layer C ----------
  const C: Row[] = [];
  const venues: VenueGeometry[] = [59.43, 65, 75].map(r => ({ boundaryRadius: r, centre: [G.batterStumpsX, 0] as [number, number] }));
  const pitches: PitchProfile[] = [PITCHES.baseline!, { name: 'candidate e0.55', e: 0.55, mu: 0.32 }, { name: 'candidate e0.62', e: 0.62, mu: 0.32 }];
  for (const v of venues) for (const p of pitches) for (const L of [2, 3.5, 5]) for (const aim of [-30, 0, 30]) for (const dt of [-10, 0, 10]) {
    const tr = delivered('pace', L, 0.05, p), at = tr.samples.find(s => s.p[0] >= contactXFor('front'))!;
    const base = { shot: 'loft' as const, aimDeg: aim, yLine: at.p[1], handsZ: handsHeightFor(tr.samples, 'front'), foot: 'front' as const, decidedAt: 0.13 };
    const ideal = idealSwingStart(tr.samples, base, terminalTime(tr)); if (ideal === null) continue;
    const input = { ...base, ts: ideal + dt / 1000 };
    C.push({ layer: 'C', venue: v.boundaryRadius, pitch: p.name, length: L, aim, timingMs: dt, ...measure(resolveBall(tr, input, v), input) });
  }

  const dir = '../docs/development/diagnostics'; mkdirSync(dir, { recursive: true });
  const name = `${dir}/outcomes-${SIM_VERSION}`;
  writeFileSync(`${name}.csv`, toCsv([...A, ...B, ...C]));
  const tb = (rows: Row[], f: string) => summarise(rows, r => String(r[f]));
  const md = `# Batting outcome distributions — ${SIM_VERSION}

Generated by \`game/diag/outcomes.diag.ts\` (\`npm run diag\`) in ${((Date.now() - t0) / 1000).toFixed(0)} s. Raw rows: \`outcomes-${SIM_VERSION}.csv\`.
These are model outputs (K4/K5, OBSERVED in simulation), not real-world statistics. Fielders are not involved: "runs" means
the ball stayed inside the boundary and is a fielding outcome; aerial balls inside the rope are possible catches.

**Not modelled yet (BAT-008 gaps):** spin imparted by the bat (post-impact spin is zero), bat flex, per-batter strength
or bat mass, and pitch roughness/variable bounce. Venue is a circle centred on the striker's stumps.

Ideal swing start = the model's own best timing for that ball, footwork, line and direction ("missed" at 0 ms
means no swing start meets that ball with that stroke, e.g. back foot to a yorker).

## A. Controlled sweep (ideal swing start, then offset) — ${A.length} balls
### By shot
${tb(A, 'shot')}
### By timing error (ms, + = late), all shots
${tb(A, 'timingMs')}
### Lofted drive by timing error
${tb(A.filter(r => r.shot === 'loft'), 'timingMs')}
### Lofted drive by delivery
${tb(A.filter(r => r.shot === 'loft'), 'delivery')}
### Lofted drive by length (m from stumps)
${tb(A.filter(r => r.shot === 'loft'), 'length')}
### Drive by footwork
${tb(A.filter(r => r.shot === 'drive'), 'foot')}
### Drive by line (m, + = off side)
${tb(A.filter(r => r.shot === 'drive'), 'line')}
### Drive by direction (aim °)
${tb(A.filter(r => r.shot === 'drive'), 'aim')}
### By line error at near-ideal timing
${tb(A.filter(r => r.aim === 0 && Math.abs(r.timingMs as number) <= 15), 'lineErr')}

## B. Computer batter by capability — ${B.length} balls (seeded, mixed deliveries; field presets ${FIELD_NAMES.join('/')}; 60/30/12 balls left; 0/4/8 down; half chasing 9 an over)
${tb(B, 'profile')}
### By balls left (match phase)
${tb(B, 'ballsLeft')}
### By field preset
${tb(B, 'field')}
### By shot chosen
${tb(B, 'shot')}

## C. Venue and pitch — lofted drive, timing within ±10 ms — ${C.length} balls
### By boundary radius (m)
${tb(C, 'venue')}
### By pitch (restitution candidates are UNVALIDATED, review 09 / PT-01)
${tb(C, 'pitch')}
`;
  writeFileSync(`${name}.md`, md);
}, 600000);
