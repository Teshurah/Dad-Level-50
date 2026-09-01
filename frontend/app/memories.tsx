import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, COIN } from "../src/game/sprites";
import { loadProgress, MEMORIES, MemoryId, resetProgress, Progress } from "../src/game/memories";

export default function MemoriesScreen() {
  const router = useRouter();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [selected, setSelected] = useState<MemoryId | null>(null);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    loadProgress().then(setProgress);
  }, []);

  const collected = new Set(progress?.collected ?? []);
  const total = collected.size;

  const selectedMem = MEMORIES.find((m) => m.id === selected) ?? null;

  return (
    <View style={styles.container} testID="memories-screen">
      <StatusBar hidden />
      <View style={styles.header}>
        <PixelText size={20} color={COLORS.coinInner}>MEMORY VAULT</PixelText>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ marginRight: 8 }}>
            <PixelSprite sprite={COIN} pixelSize={2} />
          </View>
          <PixelText size={14}>{total}/10</PixelText>
        </View>
      </View>

      <ScrollView
        horizontal
        contentContainerStyle={{ paddingHorizontal: 20, alignItems: "center" }}
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
      >
        {MEMORIES.map((m) => {
          const unlocked = collected.has(m.id);
          const isSel = selected === m.id;
          return (
            <Pressable
              key={m.id}
              testID={`memory-card-${m.level}`}
              onPress={() => unlocked && setSelected(m.id)}
              style={[
                styles.card,
                {
                  borderColor: isSel ? COLORS.coinInner : unlocked ? COLORS.uiBorder : COLORS.uiTextDim,
                  backgroundColor: unlocked ? COLORS.uiPanel : COLORS.uiBg,
                  opacity: unlocked ? 1 : 0.55,
                },
              ]}
            >
              <PixelText size={10} color={COLORS.uiTextDim}>LVL {m.level}</PixelText>
              <View style={{ marginVertical: 6 }}>
                {unlocked ? <PixelSprite sprite={COIN} pixelSize={3} /> : <View style={{ width: 24, height: 24, backgroundColor: COLORS.uiTextDim }} />}
              </View>
              <PixelText size={9} color={unlocked ? COLORS.uiText : COLORS.uiTextDim}>
                {unlocked ? m.title : "???"}
              </PixelText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.detailWrap}>
        {selectedMem && collected.has(selectedMem.id) ? (
          <View style={styles.detailPanel} testID="memory-detail">
            <PixelText size={14} color={COLORS.coinInner}>{selectedMem.title}</PixelText>
            <View style={{ height: 8 }} />
            <PixelText size={10} style={{ textTransform: "none" as any, letterSpacing: 1 }}>
              {selectedMem.message}
            </PixelText>
            <View style={{ height: 8 }} />
            <PixelText size={9} color={COLORS.uiTextDim}>
              — LEVEL {selectedMem.level} MEMORY —
            </PixelText>
          </View>
        ) : (
          <PixelText size={11} color={COLORS.uiTextDim}>
            {total === 0 ? "PLAY THE GAME TO UNLOCK MEMORIES" : "TAP A UNLOCKED COIN TO VIEW"}
          </PixelText>
        )}
      </View>

      <View style={styles.footer}>
        {total >= 10 ? (
          <View style={{ alignItems: "center", marginBottom: 6 }}>
            <PixelText size={12} color={COLORS.coinInner}>THANK YOU FOR BEING OUR PLAYER 1</PixelText>
            <PixelText size={12} color={COLORS.coinInner}>HAPPY 50TH BIRTHDAY</PixelText>
          </View>
        ) : null}
        <View style={{ flexDirection: "row" }}>
          <RetroButton testID="btn-back-menu" label="MENU" onPress={() => router.replace("/")} width={160} color={COLORS.uiAccent} />
          <View style={{ width: 12 }} />
          <RetroButton
            testID="btn-reset-progress"
            label="RESET"
            onPress={async () => {
              const p = await resetProgress();
              setProgress(p);
              setSelected(null);
            }}
            width={140}
            color={COLORS.uiDanger}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.uiBg, paddingTop: 14, paddingBottom: 14 },
  header: {
    paddingHorizontal: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  card: {
    width: 110,
    height: 130,
    borderWidth: 3,
    padding: 8,
    marginHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  detailWrap: {
    flex: 1,
    paddingHorizontal: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  detailPanel: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 3,
    borderColor: COLORS.uiBorder,
    padding: 16,
    maxWidth: 560,
    width: "100%",
  },
  footer: {
    alignItems: "center",
    paddingBottom: 6,
  },
});
