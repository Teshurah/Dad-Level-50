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
6. "The Backyard Braai" — grass yard, braai stand w/ smoke, outdoor table, coin HIDDEN between bushes bottom-left, exit disguised as wooden gate, 2 minions
7. "The Zoo" — sandy paths + animal pens, escaped swooping birds, coin in the feed-box chest inside a pen (INT to open), exit disguised as stone arch
8. "The Experienced Trail" — hiking maze (dirt floor, hedge walls, trees/rocks), 60s countdown timer, exit disguised as hollow stump
9. "The Music Room" — wooden lounge w/ piano/guitar/amp/couch; collect all 4 music notes (♪ HUD chip) and the coin appears on the piano; exit disguised as an amp (a decoy amp also exists)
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
IDs `memory_01`..`memory_10`. All 10 memories now have REAL photos (assets/photos/m1-m10.jpg) + personal messages (braai, zoo day, experienced trail hike, jam sessions, Sunday lunch etc.).
MEMORY UNLOCK SCENE: collecting a coin in Adventure levels (1,2,4,6-9) or Crossy (5) PAUSES gameplay and shows a "MEMORY COIN XX UNLOCKED!" overlay (photo + message + CONTINUE) — src/components/MemoryUnlock.tsx. Levels 3 & 10 show the full memory+photo on the LEVEL COMPLETE screen instead; other levels show a slim "saved to the vault" complete screen.
HIDDEN EXITS: portal exits are disguised as world objects (`exitDisguise` FurnType — L4 stump, L6 gate, L7 arch, L8 stump, L9 amp) and glow gold once the coin is collected. Coins tucked in sneaky spots.

## Non-Goals
- No accounts / login / online sync
- No ads, no IAP
- No copyrighted assets — all sprites drawn as color blocks

## Art & Audio
- Characters: CUTE CHIBI retro sprites generated from the user's uploaded family art (assets/charframes/*.png, script approach kept in-session): side view = chibified source (head band enlarged, body squashed, saturation boost, 14-colour quantize, 1px outline); front/back views painted programmatically with colours sampled from each reference (big sparkle eyes, blush, visible glasses w/ tinted lenses, Dad's grey beard, Tesh long hair + white cardigan + floral dress, JD plaid + jacket, Mum white patterned dress + shoulder hair). Frames: down×4 (stand/stepL/stepR/breathe), up×3, side×3 (together/strideA/strideB). Render sizes (CHAR_SIZES): Dad 44×60, Tesh 44×56, JD 42×56, Mum 40×52 (Dad tallest, Mum shortest).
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
- (none — all 10 memories personalised)

## December Update (video cutscenes + big polish batch)
- INTRO = Vid1+Vid2, ENDING = Vid3 (user's AI pixel cutscene videos, streamed from customer-assets URLs, played via expo-video in src/components/VideoScene.tsx with SKIP; bg music stopped during videos). Old Cutscenes.tsx deleted.
- CHARACTERS: sprites now cut DIRECTLY from Vid2 lineup frame (forward-facing, Mario-style: always face player, feet shuffle when walking). CharacterSprite rewritten (dir/flip ignored); CHAR_SIZES dad 26x60, tesh 20x56, jd 22x56, mum 19x52. Frames assets/charframes/*_d0..d3 only.
- LOADING SCREEN (src/components/LoadingScreen.tsx): 5s before each level — green-filling bar, LOADING with cycling dots, 4 family chars run along the bar. Level mounts only after loading completes.
- LEVEL 6 = "THE BRAAI DASH" (src/components/DinoLevel.tsx): Chrome-dino runner, JUMP button (control-jump), grasshopper minions, 1000M target then coin + MemoryUnlock. Old braai adventure config deleted.
- Racing lvl 3: SA minibus taxis + trucks in traffic; Mum says "Indren" (no nicknames, ever).
- Maze lvl 8: extra bends/dead-ends. Kitchen lvl 2: spawn moved inside kitchen (470,300).
- Exit disguises: NO glow/highlight; instead Tesh hint dialogs 18s after coin if exit not found.
- MEMORY VAULT gifts (locked until 10/10 coins): "THESE YEARS" poem on ancient-scroll UI + WhatsApp family video (gift-card-poem / gift-card-video in app/memories.tsx).
- Landscape locked at app root (_layout.tsx).
- HUD: compact LV+coin chip top-left; extras+hearts+MENU (btn-exit-level) top-right, safe-area aware; INTERACT button active-state; DialogBubble typewriter; boss victory staged sequence w/ CONTINUE (btn-boss-continue), phase-checkpoint respawn.
- Iteration_8 verified fixes: video autoplay via useEffect play() + 100% sized VideoView (letterboxed), LOADING VIDEO text until readyToPlay, 44px SKIP; loading screen set before level advance (no gameplay flash); boss shockwave no damage during intro + 1.5s grace after intro; dino minions pixelSize 6 on grass w/ matching hitbox; landscape stays locked on game exit; hint timer starts after MemoryUnlock continue; truck full-length hitbox; vault copy "TAP AN UNLOCKED COIN"; poem uses shadow={false} (crisp). Progress storage key: dads_level_50_progress_v1.
