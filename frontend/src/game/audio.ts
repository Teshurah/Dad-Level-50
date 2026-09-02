import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from "expo-audio";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Chiptune audio manager (fully offline — WAVs generated & bundled in assets/audio).
 * Music loops + retro SFX with a persisted mute toggle.
 */

const SFX_SOURCES = {
  coin: require("../../assets/audio/coin.wav"),
  dialog: require("../../assets/audio/dialog.wav"),
  hit: require("../../assets/audio/hit.wav"),
  victory: require("../../assets/audio/victory.wav"),
} as const;

const MUSIC_SOURCES = {
  main: require("../../assets/audio/bgm_main.wav"),
  boss: require("../../assets/audio/bgm_boss.wav"),
} as const;

export type SfxName = keyof typeof SFX_SOURCES;
export type MusicName = keyof typeof MUSIC_SOURCES;

const MUTE_KEY = "dads50_muted_v1";

let inited = false;
let muted = false;
let currentMusic: MusicName | null = null;
let musicPlayer: AudioPlayer | null = null;
const sfxPlayers: Partial<Record<SfxName, AudioPlayer>> = {};
const listeners = new Set<(m: boolean) => void>();

export async function initAudio(): Promise<void> {
  if (inited) return;
  inited = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
  } catch {
    // audio mode best-effort
  }
  try {
    const raw = await AsyncStorage.getItem(MUTE_KEY);
    muted = raw === "1";
  } catch {
    // ignore
  }
}

export function isMuted(): boolean {
  return muted;
}

export function onMuteChange(fn: (m: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export async function setMuted(m: boolean): Promise<void> {
  muted = m;
  if (musicPlayer) {
    try {
      if (m) musicPlayer.pause();
      else musicPlayer.play();
    } catch {
      // ignore
    }
  }
  listeners.forEach((fn) => fn(m));
  try {
    await AsyncStorage.setItem(MUTE_KEY, m ? "1" : "0");
  } catch {
    // ignore
  }
}

export function playMusic(name: MusicName): void {
  if (currentMusic === name && musicPlayer) {
    try {
      if (!muted && !musicPlayer.playing) musicPlayer.play();
    } catch {
      // ignore
    }
    return;
  }
  stopMusic();
  currentMusic = name;
  try {
    musicPlayer = createAudioPlayer(MUSIC_SOURCES[name]);
    musicPlayer.loop = true;
    musicPlayer.volume = 0.5;
    if (!muted) musicPlayer.play();
  } catch {
    musicPlayer = null;
  }
}

export function stopMusic(): void {
  if (musicPlayer) {
    try {
      musicPlayer.remove();
    } catch {
      // ignore
    }
    musicPlayer = null;
  }
  currentMusic = null;
}

export function playSfx(name: SfxName): void {
  if (muted) return;
  try {
    let p = sfxPlayers[name];
    if (!p) {
      p = createAudioPlayer(SFX_SOURCES[name]);
      p.volume = 0.85;
      sfxPlayers[name] = p;
    }
    p.seekTo(0);
    p.play();
  } catch {
    // never crash gameplay over a sound
  }
}
