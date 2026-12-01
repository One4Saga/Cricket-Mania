# M4 — Complete match: implementation notes

Status: **first playable** on `dev/m4-complete-match`, stacked on PR #13. Not Founder-accepted.

## Flow
The flow runs: main menu → team and format → toss → line-ups → first innings → innings break with the target → second innings with the roles reversed → result → scorecard → rematch with a new toss, or return to the menu.

- **Teams (`sim/teams.ts`):** six original fictional sides, each with a kit colour and invented player names, generated deterministically. Every side has the same role balance by batting-order slot: four batters, a keeper, an all-rounder and five bowlers. The bowlers' styles are pace, swing, off-spin and leg-spin.
- **Format:** 1, 2, 3, 5, 10 or 20 overs a side. The over limit per bowler is ceil(overs ÷ 5).
- **Toss (`toss()`):** seeded. You call heads or tails, and the coin is decided by the seed alone, not by your call. If you win, you choose to bat or bowl. The computer captain uses a seeded preference: 60% bowl first.
- **One match, two modes (`client/session.ts`):** the match engine already ran two innings and set the target and result (Laws 12, 13 and 16). The session drives the current innings with `BattingMode` when your side bats, and `BowlingMode` when it bowls and sets the field. Each mode owns its actors under one group and disposes of them at the handover.
- **Chase:** the HUD shows "Need N from B balls". The computer batter already reads the required runs and balls left. Human running stops at the winning run (Law 16.6.1, M3).
- **Scorecard (`sim/scorecard.ts`):** derived from the event log, not from separate counters. It includes:
  - batting: how out, R, B, 4s, 6s, SR, did not bat;
  - extras broken down;
  - fall of wickets;
  - bowling: O, M, R, W, wides, no-balls.

  A property test plays random matches through the engine and checks that the batting runs plus extras equal the total. It also checks that wickets equal the number of dismissals and the fall-of-wicket entries, and that a reconstructed match gives the identical card.
- **Settings:** a camera view that follows your role, resolution, shadows, performance readout, sound, line assist, auto-running and half speed. They persist per browser when storage is available.
- **Pause (P or Esc, the on-screen button, or leaving the tab):** freezes the delivery clock. While paused, no input reaches the game, and Space can't resume, because a habitual Space press must not drop you into a live ball. The test measured the simulation time unchanged across a 0.7 s pause in both modes.

## Verified this session (headless Chromium, SwiftShader; not N150)
- **Menu path, bowl first, 1 over:** both innings, the break screen with the target, roles reversed, the result screen, the scorecard and a rematch into a new toss. No console errors.
- **Quick-start path, bat first, 2 overs, playing shots:** see the PR. Ran to the result screen.
- **Unit and property tests:** 7 new (113 in total).

## Known limits
- **Ties:** a tie is reported, but there is no Super Over yet (CMKB-12 App. F).
- **Line-ups:** shown but not editable. The batting order and bowler choice per over (B) are the only selections.
- **Match length:** a 20-over match is selectable, but at the current per-ball pace it takes a long time. There is no simulate-to-end option yet.
- **Characters:** still the placeholder figures. The VQP-001 character is not integrated (Founder direction: not until its quality is established).
