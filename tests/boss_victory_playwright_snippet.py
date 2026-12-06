# Reference Playwright snippet (iteration_6) for automating the Level 10 boss fight via browser_automation tool.
# Boss is hard to beat with a bot (player dies ~every 5s in phase 3). For victory-sequence QA, iteration_6
# TEMPORARILY added `if ((globalThis as any).__QA_GOD__) return;` at the top of damagePlayer() in
# BossLevel.tsx, set `globalThis.__QA_GOD__ = true` via page.evaluate, then REVERTED the line after the run.
# Orbs now expose testID="memory-orb" (kept).
#
# Loop (per iteration): read centers of player-dad / boss-sprite / memory-orb via getBoundingClientRect;
# target = first orb if any else boss; if orb present or dist>100 -> joystick mouse.down at center,
# move 45px toward target, hold 200ms, mouse.up; then click control-action; wait 100ms.
# Observe: phase-banner ('PHASE 2 — MEMORY STORM', 'FINAL PHASE'), defeat-banner (~2.4s after HP 0),
# btn-boss-continue (~3.8s after defeat banner, ~6.2s after HP 0) -> level-complete-screen -> btn-next-level (SEE ENDING).
