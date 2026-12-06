/**
 * Match session (M4): one shared match, played as two innings with the roles reversed. The human's team bats when its
 * innings comes round (BattingMode) and bowls and sets the field otherwise (BowlingMode). Rules, scoring, the target
 * and the result all come from the simulation's match engine; this only decides which mode drives the current innings.
 */
import { configFor, newMatch, scorecard, teamByKey, type MatchSetup, type MatchState, type Scorecard } from '../sim';
import { BattingMode, BowlingMode, type GameMode, type Settings } from './game';
import type { Stage } from './stage';

export class MatchSession {
  readonly match: MatchState;
  readonly humanTeam: 0 | 1;
  mode: GameMode;

  constructor(private stage: Stage, private settings: Settings, readonly setup: MatchSetup, readonly seed: number) {
    const { config, humanTeam } = configFor(setup);
    this.match = newMatch(config); this.humanTeam = humanTeam;
    this.mode = this.modeFor();
  }

  private modeFor(): GameMode {
    const inn = this.match.innings[this.match.current]!;
    const human = teamByKey(this.setup.human).kit, opp = teamByKey(this.setup.opponent).kit;
    const seed = this.seed * 31 + this.match.current * 1009;
    return inn.battingTeam === this.humanTeam
      ? new BattingMode(this.stage, this.settings, { match: this.match, seed, bowlingKit: opp, battingKit: human })
      : new BowlingMode(this.stage, this.settings, { match: this.match, seed, bowlingKit: human, battingKit: opp });
  }

  get humanBatting() { return this.mode instanceof BattingMode; }
  /** The current mode's innings has ended (its last ball has been played and shown). */
  get inningsOver() { return this.mode.phase === 'innings-over'; }
  get matchOver() { return this.match.result !== null; }
  get card(): Scorecard { return scorecard(this.match); }

  /** Hand over to the second innings: the other side's mode, with its own actors. */
  startSecondInnings() {
    if (this.match.current !== 1 || this.mode.innIdx === 1 || this.matchOver) return;
    this.mode.dispose(); this.mode = this.modeFor();
  }
  dispose() { this.mode.dispose(); }
}
