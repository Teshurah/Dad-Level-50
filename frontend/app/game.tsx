import React, { useEffect, useState } from "react";
import { View, StyleSheet, useWindowDimensions, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { Asset } from "expo-asset";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, COIN } from "../src/game/sprites";
import { AdventureLevel } from "../src/components/AdventureLevel";
import { RacingLevel } from "../src/components/RacingLevel";
import { BossLevel } from "../src/components/BossLevel";
import { CrossyLevel } from "../src/components/CrossyLevel";
import { DinoLevel } from "../src/components/DinoLevel";
import { VideoScene } from "../src/components/VideoScene";
import { LoadingScreen } from "../src/components/LoadingScreen";
import { collectMemory, loadProgress, MEMORIES } from "../src/game/memories";
import { ADVENTURE_LEVELS } from "../src/game/levels";
import { WORLD } from "../src/game/world-assets";
import { ALL_CHAR_FRAME_MODULES } from "../src/components/CharacterSprite";
import { initAudio, playMusic, playSfx, stopMusic } from "../src/game/audio";

const ASSET_BASE = "https://customer-assets-gfyr7b9c.emergentagent.net/job_memory-coins-game/artifacts";
const INTRO_VIDEOS = [`${ASSET_BASE}/3ff41f16b6e2fa25_Vid1.mp4`, `${ASSET_BASE}/786252f651bc1012_Vid2.mp4`];
const ENDING_VIDEO = [`${ASSET_BASE}/ef2cd48b2baa590e_Vid3.mp4`];

const SPECIAL_LEVEL_NAMES: Record<number, string> = {
  3: "THE GREAT KART RACE",
  5: "CROCWORLD CROSSING",
  6: "THE BRAAI DASH",
  10: "THE TIME KEEPER",
};
function levelName(n: number): string {
  return (ADVENTURE_LEVELS as any)[n]?.name ?? SPECIAL_LEVEL_NAMES[n] ?? "";
}

type Phase = "intro" | "playing" | "levelComplete" | "ending" | "memories";

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ level?: string; skipIntro?: string; ending?: string }>();
  const startLevel = params.level ? Math.max(1, Math.min(10, parseInt(params.level, 10))) : 1;
  const [level, setLevel] = useState<number>(startLevel);
  const [phase, setPhase] = useState<Phase>(params.ending === "1" ? "ending" : params.skipIntro === "1" ? "playing" : "intro");
  const [coinCount, setCoinCount] = useState(0);
  const [justCollected, setJustCollected] = useState<number | null>(null);
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    // Preload all world art + character frames so rooms/sprites never pop in
    const mods = Object.values(WORLD).filter((m) => typeof m === "number") as number[];
    Asset.loadAsync([...mods, ...ALL_CHAR_FRAME_MODULES]).catch(() => {});
  }, []);

  // Base coin total for the HUD (coins from other levels, excluding the current one)
  useEffect(() => {
    loadProgress().then((p) => {
      const id = `memory_${String(level).padStart(2, "0")}`;
      setCoinCount(p.collected.filter((c) => c !== id).length);
    });
  }, [level, phase]);

  // Pre-level loading screen (5s) instead of a quick fade card
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (phase === "playing") setLoading(true);
  }, [level, phase]);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    initAudio().then(() => setAudioReady(true));
    loadProgress().then((p) => setCoinCount(p.collected.length));
    return () => {
      // keep landscape — the whole app is locked at the root layout
    };
  }, []);

  useEffect(() => {
    if (!audioReady) return;
    if (phase === "intro" || phase === "ending") {
      stopMusic(); // cutscene videos play with their own sound
      return;
    }
    if (phase === "playing" && (level === 5 || level === 10)) playMusic("boss");
    else playMusic("main");
  }, [level, phase, audioReady]);

  const onLevelComplete = async () => {
    playSfx("victory");
    const p = await collectMemory(level);
    setCoinCount(p.collected.length);
    setJustCollected(level);
    setPhase("levelComplete");
  };

  const onNext = () => {
    if (level >= 10) {
      setPhase("ending");
      return;
    }
    setJustCollected(null);
    setLoading(true); // show the loading screen before the next level mounts
    setLevel(level + 1);
    setPhase("playing");
  };

  const onExit = () => {
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      {phase === "intro" ? (
        <VideoScene sources={INTRO_VIDEOS} onDone={() => setPhase("playing")} testID="intro-video" />
      ) : null}

      {phase === "playing" && !loading ? (
        <LevelRouter level={level} baseCoins={coinCount} onComplete={onLevelComplete} onExit={onExit} />
      ) : null}

      {phase === "levelComplete" ? (
        <LevelCompleteScreen level={justCollected ?? level} onNext={onNext} onExit={onExit} isLast={level === 10} />
      ) : null}

      {phase === "ending" ? (
        <VideoScene sources={ENDING_VIDEO} onDone={() => router.replace("/memories")} testID="ending-video" />
      ) : null}

      {phase === "playing" && loading ? (
        <LoadingScreen level={level} name={levelName(level)} onDone={() => setLoading(false)} />
      ) : null}
    </View>
  );
}

