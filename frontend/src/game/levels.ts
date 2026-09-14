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
  triggers: TriggerDef[];
  enemies: EnemyDef[];
  hopperCameo?: { x: number; y: number };
  timeLimit?: number;
  bg?: "forest" | "lounge" | "kitchen";
  enemyStyle?: "bird";
  hiccup?: { x: number; y: number };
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
    hiccup: { x: 1370, y: 790 },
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
    coin: { x: 1500, y: 110 },
    exit: { x: 1480, y: 850, w: 64, h: 60 },
    exitStyle: "portal",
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

  // ---------- LEVEL 6: MEMORY LANE ----------
  6: {
    name: "MEMORY LANE",
    worldW: 1400,
    worldH: 800,
    floorBase: "#5b3f78",
    floorAlt: "#4e3567",
    tile: 72,
    wallColor: "#31204a",
    wallTop: "#4e3567",
    walls: perimeter(1400, 800),
    furniture: [
      { type: "photo", x: 250, y: 150, variant: 0 },
      { type: "photo", x: 500, y: 550, variant: 1 },
      { type: "photo", x: 750, y: 180, variant: 2 },
      { type: "photo", x: 1000, y: 520, variant: 0 },
      { type: "photo", x: 1200, y: 200, variant: 1 },
      { type: "plant", x: 150, y: 500 },
      { type: "plant", x: 900, y: 350 },
      { type: "rock", x: 600, y: 350 },
    ],
    npcs: [
      { who: "mum", x: 180, y: 300, dialog: "So many beautiful memories in one place, Indren." },
      { who: "tesh", x: 420, y: 470, dialog: "A whole level built out of our memories... this is the best game mechanic EVER." },
      { who: "jd", x: 660, y: 260, dialog: "Was I ever this small?? Embarrassing. Delete that photo. Immediately." },
    ],
    playerStart: { x: 100, y: 400 },
    coin: { x: 170, y: 130 },
    exit: { x: 1290, y: 600, w: 64, h: 60 },
    exitStyle: "portal",
    triggers: [
      { x: 200, y: 100, w: 250, h: 250, speaker: "MUM", text: "Indren, look — a photo of your first bike! I have to see this one up close.", who: "mum", goTo: { x: 260, y: 210 } },
      { x: 450, y: 450, w: 250, h: 250, speaker: "TESH", text: "This one's you playing that song in the car WAY too loud. Iconic, honestly.", who: "tesh", goTo: { x: 510, y: 610 } },
      { x: 700, y: 130, w: 250, h: 250, speaker: "JD", text: "You did a LOT of stuff before I existed?? Weird. Suspicious. Checking this photo.", who: "jd", goTo: { x: 760, y: 250 } },
      { x: 1100, y: 150, w: 250, h: 250, speaker: "TIME KEEPER", text: "Every memory you collect makes you stronger, Player 1...", color: HOPPER },
    ],
    enemies: [],
    hopperCameo: { x: 1250, y: 100 },
  },

  // ---------- LEVEL 7: TREASURE ISLAND ----------
  7: {
    name: "TREASURE ISLAND",
    worldW: 1400,
    worldH: 900,
    floorBase: "#e8cf8e",
    floorAlt: "#dcc17b",
    tile: 72,
    wallColor: "#3a6ea5",
    wallTop: "#5aa9e6",
    walls: perimeter(1400, 900),
    furniture: [
      { type: "palm", x: 250, y: 150 },
      { type: "palm", x: 550, y: 550 },
      { type: "palm", x: 900, y: 200 },
      { type: "palm", x: 1150, y: 600 },
      { type: "rock", x: 450, y: 300 },
      { type: "rock", x: 800, y: 500 },
      { type: "rock", x: 1050, y: 350 },
      { type: "bush", x: 300, y: 700 },
      { type: "bush", x: 700, y: 130 },
    ],
    npcs: [
      { who: "mum", x: 190, y: 380, dialog: "The sea air almost feels real, doesn't it, Indren?" },
      { who: "tesh", x: 170, y: 530, dialog: "A beach level! Every great game has one. This is SO cool." },
      { who: "jd", x: 300, y: 430, dialog: "Do pirates have snacks? Asking for me. I'm the one asking." },
    ],
    playerStart: { x: 110, y: 450 },
    coin: { x: 1155, y: 380 },
    coinInChest: true,
    chest: { x: 1140, y: 430 },
    exit: { x: 1290, y: 760, w: 64, h: 60 },
    exitStyle: "portal",
    triggers: [
      { x: 60, y: 350, w: 260, h: 260, speaker: "TESH", text: "X marks the spot — an ACTUAL treasure hunt! Find the chest and press INT!", who: "tesh" },
      { x: 500, y: 400, w: 300, h: 300, speaker: "JD", text: "Treasure?! Okay okay okay I'm freaking out — I'll watch from the palm tree lookout!", who: "jd", goTo: { x: 570, y: 650 } },
      { x: 950, y: 300, w: 300, h: 300, speaker: "MUM", text: "There's the chest, Indren! I'll stand guard — press INT to open it.", who: "mum", goTo: { x: 1070, y: 470 } },
    ],
    enemies: [{ x: 700, y: 650, range: 130 }],
  },

  // ---------- LEVEL 8: TIME WORLD ----------
  8: {
    name: "TIME WORLD",
    worldW: 1200,
    worldH: 820,
    floorBase: "#2a2149",
    floorAlt: "#241c3f",
    tile: 72,
    wallColor: "#161129",
    wallTop: "#3a2f5c",
    walls: [
      ...perimeter(1200, 820),
      { x: 250, y: WALL, w: 26, h: 400 },
      { x: 250, y: 600, w: 26, h: 220 - WALL },
      { x: 500, y: 250, w: 26, h: 820 - 250 - WALL },
      { x: 750, y: WALL, w: 26, h: 400 },
      { x: 950, y: 350, w: 26, h: 820 - 350 - WALL },
    ],
    furniture: [
      { type: "clockDecal", x: 120, y: 120 },
      { type: "clockDecal", x: 350, y: 600 },
      { type: "clockDecal", x: 620, y: 150 },
      { type: "clockDecal", x: 850, y: 550 },
      { type: "clockDecal", x: 1080, y: 150 },
    ],
    npcs: [
      { who: "mum", x: 140, y: 540, wander: 30, dialog: "Don't mind us, Indren — RUN!" },
      { who: "tesh", x: 350, y: 680, wander: 30, dialog: "A timed level! 45 seconds! Speedrun mode, Dad — LET'S GO!" },
      { who: "jd", x: 150, y: 700, wander: 30, dialog: "Tick tock, Dad!! I do NOT want to live in a clock maze! GO GO GO!" },
    ],
    playerStart: { x: 110, y: 650 },
    coin: { x: 1060, y: 650 },
    exit: { x: 1080, y: 60, w: 64, h: 60 },
    exitStyle: "portal",
    triggers: [
      { x: 60, y: 500, w: 250, h: 250, speaker: "TIME KEEPER", text: "TICK. TOCK. You have 45 seconds, PLAYER 1. MOVE.", color: HOPPER },
      { x: 500, y: 300, w: 300, h: 300, speaker: "MUM", text: "Don't stop, Indren — the clock is ticking! Through the maze!", who: "mum" },
      { x: 850, y: 500, w: 300, h: 250, speaker: "TESH", text: "Running out of time — this is INTENSE! You've got this, keep going!", who: "tesh" },
    ],
    enemies: [],
    hopperCameo: { x: 600, y: 700 },
    timeLimit: 45,
  },

  // ---------- LEVEL 9: LOST MEMORIES ----------
  9: {
    name: "LOST MEMORIES",
    worldW: 1500,
    worldH: 1000,
    floorBase: "#4e3567",
    floorAlt: "#3d8c40",
    tile: 80,
    wallColor: "#31204a",
    wallTop: "#4e3567",
    walls: perimeter(1500, 1000),
    furniture: [
      { type: "tree", x: 300, y: 200 },
      { type: "palm", x: 600, y: 450 },
      { type: "couch", x: 900, y: 200 },
      { type: "clockDecal", x: 450, y: 700 },
      { type: "photo", x: 750, y: 750, variant: 2 },
      { type: "rock", x: 1100, y: 500 },
      { type: "bush", x: 200, y: 600 },
      { type: "tree", x: 1250, y: 300 },
      { type: "bed", x: 1300, y: 700 },
      { type: "chest", x: 150, y: 850 },
    ],
    npcs: [
      { who: "mum", x: 180, y: 420, dialog: "Almost there, Indren. We believe in you." },
      { who: "tesh", x: 260, y: 560, dialog: "Final coin ahead, then the boss fight! I have been WAITING for this!" },
      { who: "jd", x: 210, y: 300, dialog: "One more coin, then the BIG BUG FIGHT. I'm not scared. YOU'RE scared." },
    ],
    playerStart: { x: 110, y: 480 },
    coin: { x: 220, y: 900 },
    exit: { x: 1390, y: 120, w: 64, h: 60 },
    exitStyle: "portal",
    triggers: [
      { x: 60, y: 380, w: 280, h: 280, speaker: "MUM", text: "The worlds are mixing together, Indren. The game is breaking apart — hurry!", who: "mum" },
      { x: 600, y: 300, w: 320, h: 320, speaker: "TESH", text: "The biomes are glitching together — which is honestly SO cool. Also that's our couch. I'm sitting on it.", who: "tesh", goTo: { x: 930, y: 270 } },
      { x: 1100, y: 300, w: 300, h: 300, speaker: "TIME KEEPER", text: "One more coin... then we meet, PLAYER 1. Do you feel ready for LEVEL 50?", color: HOPPER },
    ],
    enemies: [
      { x: 500, y: 250, range: 130 },
      { x: 900, y: 600, range: 140 },
      { x: 1200, y: 850, range: 120 },
    ],
  },
};
