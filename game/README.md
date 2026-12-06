# Cricket Mania — game

The vertical slice in development (CM-000O; roadmap `docs/development/VS-001-vertical-slice-roadmap.md`).

```bash
npm ci
npm run dev        # local dev server
npm run check      # typecheck + unit tests (also run in CI on every PR)
npm run build      # static build in dist/ (relative paths; host anywhere)
```

## Layout

| Path | What | Rules |
|---|---|---|
| `src/sim/` | Engine-agnostic simulation core: ball flight and bounce, deliveries and aim solver, bat contact, adjudication, match engine with event log | **No DOM, rendering, wall clock or `Math.random`** — enforced by `test/separation.test.ts` (ADR-002; Founder condition on ADR-001) |
| `src/client/` | Three.js presentation (ADR-001, APR-015): stage, actors, cameras, HUD, input, audio, fixed-step loop | Draws sim state; never decides outcomes. `coords.ts` is the only sim→Three.js conversion |
| `test/` | Vitest unit tests | — |

**Parameters:** `src/sim/params.ts` (and the constants next to the bat and outfield code) tag every value `LAW`, `SOURCED(SRC-nnn)` or `PROVISIONAL`. Provisional values are not validated.

## M3 build — what is new

- **Fielding:** nine fielders, a keeper and the bowler chase, catch, gather, fumble, throw and break the wicket, from what they can see; their traits shape how well they do it.
- **Running:** R runs or calls another, X stops or sends back (bat mode; auto-running lets your partner call). The computer batters judge runs from the field.
- **Field placement:** G cycles fields in bowl mode (standard, attacking, defensive, spin); the computer captain sets fields when you bat.
- **Adjudication:** catches, run outs (with the crossing rule for ends), byes, wides with runs, the boundary allowance, the winning run ends play.
- **Performance overlay:** simulation and animation cost and JS heap, as well as frames and draw calls.

## M2 build — what is new

- **Mode choice:** Bat or Bowl (start screen).
- **Bowl:** choose a delivery (1–4) and aim on the pitch map, run in with Space, then press as the front foot lands. Your timing moves where the ball lands; pressing too late is a no-ball. A computer batter with perception limits faces you (see `docs/development/M2-notes.md`).
- **Animated cricketers:** bowling actions per role, timed to the release; batter stance, stride and follow-through; umpire signals; keeper.
- **Umpire calls:** no-balls (front foot, above-waist full toss), wides (ICC guideline), free hits, and not out off a no-ball.
- **Cameras:** behind the batter, broadcast, behind the bowler (with a pitch-map view while aiming), and side-on for reviewing the action.

## M1 build — what is playable

- Bat a 1, 2, 3 or 5-over innings against a computer bowler (six delivery types, seeded choices) at an original oval.
- **Controls:** mouse sideways = bat line (or line assist); A/D or arrows = aim; click = drive; Shift+click = lofted drive; right-click or F = defend; no input = leave.
- **Match engine:** overs, bowler changes (Law 17.8), strike rotation, bowled dismissals, innings summary.
- **Presentation:** two cameras, a shot-follow camera, synthesised audio, a frame-time overlay, and a resolution scale for integrated graphics.

**Not yet (by plan):** fielders that move, catches and running (M3); bowling as the player and AI batting (M2/M4); animated cricketers (M2); venues and pitch profiles (M6); replays (M7). Runs come from **simplified scoring zones** until fielding exists.

**Known M1 placeholders (review 12):** the boundary is a circle tested on the ball centre at 240 Hz samples, so a six means no landing before crossing (PHY-012, replaced in M3). Stump contact counts as the wicket put down; bails and Law 29 are not modelled (PHY-013). Run-out ends after crossing (Law 38.2) are deferred to M3.

**Timing:** each delivery has a clock with speed and assist locked at release. Swings are accepted by their input-event timestamp against that clock, so frame rate and stalls do not change them. The clock pauses while the tab is hidden.

**Performance:** the overlay shows DTM-1 numbers only. Minimum-spec compliance needs RH-1 (N150).