function LevelRouter({ level, baseCoins, onComplete, onExit }: { level: number; baseCoins: number; onComplete: () => void; onExit: () => void }) {
  if (level === 3) return <RacingLevel baseCoins={baseCoins} onComplete={onComplete} onExit={onExit} />;
  if (level === 5) return <CrossyLevel baseCoins={baseCoins} onComplete={onComplete} onExit={onExit} />;
  if (level === 6) return <DinoLevel baseCoins={baseCoins} onComplete={onComplete} onExit={onExit} />;
  if (level === 10) return <BossLevel level={10} baseCoins={baseCoins} onComplete={onComplete} onExit={onExit} />;
  return <AdventureLevel key={level} level={level} baseCoins={baseCoins} onComplete={onComplete} onExit={onExit} />;
}

function LevelCompleteScreen({ level, onNext, onExit, isLast }: { level: number; onNext: () => void; onExit: () => void; isLast: boolean }) {
  const { width } = useWindowDimensions();
  const memory = MEMORIES.find((m) => m.level === level);
  // Levels 3 (racing) & 10 (boss) have no in-level coin pickup, so the full
  // memory reveal happens here; other levels already showed the MemoryUnlock scene.
  const showFull = level === 3 || level === 10;
  return (
    <View style={styles.completeContainer} testID="level-complete-screen">
      <View style={[styles.completePanel, { width: Math.min(width * 0.74, 560) }]}>
        <PixelText size={20} color={COLORS.coinInner}>LEVEL {level} COMPLETE!</PixelText>
        <View style={{ marginVertical: 10 }}>
          <PixelSprite sprite={COIN} pixelSize={5} />
        </View>
        {showFull ? (
          <View style={{ flexDirection: "row", alignItems: "center", maxWidth: 500 }}>
            {memory?.photo ? (
              <Image source={memory.photo} style={{ width: 130, height: 96, borderWidth: 3, borderColor: COLORS.coinOuter, marginRight: 12 }} resizeMode="cover" />
            ) : null}
            <View style={{ flex: 1 }}>
              <PixelText size={12} color={COLORS.uiText}>{memory?.title ?? "MEMORY UNLOCKED"}</PixelText>
              <PixelText size={9} color={COLORS.uiText} style={{ textTransform: "none" as any, letterSpacing: 1, marginTop: 6 }}>
                {memory?.message ?? ""}
              </PixelText>
            </View>
          </View>
        ) : (
          <>
            <PixelText size={13} color={COLORS.uiText}>{memory?.title ?? "MEMORY UNLOCKED"}</PixelText>
            <PixelText size={9} color={COLORS.uiTextDim} style={{ marginTop: 6 }}>SAVED TO THE MEMORY VAULT</PixelText>
          </>
        )}
        <View style={{ height: 14 }} />
        <View style={{ flexDirection: "row" }}>
          <RetroButton
            testID="btn-next-level"
            label={isLast ? "SEE ENDING" : "NEXT LEVEL"}
            onPress={onNext}
            color={COLORS.uiSuccess}
            width={200}
          />
          <View style={{ width: 12 }} />
          <RetroButton testID="btn-quit-menu" label="MENU" onPress={onExit} color={COLORS.uiPanel} width={140} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  completeContainer: {
    flex: 1,
    backgroundColor: "rgba(15,10,30,0.94)",
    alignItems: "center",
    justifyContent: "center",
  },
  completePanel: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 4,
    borderColor: COLORS.uiBorder,
    alignItems: "center",
    padding: 24,
  },
});
