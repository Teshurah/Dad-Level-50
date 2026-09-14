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
  photo?: any;
  id: MemoryId;
  level: number;
  title: string;
  message: string; // placeholder personal message
}

export const MEMORIES: Memory[] = [
  {
    id: "memory_01",
    level: 1,
    title: "TESH AGE 3",
    message: "Dad took this when Tesh was 3 and sick — he says it's one of his favourite pics ever. Even germs couldn't ruin the cuteness.",
    photo: require("../../assets/photos/m1.jpg"),
  },
  {
    id: "memory_02",
    level: 2,
    title: "UMZINTO DAYS",
    message: "A little selfie from our house in Umzinto when Tesh was 7. Peak family photogenics, honestly.",
    photo: require("../../assets/photos/m2.jpg"),
  },
  {
    id: "memory_03",
    level: 3,
    title: "SUNDAY BEST",
    message: "Mum and Dad before church one Sunday — photographed by Tesh, official family paparazzi. Look at those lovebirds!",
    photo: require("../../assets/photos/m3.jpg"),
  },
  {
    id: "memory_04",
    level: 4,
    title: "THE BIRD PARK",
    message: "Family day out at the bird park! More smiles than feathers, and that's saying something.",
    photo: require("../../assets/photos/m4.jpg"),
  },
  {
    id: "memory_05",
    level: 5,
    title: "CROCWORLD",
    message: "Dad and JD playing at Crocworld — braver than any video game hero. The crocs were taking notes.",
    photo: require("../../assets/photos/m5.jpg"),
  },
  {
    id: "memory_06",
    level: 6,
    title: "BRAAI NIGHTS",
    message: "A proper family braai — fire crackling, everyone gathered outside, and the dog parked RIGHT next to the braai as always. Best smell in the world.",
    photo: require("../../assets/photos/m6.jpg"),
  },
  {
    id: "memory_07",
    level: 7,
    title: "THE ZOO DAY",
    message: "Our day at the zoo — Mum took this one. Official family photographer strikes again. The animals were cool, but this crew is cooler.",
    photo: require("../../assets/photos/m7.jpg"),
  },
  {
    id: "memory_08",
    level: 8,
    title: "THE EXPERIENCED TRAIL",
    message: "The hike that never ended... because Dad took us on the EXPERIENCED trail. Our legs still remember. Worth every step.",
    photo: require("../../assets/photos/m8.jpg"),
  },
  {
    id: "memory_09",
    level: 9,
    title: "JAM SESSIONS",
    message: "Dad and Tesh making music together — like always. Some families watch TV; ours starts a band in the lounge.",
    photo: require("../../assets/photos/m9.jpg"),
  },
  {
    id: "memory_10",
    level: 10,
    title: "SUNDAY LUNCH",
    message: "Our most recent family pic — lunch out after church, everyone together. The greatest treasure was never the coins. It was this.",
    photo: require("../../assets/photos/m10.jpg"),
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
