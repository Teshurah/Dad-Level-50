# Dad's Level 50 — Product Requirements Doc

## Product
Landscape 2D retro 16-bit TOP-DOWN pixel-art adventure game built as a personal 50th-birthday gift.
The player controls Dad (free 4-direction movement, slightly-angled overhead view like classic 90s console adventure games) through 10 levels, collecting one Memory Coin per level, and finally defeats the giant grasshopper "Time Keeper" to reach Level 50.

## Tech Stack
- Expo Router 6 (file-based routing)
- React Native 0.81 (game loop uses requestAnimationFrame)
- AsyncStorage (progress persistence, fully offline)
- expo-screen-orientation (forces landscape)
- Pure View + StyleSheet pixel-art sprites (no image assets)
- High-detail programmatic character sprite generator (src/game/characters.ts) — 28-row grids (Dad 24 wide, others 20), multi-shade materials, readable round glasses, plaid pattern, cargo pockets w/ stitching, directional frames (down/up/side) × 5 frames (idleA, idleB blink/head-tilt, walk×3), hair swing while walking, clasped/crossed idle poses

## Routes
- `/` - Main menu (Start / Continue, Memories, How to Play)
- `/game?level=1&skipIntro=0` - Game orchestrator (intro cutscene, level, level-complete, ending)
- `/memories` - Memory vault with collected memory cards & personal messages
- `/howtoplay` - Controls guide

## Levels (all top-down)
1. Birthday Living Room — explorable room (couch, TV, console, presents, banner, balloons, rug), stationary family NPCs (INT to talk), first Memory Coin, door exit
2. "Home Sweet Home" — two-room house (kitchen/living + bedroom), companions follow
3. Top-down 3-lap racing mini-game (joystick steering + BST boost)
4. Jungle — outdoor scrolling area, trees/bushes/rocks, slime enemies (ATK to squish)
5. Arcade boss arena vs. living arcade machine (top-down, ATK melee, dodge projectiles)
6. "Memory Lane" — purple photo-frame level w/ grasshopper cameo
7. Treasure Island — beach, coin hidden in chest (INT to open)
8. Time World — maze with 45s countdown timer
9. "Lost Memories" — biome mash-up remix with enemies
10. Boss arena vs. **The Time Keeper (grasshopper)** — 3 phases: chase+rings / memory-orb collection (invulnerable) / frenzy

## Characters (per family specs)
- **Dad (Player)** — broad sprite, black shirt, black cargo pants w/ pocket detail, short dark hair, grey beard, hands clasped idle
- **Mum (companion/healer)** — white patterned dress, shoulder-length dark hair, light brown glasses, arms crossed idle; caring/logical dialog
- **Tesh (companion)** — glasses, long brownish hair, black dress; sarcastic/logical dialog
- **JD (companion)** — spiky dark hair, black glasses, green & beige plaid shirt; quirky dialog
- **Time Keeper (giant grasshopper)** — antagonist with cameos (levels 1, 6, 8) before Level 10 reveal
- Companions auto-follow Dad in a trail (levels 2+); stationary interactable NPCs in level 1

## Progress
Stored in AsyncStorage key `dads_level_50_progress_v1`:
```
{ collected: MemoryId[], highestLevel: 1..10, completed: bool }
```
Never expires, no user account required.

## Controls (touch)
- Virtual joystick (bottom-left) — free movement in all directions
- INT — talk to NPCs / open chests
- ATK — squish slimes / punch bosses
- BST — racing boost (level 3)
- QUIT — exit to menu

## Memory System
IDs `memory_01`..`memory_10`. Each holds title + placeholder message.
Personal photos/messages meant to be filled in later via code edits (`/app/frontend/src/game/memories.ts`).

## Non-Goals
- No accounts / login / online sync
- No ads, no IAP
- No copyrighted assets — all sprites drawn as color blocks

## Known / Placeholders
- Family names and personal memory copy use `[ADD FAMILY MEMORY HERE]` placeholders
- Music/SFX not yet wired (silent build — problem said to prioritise gameplay first)
