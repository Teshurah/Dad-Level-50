import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, Dimensions } from "react-native";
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
  return (
    <View style={styles.completeContainer} testID="level-complete-screen">
      <View style={[styles.completePanel, { width: Math.min(width * 0.7, 520) }]}>
        <PixelText size={22} color={COLORS.coinInner}>LEVEL {level} COMPLETE!</PixelText>
        <View style={{ marginVertical: 14 }}>
          <PixelSprite sprite={COIN} pixelSize={6} />
        </View>
        <PixelText size={14} color={COLORS.uiText}>{memory?.title ?? "MEMORY UNLOCKED"}</PixelText>
        <View style={{ height: 12 }} />
        <View style={{ backgroundColor: COLORS.uiBg, padding: 10, borderWidth: 2, borderColor: COLORS.uiTextDim, maxWidth: 460 }}>
          <PixelText size={10} color={COLORS.uiText} style={{ textTransform: "none" as any, letterSpacing: 1 }}>
            {memory?.message ?? ""}
          </PixelText>
        </View>
        <View style={{ height: 18 }} />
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
