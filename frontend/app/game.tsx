import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, Dimensions, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, COIN } from "../src/game/sprites";
import { AdventureLevel } from "../src/components/AdventureLevel";
import { RacingLevel } from "../src/components/RacingLevel";
import { BossLevel } from "../src/components/BossLevel";
import { CrossyLevel } from "../src/components/CrossyLevel";
import { IntroCutscene, EndingCutscene } from "../src/components/Cutscenes";
import { collectMemory, loadProgress, MEMORIES } from "../src/game/memories";
import { initAudio, playMusic, playSfx } from "../src/game/audio";

type Phase = "intro" | "playing" | "levelComplete" | "ending" | "memories";

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ level?: string; skipIntro?: string; ending?: string }>();
  const startLevel = params.level ? Math.max(1, Math.min(10, parseInt(params.level, 10))) : 1;
  const [level, setLevel] = useState<number>(startLevel);
  const [phase, setPhase] = useState<Phase>(params.ending === "1" ? "ending" : params.skipIntro === "1" ? "playing" : "intro");
  const [coinCount, setCoinCount] = useState(0);
  const [justCollected, setJustCollected] = useState<number | null>(null);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    initAudio().then(() => playMusic("main"));
    loadProgress().then((p) => setCoinCount(p.collected.length));
    return () => {
      ScreenOrientation.unlockAsync().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (phase === "playing" && (level === 5 || level === 10)) playMusic("boss");
    else playMusic("main");
  }, [level, phase]);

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
        <IntroCutscene onDone={() => setPhase("playing")} />
      ) : null}

      {phase === "playing" ? (
        <LevelRouter level={level} onComplete={onLevelComplete} onExit={onExit} />
      ) : null}

      {phase === "levelComplete" ? (
        <LevelCompleteScreen level={justCollected ?? level} onNext={onNext} onExit={onExit} isLast={level === 10} />
      ) : null}

      {phase === "ending" ? (
        <EndingCutscene onDone={() => router.replace("/memories")} />
      ) : null}
    </View>
  );
}

function LevelRouter({ level, onComplete, onExit }: { level: number; onComplete: () => void; onExit: () => void }) {
  if (level === 3) return <RacingLevel onComplete={onComplete} onExit={onExit} />;
  if (level === 5) return <CrossyLevel onComplete={onComplete} onExit={onExit} />;
  if (level === 10) return <BossLevel level={10} onComplete={onComplete} onExit={onExit} />;
  return <AdventureLevel key={level} level={level} onComplete={onComplete} onExit={onExit} />;
}

function LevelCompleteScreen({ level, onNext, onExit, isLast }: { level: number; onNext: () => void; onExit: () => void; isLast: boolean }) {
  const { width } = Dimensions.get("window");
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
