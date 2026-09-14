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
- `/` - Main menu: user's "Adventure Quest — Dad's 50th Birthday" title art (assets/world/title_bg.jpg), START/CONTINUE + OPTIONS buttons side-by-side at bottom, coin counter chip top-right; OPTIONS modal (2-column) = Level Select / Memories / How to Play / Sound toggle / Reset Save (two-tap confirm)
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
10. Boss arena vs. **The Time Keeper (grasshopper)** — dramatic entrance (crashes down, screen shake, shockwave, 'THE TIME KEEPER' title card) then 3 phases: chase+rings / memory-orb collection (invulnerable) / frenzy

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

## Art & Audio
- Characters: sprite frames generated DIRECTLY from the user's uploaded family art (assets/charframes/*.png): re-sampled to a strict 40px pixel grid, sliced into head/arms/legs layers for true walk animation (legs alternate, arms swing, head bob), generated back view for walking up, idle breathing frame. 4-direction movement (down/up/side+flip). STYLE: clean 1px dark outline, 14-colour quantized palette per sprite (r/PixelArt clean character-sheet look). Heights: Dad tallest (86px), Tesh=JD (78px), Mum short (70px) (not the raw images — user wants real animation). src/game/characters.ts generator + CharacterSprite.tsx: side-view walk cycle (legs step, arms swing, hair sways), front view idle (blink, Tesh head-tilt, Dad clasped hands, Mum crossed arms). Outfits per reference: Dad black tee/cargo/grey sneakers, Tesh black top + blue jeans, Mum white patterned dress, JD plaid.
- Villain: user-provided grasshopper image (assets/world/villain.png) — menu, intro cutscene, L10 boss
- Minions: 3 grasshopper minions split from user image — replace slimes as small enemies
- Backgrounds: painted rooms/scenes from user images — LOUNGE (Level 1 + intro cutscene backdrop), KITCHEN (Level 2), forest (Level 4), cave arena (Level 10 boss). Painted rooms use invisible collision walls matched to the furniture; exit = painted door at the bottom (glows when coin collected)
- Hiccup the hedgehog (user's pet): found in Level 5 (Crocworld Crossing) hiding right next to the hidden coin — proximity triggers HICCUP + TESH dialogue and he trots beside Dad; from Level 6 the HOG button sends him rolling into enemies (kills minion / 2 dmg + knockback on boss), 20s cooldown
- Chiptune audio: generated WAV loops (main + boss) & SFX (coin, dialog, hit, victory) via expo-audio; mute toggle on menu (persisted)

## Dialog & NPCs
- Family dialogs shown as SPEECH BUBBLES above the speaker (top panel only for Time Keeper/narrator); intro cutscene dialog box shows a speaker bust (top half of character, or grasshopper for Time Keeper) beside the text
- NPCs are autonomous: wander around home points, and walk to places they mention (goTo triggers)
- Personalities: Mum calls Dad "Indren" (never "love"); JD is a moody teenager who loves food and freaks out; Tesh is excited about games/game mechanics
- Ending cutscene: tap-through montage of all 10 memories, then a VICTORY PHOTO scene — lounge background, family group shot + Hiccup, falling confetti, 'HAPPY 50TH BIRTHDAY INDREN!' banner, camera flash, and a sweet birthday message with VIEW MEMORIES button. Debug: /game?ending=1 jumps straight to the ending

## Known / Placeholders
- Personal memory copy uses `[ADD FAMILY MEMORY HERE]` placeholders
