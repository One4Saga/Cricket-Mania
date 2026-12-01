# M5 — Cricket depth: implementation notes

Status: **in development** on `dev/m5-cricket-depth`, stacked on PR #15 (M4). Not Founder-accepted.

## Slice 1: footwork (front foot / back foot)

- **Physical, not a modifier.** `ShotInput.foot` moves where the bat meets the ball (`BAT.contactX`): front foot 17.35 m, back foot 18.25 m (popping crease 17.68 m, stumps 18.9 m; PROVISIONAL geometry).
  - Going back gives a later look at the ball. Tests show the ideal swing starts later and contact happens more than 20 ms later, for both pace and spin.
  - Going forward meets the ball nearer the bounce.
  - The wrong choice is punished by the same contact physics, not by a penalty.
  - A missing `foot` means front foot, so pre-M5 records replay unchanged (tested).
- **Computer batter:** chooses its footwork from its own read of the length: back beyond 6.4 m for pace or 4.6 m for spin (PROVISIONAL). Weaker batters misjudge in-between lengths more often. It uses no privileged information.
- **Human:**
  - W or ↑ for the front foot, S or ↓ for the back foot, before the shot.
  - **Footwork assist** (on by default; in Settings) picks from the actual length when you don't. Like line assist, it's an assist and it's labelled as one.
  - The ball summary says which foot was used.
- **Animation interface:** `batterMotion(input, t)` returns:
  - the foot, the step positions and stride progress;
  - the follow-through;
  - the **authoritative bat frame**.

  The placeholder rig already follows it. VQP batting clips will be driven by the same interface. It never feeds back into outcomes.

## Open
- **Defended balls go to first slip.** In a quick-play check, every defended ball was "fielded by" first slip. I need to check whether this is pre-existing deflection geometry or a fielding-assignment issue.
- **Still to build in M5:** a pull, cut and sweep shot set (with cross-bat contact geometry), bowling variations (seam/wrist, crease position), player attributes, a tactical AI captain, and balance.
