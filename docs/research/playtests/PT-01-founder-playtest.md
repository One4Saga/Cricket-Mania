# PT-01 — First Founder playtest (bowling and batting)

| Field | Value |
|---|---|
| Purpose | Learn whether the first bowling and batting interactions are intuitive, responsive, fair and enjoyable **before** any tuning (review 11) |
| Builds under test (frozen baselines) | EXP-003A `3066f21` (`baseline/exp-003a`) · EXP-003A.1 `48ae1be` (`baseline/exp-003a1`) · EXP-004A `c326e4b` (`baseline/exp-004a`) |
| Play | [EXP-003A Bowling Nets](https://claude.ai/artifact/EhnP7WdYCwthQ4aJUun7TY) · [EXP-004A Batting](https://claude.ai/artifact/7HBEHwtttdsRNDsfpoviNv) · EXP-003A.1 (published after stage 5) |
| Hardware | DTM-1 (laptop). Record the browser and whether the display refresh is 60 Hz or higher |

## Order (do not change either prototype first)

| Stage | Experiment | Activity | About |
|---:|---|---|---|
| 1 | EXP-003A | Face deliveries (6 default, 12 unassisted, 6 assisted) | 24 balls |
| 2 | EXP-003A | Bowl: learn → target lines and lengths → variations → repeat successes | 4 overs |
| 3 | EXP-004A | Bat with **line assist** on | 10 balls |
| 4 | EXP-004A | Bat **without** assist | 10 balls |
| 5 | EXP-004A | Try defence, leaves and lofts | 10 balls |
| 6 | EXP-003A.1 | Compare cameras and bounce settings | ~6 balls per variant |
| 7 | — | Overall: the most important improvements | — |

Stop early if you hit a fundamental usability problem. That is itself the evidence.

**Watch for in particular:** does tracking the line with the mouse, aiming with the keyboard and timing the click at the same time feel like cricket judgement, or like **keyboard gymnastics**? (review 11 §2)

## Combined scorecard (1 = poor … 5 = excellent)

| Category | Assessment | /5 |
|---|---|---|
| **Bowling** | Controls are intuitive | |
| | Delivery execution feels skilful | |
| | Targeting feels accurate | |
| | Bowling is enjoyable | |
| **Batting** | Deliveries are readable | |
| | Controls are intuitive | |
| | Timing feels fair | |
| | Shot placement feels controllable | |
| | Good shots are satisfying | |
| | Mistakes are understandable | |
| | Defensive batting is satisfying | |
| **Physics** | Ball flight looks convincing | |
| | Bounce looks convincing | |
| | Bowling variations feel distinct | |
| | Bat–ball contact feels convincing | |
| **Presentation** | Camera perspective is comfortable | |
| | Ball visibility is sufficient | |
| | Sound enhances the experience | |
| **Overall** | Gameplay feels responsive | |
| | Gameplay feels fair | |
| | Gameplay captures cricket | |
| | I want to continue playing | |

**Moments to comment on (review 11 §4):** middling a ball, a controlled block, placing the ball deliberately, a lofted shot, misjudging, edging, missing, taking a wicket. Could you *feel* the difference between good and bad execution?

## Return to Claude

The Export JSON from each harness, the scorecard, and free comments. Results will be recorded under `PT-01-results.md`.

## Evidence levels (do not conflate)

Automated checks passing · numerical repeatability · scientific validation · **human gameplay acceptance** are four different things. PT-01 provides only the last, for one player on one machine.
