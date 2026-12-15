# 04 · Region Ring (Micro-Cycle Steward): design notes

Living brainstorm doc.

## Pitch
Steward seven regions as threats move up through stages. Spend a few pips each cycle on targeted interventions before the conveyor advances everything.

## Core loop
- Pin up to 3 pips of interventions: Suppress (stage 1 → 0), Dampen (stage 3 → 1), Quarantine (block cascades), Pressure (+2 meter).
- Stage-3 regions detonate (scar, then cascade if already scarred), all regions advance a stage, and the seed queue adds more.
- Win: the tiered clearance goal (same sliding-meter idea as Tile Grid) or 18 pressure. Lose: 4 scars, or reaching cycle 12.

## What's interesting
- Interventions that only work on a specific stage make timing matter: you must hit a region while it's at the right stage.
- The seed queue is visible two cycles ahead.

## What isn't working yet
- Very short, and a few-move look-ahead wins 100%: runs end after ~3–4 decisions. **Pressure** (+2 meter per pip) looks like a straight race to 18 that skips the board. That's the same problem as Tile Grid.

## Ideas
- Remove or nerf Pressure; earn meter from successful interventions instead.
- Make scarred regions degrade adjacent regions over time so the ring feels alive.

## Series-wide note
The UI always starts from seed 1 (`initRun()` / `initRun(1)` in `src/ui.js`), so every run is the same, even where the rules call for a shuffle. Fix this before judging replay value.
