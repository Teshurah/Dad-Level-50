import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, COIN } from "../src/game/sprites";
import { loadProgress, Progress } from "../src/game/memories";

const LEVEL_NAMES: Record<number, string> = {
  1: "THE LOUNGE",
  2: "THE KITCHEN",
  3: "THE GREAT KART RACE",
  4: "THE BIRD PARK",
  5: "CROCWORLD CROSSING",
  6: "THE BRAAI DASH",
  7: "THE ZOO",
  8: "THE EXPERIENCED TRAIL",
  9: "THE MUSIC ROOM",
  10: "THE TIME KEEPER",
};

export default function LevelSelectScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    loadProgress().then(setProgress);
  }, []);

  const highest = progress?.highestLevel ?? 1;
  const collected = progress?.collected ?? [];
  const tileW = Math.min((width - 80) / 5 - 10, 150);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <PixelText size={20} color={COLORS.coinInner} style={{ marginTop: 18 }}>
        LEVEL SELECT
      </PixelText>
      <PixelText size={10} color={COLORS.uiTextDim} style={{ marginTop: 4 }}>
        REPLAY ANY LEVEL YOU HAVE REACHED
      </PixelText>

      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {Array.from({ length: 10 }).map((_, i) => {
          const n = i + 1;
          const unlocked = n <= highest;
          const done = (collected as string[]).includes(`memory_${String(n).padStart(2, "0")}`);
          return (
            <Pressable
              key={n}
              testID={`level-tile-${n}`}
              disabled={!unlocked}
              onPress={() => router.push(`/game?level=${n}&skipIntro=1`)}
              style={({ pressed }) => [
                styles.tile,
                { width: tileW, opacity: unlocked ? 1 : 0.45, transform: [{ translateY: pressed ? 2 : 0 }] },
                unlocked ? { borderColor: done ? COLORS.coinOuter : COLORS.uiBorder } : null,
              ]}
            >
              <PixelText size={18} color={unlocked ? COLORS.uiText : COLORS.uiTextDim}>
                {unlocked ? String(n) : "🔒"}
              </PixelText>
              <PixelText size={7} color={unlocked ? COLORS.uiText : COLORS.uiTextDim} style={{ textAlign: "center", marginTop: 4 }}>
                {LEVEL_NAMES[n]}
              </PixelText>
              <View style={{ height: 6 }} />
              {done ? (
                <PixelSprite sprite={COIN} pixelSize={2} />
              ) : (
                <View style={{ width: 16, height: 16, borderWidth: 2, borderColor: COLORS.uiTextDim, borderRadius: 8 }} />
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ marginBottom: 14 }}>
        <RetroButton testID="btn-back-menu" label="BACK" onPress={() => router.replace("/")} width={180} color={COLORS.uiPanel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.uiBg,
    alignItems: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingVertical: 14,
    gap: 10,
  },
  tile: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 3,
    borderColor: COLORS.uiBorder,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 6,
    margin: 4,
  },
});
