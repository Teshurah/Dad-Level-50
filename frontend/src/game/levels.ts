import { COLORS } from "./colors";
import { FurnType } from "../components/Furniture";

/**
 * Top-down adventure level configurations.
 * NPCs (Mum/Tesh/JD) are autonomous: they wander around their spawn point,
 * speak via speech bubbles, and walk to places they mention (goTo on triggers).
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FurnItem {
  type: FurnType;
  x: number;
  y: number;
  variant?: number;
}

export type NPCWho = "mum" | "tesh" | "jd";

export interface NPCDef {
  who: NPCWho;
  x: number;
  y: number;
  dialog: string; // said when player presses INT nearby
  wander?: number; // wander radius around home (default 50)
}

export interface TriggerDef extends Rect {
  speaker: string;
  text: string;
  color?: string;
  who?: NPCWho; // if set, shown as a speech bubble above this NPC
  goTo?: { x: number; y: number }; // NPC walks there after speaking
}

export interface EnemyDef {
  x: number;
  y: number;
  range: number;
}

export interface AdventureConfig {
  name: string;
  worldW: number;
  worldH: number;
  floorBase: string;
  floorAlt: string;
  tile: number;
  wallColor: string;
  wallTop: string;
  walls: Rect[];
  furniture: FurnItem[];
  npcs: NPCDef[];
  playerStart: { x: number; y: number };
  coin: { x: number; y: number };
  coinInChest?: boolean;
  chest?: { x: number; y: number };
  exit: Rect;
  exitStyle: "door" | "portal";
  exitDisguise?: FurnType; // portal hidden as a world object (found by exploring)
  collectibles?: { x: number; y: number }[]; // e.g. music notes — coin appears once all are found
  triggers: TriggerDef[];
  enemies: EnemyDef[];
  hopperCameo?: { x: number; y: number };
  timeLimit?: number;
  bg?: "forest" | "lounge" | "kitchen";
  enemyStyle?: "bird";
}

export const WALL = 26;

function perimeter(w: number, h: number, gap?: { x: number; size: number }): Rect[] {
  const walls: Rect[] = [];
  if (gap) {
    walls.push({ x: 0, y: 0, w: gap.x, h: WALL });
    walls.push({ x: gap.x + gap.size, y: 0, w: w - gap.x - gap.size, h: WALL });
  } else {
    walls.push({ x: 0, y: 0, w, h: WALL });
  }
  walls.push({ x: 0, y: h - WALL, w, h: WALL });
  walls.push({ x: 0, y: 0, w: WALL, h });
  walls.push({ x: w - WALL, y: 0, w: WALL, h });
  return walls;
}

const HOPPER = COLORS.grassHopper;

export const ADVENTURE_LEVELS: Record<number, AdventureConfig> = {
  // ---------- LEVEL 1: THE LOUNGE (painted room) ----------
  1: {
    name: "THE LOUNGE",
    worldW: 1000,
    worldH: 800,
    bg: "lounge",
    floorBase: "#0a0a0a",
    floorAlt: "#0a0a0a",
    tile: 100,
    wallColor: "#000",
    wallTop: "#000",
    walls: [
      { x: 0, y: 0, w: 1000, h: 95 },
      { x: 0, y: 745, w: 560, h: 55 },
      { x: 695, y: 745, w: 305, h: 55 },
      { x: 0, y: 0, w: 60, h: 800 },
      { x: 935, y: 0, w: 65, h: 800 },
      { x: 95, y: 170, w: 430, h: 130 }, // couch top bar
      { x: 95, y: 170, w: 160, h: 420 }, // couch left arm
      { x: 585, y: 100, w: 180, h: 170 }, // TV corner
      { x: 770, y: 100, w: 160, h: 230 }, // alcove shelf
      { x: 390, y: 380, w: 180, h: 120 }, // coffee table
    ],
    furniture: [],
    npcs: [
      { who: "mum", x: 620, y: 430, wander: 40, dialog: "Happy birthday, Indren! Wait... why is the TV glowing? Stay calm — there must be a logical way out." },
      { who: "tesh", x: 800, y: 470, wander: 40, dialog: "Dad. DAD. We are INSIDE a video game! This is the coolest thing that's ever happened to us. GRAB THAT COIN!" },
      { who: "jd", x: 330, y: 560, wander: 50, dialog: "Ugh, we got sucked into a game... wait. WAIT. Is that a REAL Memory Coin?! OKAY FREAKING OUT A LITTLE." },
    ],
    playerStart: { x: 490, y: 560 },
    coin: { x: 120, y: 650 },
    exit: { x: 570, y: 730, w: 115, h: 66 },
    exitStyle: "door",
    triggers: [
      { x: 360, y: 420, w: 260, h: 200, speaker: "TIME KEEPER", text: "Welcome, PLAYER 1. Collect the Memory Coin, then step through the door...", color: HOPPER },
      { x: 540, y: 290, w: 220, h: 150, speaker: "JD", text: "Uh, the TV is showing OUR lounge?! Nope. NOPE. ...okay fine, I HAVE to see this.", who: "jd", goTo: { x: 600, y: 320 } },
    ],
    enemies: [],
    hopperCameo: { x: 140, y: 640 },
  },

  // ---------- LEVEL 2: THE KITCHEN (painted room) ----------
  2: {
    name: "THE KITCHEN",
    worldW: 1000,
    worldH: 800,
    bg: "kitchen",
    floorBase: "#0a0a0a",
    floorAlt: "#0a0a0a",
    tile: 100,
    wallColor: "#000",
    wallTop: "#000",
    walls: [
      { x: 0, y: 0, w: 1000, h: 95 },
      { x: 0, y: 745, w: 560, h: 55 },
      { x: 695, y: 745, w: 305, h: 55 },
      { x: 0, y: 0, w: 60, h: 800 },
      { x: 935, y: 0, w: 65, h: 800 },
      { x: 150, y: 95, w: 600, h: 160 }, // top counters / fridge / sink
      { x: 680, y: 130, w: 255, h: 230 }, // right cabinets + diagonal counter
      { x: 790, y: 390, w: 145, h: 240 }, // bottom-right fridge
      { x: 380, y: 380, w: 250, h: 260 }, // dining table
      { x: 90, y: 350, w: 145, h: 300 }, // towel rack
    ],
    furniture: [],
    npcs: [
      { who: "mum", x: 280, y: 560, dialog: "This kitchen needs a good clean, Indren. Even in pixel form." },
      { who: "tesh", x: 650, y: 540, dialog: "A whole explorable house level based on OUR house? The devs of this game are geniuses." },
      { who: "jd", x: 300, y: 300, dialog: "Digital snacks taste like NOTHING. This game is broken and I'm literally starving." },
    ],
    playerStart: { x: 500, y: 690 },
    coin: { x: 110, y: 690 },
    exit: { x: 570, y: 730, w: 115, h: 66 },
    exitStyle: "door",
    triggers: [
      { x: 330, y: 540, w: 260, h: 190, speaker: "TESH", text: "Our kitchen got the pixel treatment! Okay, this game's art style is actually AMAZING.", who: "tesh" },
      { x: 240, y: 260, w: 260, h: 200, speaker: "JD", text: "I'm checking the fridge. If this game has no snacks I'm going home. I don't care HOW.", who: "jd", goTo: { x: 715, y: 430 } },
      { x: 620, y: 400, w: 280, h: 220, speaker: "MUM", text: "I saw something glinting by the fridge, Indren! The Memory Coin must be there!", who: "mum", goTo: { x: 700, y: 620 } },
    ],
    enemies: [],
  },

  // ---------- LEVEL 4: INTO THE WILD (JUNGLE) ----------
  4: {
    name: "THE BIRD PARK",
    worldW: 1600,
    worldH: 1000,
    bg: "forest",
    enemyStyle: "bird",
    floorBase: "#3d8c40",
    floorAlt: "#357a38",
    tile: 80,
    wallColor: "#2f6a3a",
    wallTop: "#3d8c40",
    walls: perimeter(1600, 1000),
    furniture: [],
    npcs: [
      { who: "mum", x: 150, y: 380, dialog: "Stay on the path, Indren. And squish anything wobbly." },
      { who: "tesh", x: 230, y: 560, dialog: "A jungle biome! Classic level design. I love this game so much." },
      { who: "jd", x: 210, y: 300, dialog: "If a slime touches me I am DELETING this game. I mean it." },
    ],
    playerStart: { x: 100, y: 480 },
    coin: { x: 1508, y: 128 },
    exit: { x: 1478, y: 848, w: 66, h: 58 },
    exitStyle: "portal",
    exitDisguise: "stump",
    triggers: [
      { x: 60, y: 380, w: 260, h: 260, speaker: "MUM", text: "A bird park, Indren! But these pixel birds dive-bomb — dodge them or press ATK!", who: "mum" },
      { x: 700, y: 350, w: 300, h: 300, speaker: "TESH", text: "A whole bird park level! Watch the swooping ones, Dad — I'll scout by that bush.", who: "tesh", goTo: { x: 900, y: 400 } },
      { x: 1200, y: 350, w: 300, h: 300, speaker: "JD", text: "WHY are the birds ATTACKING?! I'm... gonna guard this tree. Way over there. Far away.", who: "jd", goTo: { x: 1180, y: 340 } },
    ],
    enemies: [
      { x: 600, y: 400, range: 120 },
      { x: 1000, y: 600, range: 140 },
      { x: 1300, y: 300, range: 120 },
    ],
  },

  // ---------- LEVEL 6: THE BACKYARD BRAAI ----------
  6: {
    name: "THE BACKYARD BRAAI",
    worldW: 1400,
    worldH: 800,
    floorBase: "#3d8c40",
    floorAlt: "#357a38",
    tile: 72,
    wallColor: "#7a5433",
    wallTop: "#9a6f45",
    walls: perimeter(1400, 800),
    furniture: [
      { type: "braai", x: 1020, y: 160 },
      { type: "kitchenTable", x: 640, y: 480 },
      { type: "tree", x: 220, y: 140 },
      { type: "tree", x: 1240, y: 560 },
      { type: "bush", x: 120, y: 640 },
      { type: "bush", x: 120, y: 700 },
      { type: "bush", x: 210, y: 690 },
      { type: "plant", x: 900, y: 620 },
      { type: "rock", x: 480, y: 240 },
    ],
    npcs: [
      { who: "mum", x: 560, y: 400, dialog: "Careful by the fire, Indren. And don't let JD eat everything before it's ready." },
      { who: "jd", x: 950, y: 260, dialog: "A braai level!! Even our dog would've loved this. FEED. ME." },
      { who: "tesh", x: 350, y: 520, dialog: "A braai in a video game. The devs REALLY get our family." },
    ],
    playerStart: { x: 120, y: 380 },
    coin: { x: 168, y: 668 },
    exit: { x: 1300, y: 340, w: 72, h: 60 },
    exitStyle: "portal",
    exitDisguise: "gate",
    triggers: [
      { x: 60, y: 300, w: 260, h: 240, speaker: "TIME KEEPER", text: "A braai from your memories... but this coin is WELL hidden, Player 1. Search everywhere.", color: HOPPER },
      { x: 850, y: 150, w: 300, h: 250, speaker: "JD", text: "SOMETHING SMELLS AMAZING. I'll guard the braai. For safety. Definitely not for snacking.", who: "jd", goTo: { x: 1000, y: 260 } },
      { x: 500, y: 400, w: 300, h: 250, speaker: "MUM", text: "Just like our braais at home, Indren! The dog would sit RIGHT by the fire, remember?", who: "mum" },
      { x: 100, y: 560, w: 280, h: 180, speaker: "TESH", text: "Wait... is something GLINTING between those bushes down there??", who: "tesh" },
    ],
    enemies: [
      { x: 700, y: 200, range: 130 },
      { x: 1100, y: 620, range: 130 },
    ],
    hopperCameo: { x: 1300, y: 120 },
  },

  // ---------- LEVEL 7: THE ZOO ----------
  7: {
    name: "THE ZOO",
    worldW: 1400,
    worldH: 900,
    floorBase: "#d9c48f",
    floorAlt: "#cdb87f",
    tile: 72,
    wallColor: "#6d6875",
    wallTop: "#8a8494",
    walls: [
      ...perimeter(1400, 900),
      { x: 300, y: 150, w: 26, h: 250 },
      { x: 300, y: 150, w: 300, h: 26 },
      { x: 574, y: 150, w: 26, h: 120 },
      { x: 850, y: 500, w: 350, h: 26 },
      { x: 850, y: 500, w: 26, h: 240 },
      { x: 1174, y: 500, w: 26, h: 120 },
    ],
    furniture: [
      { type: "sign", x: 340, y: 90 },
      { type: "sign", x: 900, y: 434 },
      { type: "tree", x: 420, y: 230 },
      { type: "palm", x: 980, y: 560 },
      { type: "bush", x: 700, y: 300 },
      { type: "rock", x: 500, y: 620 },
      { type: "tree", x: 150, y: 600 },
      { type: "bush", x: 1250, y: 200 },
    ],
    npcs: [
      { who: "mum", x: 200, y: 380, dialog: "Stand still everyone — I'm taking the picture! Say PIXEL!" },
      { who: "tesh", x: 640, y: 500, dialog: "An actual zoo level! Watch out Dad — the birds escaped the aviary." },
      { who: "jd", x: 380, y: 700, dialog: "The zoo kiosk is CLOSED?! This game is officially a tragedy." },
    ],
    playerStart: { x: 110, y: 460 },
    coinInChest: true,
    chest: { x: 1080, y: 640 },
    coin: { x: 1095, y: 588 },
    exit: { x: 1290, y: 776, w: 74, h: 64 },
    exitStyle: "portal",
    exitDisguise: "arch",
    enemyStyle: "bird",
    triggers: [
      { x: 60, y: 350, w: 280, h: 260, speaker: "MUM", text: "Remember our zoo day, Indren? I took the BEST photo of you all that day.", who: "mum" },
      { x: 600, y: 380, w: 300, h: 300, speaker: "TESH", text: "The birds got out! Dodge them — and check that feed box inside the pen!", who: "tesh", goTo: { x: 880, y: 420 } },
      { x: 900, y: 560, w: 280, h: 250, speaker: "TIME KEEPER", text: "Careful in the pens, Player 1. Not every cage stays closed...", color: HOPPER },
    ],
    enemies: [
      { x: 600, y: 250, range: 140 },
      { x: 900, y: 720, range: 130 },
      { x: 1200, y: 320, range: 130 },
    ],
  },

  // ---------- LEVEL 8: THE EXPERIENCED TRAIL ----------
  8: {
    name: "THE EXPERIENCED TRAIL",
    worldW: 1200,
    worldH: 820,
    floorBase: "#7a5c3a",
    floorAlt: "#6f5334",
    tile: 72,
    wallColor: "#2f5a33",
    wallTop: "#3d7a40",
    walls: [
      ...perimeter(1200, 820),
      { x: 250, y: WALL, w: 26, h: 400 },
      { x: 250, y: 600, w: 26, h: 220 - WALL },
      { x: 500, y: 250, w: 26, h: 820 - 250 - WALL },
      { x: 750, y: WALL, w: 26, h: 400 },
      { x: 950, y: 350, w: 26, h: 820 - 350 - WALL },
    ],
    furniture: [
      { type: "tree", x: 120, y: 110 },
      { type: "rock", x: 350, y: 600 },
      { type: "bush", x: 620, y: 150 },
      { type: "tree", x: 850, y: 540 },
      { type: "rock", x: 1010, y: 210 },
    ],
    npcs: [
      { who: "mum", x: 140, y: 540, wander: 30, dialog: "You said this was the SHORT loop, Indren. You SAID." },
      { who: "tesh", x: 350, y: 680, wander: 30, dialog: "The EXPERIENCED trail! We're basically pro hikers now. GO GO GO!" },
      { who: "jd", x: 150, y: 700, wander: 30, dialog: "My legs are pixels and they STILL hurt. Classic Dad hike." },
    ],
    playerStart: { x: 110, y: 650 },
    coin: { x: 1062, y: 700 },
    exit: { x: 1070, y: 56, w: 66, h: 58 },
    exitStyle: "portal",
    exitDisguise: "stump",
    triggers: [
      { x: 60, y: 500, w: 250, h: 250, speaker: "TIME KEEPER", text: "This trail is LONG, Player 1. Just like the real one. You have 60 seconds. HIKE.", color: HOPPER },
      { x: 500, y: 300, w: 300, h: 300, speaker: "MUM", text: "Keep moving, Indren — this is the experienced trail all over again!", who: "mum" },
      { x: 850, y: 500, w: 300, h: 250, speaker: "TESH", text: "Almost at the viewpoint — this is INTENSE! You've got this, Dad!", who: "tesh" },
    ],
    enemies: [],
    hopperCameo: { x: 600, y: 700 },
    timeLimit: 60,
  },

  // ---------- LEVEL 9: THE MUSIC ROOM ----------
  9: {
    name: "THE MUSIC ROOM",
    worldW: 1150,
    worldH: 780,
    floorBase: "#8a5f3a",
    floorAlt: "#815837",
    tile: 72,
    wallColor: "#4a2c1a",
    wallTop: "#6b3f2a",
    walls: perimeter(1150, 780),
    furniture: [
      { type: "rug", x: 420, y: 260 },
      { type: "piano", x: 860, y: 120 },
      { type: "guitar", x: 180, y: 130 },
      { type: "amp", x: 320, y: 120 },
      { type: "couch", x: 480, y: 580 },
      { type: "bookshelf", x: 90, y: 420 },
      { type: "plant", x: 1030, y: 640 },
    ],
    collectibles: [
      { x: 150, y: 640 },
      { x: 560, y: 170 },
      { x: 1000, y: 480 },
      { x: 700, y: 660 },
    ],
    npcs: [
      { who: "tesh", x: 760, y: 240, dialog: "Our jam sessions, Dad! Collect all the notes and let's play the memory back!" },
      { who: "mum", x: 300, y: 520, dialog: "You two and your music... it always fills the whole house. I love it." },
      { who: "jd", x: 620, y: 420, dialog: "If you play Wonderwall I'm leaving. ...Okay fine. ONE Wonderwall." },
    ],
    playerStart: { x: 110, y: 300 },
    coin: { x: 900, y: 196 },
    exit: { x: 1044, y: 340, w: 60, h: 56 },
    exitStyle: "portal",
    exitDisguise: "amp",
    triggers: [
      { x: 60, y: 240, w: 280, h: 260, speaker: "TESH", text: "The Time Keeper scattered our sheet music! Grab all 4 notes and the coin will appear!", who: "tesh" },
      { x: 560, y: 300, w: 300, h: 280, speaker: "TIME KEEPER", text: "Music... the strongest memory magic of all. Collect every note, Player 1.", color: HOPPER },
      { x: 400, y: 520, w: 320, h: 220, speaker: "JD", text: "Dad on guitar, Tesh on keys, me on AIR DRUMS. Best band in the world.", who: "jd" },
    ],
    enemies: [
      { x: 520, y: 340, range: 140 },
      { x: 880, y: 560, range: 130 },
    ],
  },
};
