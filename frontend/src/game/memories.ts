import AsyncStorage from "@react-native-async-storage/async-storage";

export type MemoryId =
  | "memory_01"
  | "memory_02"
  | "memory_03"
  | "memory_04"
  | "memory_05"
  | "memory_06"
  | "memory_07"
  | "memory_08"
  | "memory_09"
  | "memory_10";

export interface Memory {
  id: MemoryId;
  level: number;
  title: string;
  message: string; // placeholder personal message
}

export const MEMORIES: Memory[] = [
  {
    id: "memory_01",
    level: 1,
    title: "THE FIRST STEP",
    message:
      "The day everything began. [ADD FAMILY MEMORY HERE - maybe the day you became a dad?]",
  },
  {
    id: "memory_02",
    level: 2,
    title: "HOME SWEET HOME",
    message:
      "Our house, full of laughter and warmth. [ADD FAMILY MEMORY HERE - favorite home moment]",
  },
  {
    id: "memory_03",
    level: 3,
    title: "THE OPEN ROAD",
    message:
      "Long drives, loud music, and windows down. [ADD FAMILY MEMORY HERE - road trip memory]",
  },
  {
    id: "memory_04",
    level: 4,
    title: "INTO THE WILD",
    message:
      "Adventures in nature we will never forget. [ADD FAMILY MEMORY HERE - camping / hike]",
  },
  {
    id: "memory_05",
    level: 5,
    title: "GAME NIGHT CHAMPION",
    message:
      "Dad, the undefeated king of family game nights. [ADD FAMILY MEMORY HERE - funny game night moment]",
  },
  {
    id: "memory_06",
    level: 6,
    title: "MEMORY LANE",
    message:
      "The little moments that meant everything. [ADD FAMILY MEMORY HERE - childhood photo memory]",
  },
  {
    id: "memory_07",
    level: 7,
    title: "TREASURE OF SUMMER",
    message:
      "Beaches, sunburns and ice-cream drips. [ADD FAMILY MEMORY HERE - favorite holiday]",
  },
  {
    id: "memory_08",
    level: 8,
    title: "TIME FLIES",
    message:
      "50 years around the sun. Every second worth it. [ADD FAMILY MEMORY HERE - a special anniversary]",
  },
  {
    id: "memory_09",
    level: 9,
    title: "THE HERO WE KNOW",
    message:
      "Every family needs a hero. Ours has always been you. [ADD FAMILY MEMORY HERE - a proud moment]",
  },
  {
    id: "memory_10",
    level: 10,
    title: "PLAYER ONE",
    message:
      "You didn't just play the game — you WON it. Happy 50th, Dad. [ADD FAMILY MEMORY HERE - a personal message from the family]",
  },
];

const KEY = "dads_level_50_progress_v1";

export interface Progress {
  collected: MemoryId[];
  highestLevel: number; // 1..10, 10 = beat the game
  completed: boolean;
}

const DEFAULT: Progress = { collected: [], highestLevel: 1, completed: false };

export async function loadProgress(): Promise<Progress> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw) as Progress;
    return {
      collected: Array.isArray(parsed.collected) ? parsed.collected : [],
      highestLevel: Math.max(1, Math.min(10, parsed.highestLevel ?? 1)),
      completed: !!parsed.completed,
    };
  } catch {
    return { ...DEFAULT };
  }
}

export async function saveProgress(p: Progress): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // best-effort
  }
}

export async function collectMemory(level: number): Promise<Progress> {
  const p = await loadProgress();
  const id = `memory_${String(level).padStart(2, "0")}` as MemoryId;
  if (!p.collected.includes(id)) p.collected.push(id);
  if (level >= p.highestLevel && level < 10) p.highestLevel = level + 1;
  if (level === 10) p.completed = true;
  await saveProgress(p);
  return p;
}

export async function resetProgress(): Promise<Progress> {
  const fresh = { ...DEFAULT };
  await saveProgress(fresh);
  return fresh;
}
