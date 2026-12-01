/**
 * Original fictional teams, line-ups, the toss and match setup (M4). Pure and seeded: no engine, DOM or clock.
 * All team names, kits and player names are invented for Cricket Mania; none represents a real club or cricketer.
 * Player roles are fixed by batting-order slot so every side fields the same balance: slots 1–4 batters,
 * 5 wicketkeeper, 6 all-rounder, 7–11 the five bowlers (see client ATTACK for their styles).
 */
import { mulberry32 } from './rng';
import type { MatchConfig, TeamSheet } from './match';

export interface Kit { shirt: string; cap: string }
export interface TeamDef { key: string; name: string; short: string; kit: Kit; seed: number }

export const TEAMS: readonly TeamDef[] = [
  { key: 'kites', name: 'Harbour Kites', short: 'KIT', kit: { shirt: '#f4f4ef', cap: '#1d4f7a' }, seed: 11 },
  { key: 'rams', name: 'Highveld Rams', short: 'RAM', kit: { shirt: '#f4f4ef', cap: '#7a2a1d' }, seed: 23 },
  { key: 'herons', name: 'Saltmarsh Herons', short: 'HER', kit: { shirt: '#f4f4ef', cap: '#2f6b4f' }, seed: 37 },
  { key: 'foxes', name: 'Copperline Foxes', short: 'FOX', kit: { shirt: '#f4f4ef', cap: '#b8611d' }, seed: 41 },
  { key: 'lanterns', name: 'Northgate Lanterns', short: 'LAN', kit: { shirt: '#f4f4ef', cap: '#5a3f86' }, seed: 53 },
  { key: 'otters', name: 'Riverbend Otters', short: 'OTT', kit: { shirt: '#f4f4ef', cap: '#3c4a57' }, seed: 67 },
];
export const teamByKey = (key: string): TeamDef => TEAMS.find(t => t.key === key) ?? TEAMS[0]!;

export const KEEPER_SLOT = 4;
export type Role = 'batter' | 'wicketkeeper' | 'all-rounder' | 'bowler';
export const roleOf = (slot: number): Role => slot === KEEPER_SLOT ? 'wicketkeeper' : slot < 4 ? 'batter' : slot === 5 ? 'all-rounder' : 'bowler';

const PRE = ['Bram', 'Corr', 'Dal', 'Elv', 'Fenn', 'Gar', 'Hol', 'Ilm', 'Jor', 'Kest', 'Lun', 'Mor', 'Norr', 'Ost', 'Penn', 'Quill',
  'Rook', 'Sel', 'Tarn', 'Ulv', 'Var', 'Wend', 'Yarr', 'Zel'];
const SUF = ['wick', 'mere', 'ton', 'by', 'ford', 'ley', 'hurst', 'gate', 'well', 'combe', 'stow', 'den', 'holt', 'shaw'];
const INITIALS = 'ABCDEFGHJKLMNPRSTVW';

/** A team's XI with invented, deterministic names (unique within the side). */
export function teamSheet(t: TeamDef): TeamSheet {
  const rng = mulberry32(t.seed * 7919 + 13), used = new Set<string>();
  const players = Array.from({ length: 11 }, (_, i) => {
    let sur = '';
    do { sur = PRE[Math.floor(rng() * PRE.length)]! + SUF[Math.floor(rng() * SUF.length)]!; } while (used.has(sur));
    used.add(sur);
    const name = `${INITIALS[Math.floor(rng() * INITIALS.length)]}. ${sur}`;
    return { id: `${t.key}-${i + 1}`, name };
  });
  return { name: t.name, players };
}

export type TossCall = 'heads' | 'tails';
export type TossChoice = 'bat' | 'bowl';
export interface TossResult { coin: TossCall; humanWon: boolean; choice: TossChoice; humanBatsFirst: boolean }

/** The toss (seeded). The winner chooses; the computer captain's choice is a seeded preference (60% bowl first). */
export function toss(seed: number, call: TossCall, humanChoiceIfWon: TossChoice): TossResult {
  const rng = mulberry32(seed ^ 0x7055);
  const coin: TossCall = rng() < 0.5 ? 'heads' : 'tails';
  const humanWon = coin === call;
  const choice: TossChoice = humanWon ? humanChoiceIfWon : (rng() < 0.6 ? 'bowl' : 'bat');
  const humanBatsFirst = humanWon ? choice === 'bat' : choice === 'bowl';
  return { coin, humanWon, choice, humanBatsFirst };
}

export interface MatchSetup { human: string; opponent: string; overs: number; humanBatsFirst: boolean }

/** Match configuration: teams ordered by batting order (teams[0] bats first). */
export function configFor(s: MatchSetup): { config: MatchConfig; humanTeam: 0 | 1 } {
  if (s.human === s.opponent) throw new Error('a team cannot play itself');
  const h = teamSheet(teamByKey(s.human)), o = teamSheet(teamByKey(s.opponent));
  const teams: [TeamSheet, TeamSheet] = s.humanBatsFirst ? [h, o] : [o, h];
  return {
    config: { oversPerInnings: s.overs, playersPerSide: 11, ballsPerOver: 6, freeHit: true,
      maxOversPerBowler: Math.max(1, Math.ceil(s.overs / 5)), teams },
    humanTeam: s.humanBatsFirst ? 0 : 1,
  };
}
