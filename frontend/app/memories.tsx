import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, COIN } from "../src/game/sprites";
import { loadProgress, MEMORIES, MemoryId, resetProgress, Progress } from "../src/game/memories";
import { VideoScene } from "../src/components/VideoScene";

const FAMILY_VIDEO = "https://customer-assets-gfyr7b9c.emergentagent.net/job_memory-coins-game/artifacts/21cc3c93893c7b33_WhatsApp%20Video%202026-12-02%20at%2022.39.00.mp4";

const POEM_LINES = [
  "These years have gone by so fast,",
  "Before we knew it, childhood had passed.",
  "From learning to ride a bike,",
  "To tucking us in every night.",
  "All the ice cream trips,",
  "And all your gaming tips.",
  "Every music lesson,",
  "And every little conversation.",
  "All the spoils we'd get,",
  "And the love for our pets.",
  "From our little tea parties,",
  "To watching Barney.",
  "From reruns of Shrek,",
  "To my very first paycheck.",
  "Through every stage, through thick and thin,",
  "You've always been there, through it all.",
  "Thank you, Dad, for being you,",
  "For all you've said and all you do.",
  "For every memory, big and small,",
  "Thank you, Dad, for it all.",
];

export default function MemoriesScreen() {
  const router = useRouter();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [selected, setSelected] = useState<MemoryId | null>(null);
  const [special, setSpecial] = useState<"poem" | "video" | null>(null);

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
        {/* Final gifts — only unlock once all 10 Memory Coins are collected */}
        {(["poem", "video"] as const).map((kind) => {
          const unlocked = total >= 10;
          return (
            <Pressable
              key={kind}
              testID={`gift-card-${kind}`}
              onPress={() => unlocked && setSpecial(kind)}
              style={[
                styles.card,
                {
                  borderColor: unlocked ? COLORS.coinOuter : COLORS.uiTextDim,
                  backgroundColor: unlocked ? "#3a2c14" : COLORS.uiBg,
                  opacity: unlocked ? 1 : 0.55,
                },
              ]}
            >
              <PixelText size={10} color={COLORS.coinInner}>GIFT</PixelText>
              <View style={{ marginVertical: 6 }}>
                <PixelText size={18}>{unlocked ? (kind === "poem" ? "📜" : "🎬") : "🔒"}</PixelText>
              </View>
              <PixelText size={9} color={unlocked ? COLORS.coinInner : COLORS.uiTextDim}>
                {unlocked ? (kind === "poem" ? "THESE YEARS" : "FAMILY VIDEO") : "FINISH THE GAME"}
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
            {total === 0 ? "PLAY THE GAME TO UNLOCK MEMORIES" : "TAP AN UNLOCKED COIN TO VIEW"}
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

      {/* Poem — ancient scroll */}
      {special === "poem" ? (
        <View style={styles.overlay} testID="poem-scroll">
          <View style={styles.scrollRollTop} />
          <View style={styles.scrollBody}>
            <ScrollView contentContainerStyle={{ alignItems: "center", paddingVertical: 16, paddingHorizontal: 24 }}>
              <PixelText size={16} color="#4a2c1a" shadow={false}>THESE YEARS</PixelText>
              <View style={{ height: 12 }} />
              {POEM_LINES.map((l, i) => (
                <PixelText key={i} size={10} color="#4a2c1a" shadow={false} style={{ textTransform: "none", letterSpacing: 0.5, marginBottom: 7, textAlign: "center" } as any}>
                  {l}
                </PixelText>
              ))}
              <View style={{ height: 10 }} />
              <PixelText size={9} color="#6b3f2a" shadow={false}>— HAPPY 50TH, DAD ❤ —</PixelText>
            </ScrollView>
          </View>
          <View style={styles.scrollRollBottom} />
          <View style={{ marginTop: 10 }}>
            <RetroButton testID="btn-close-poem" label="CLOSE" onPress={() => setSpecial(null)} width={160} color={COLORS.uiAccent} />
          </View>
        </View>
      ) : null}

      {/* Family video */}
      {special === "video" ? (
        <VideoScene sources={[FAMILY_VIDEO]} onDone={() => setSpecial(null)} testID="family-video" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.uiBg, paddingTop: 14, paddingBottom: 14 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,6,20,0.92)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 60,
    paddingVertical: 12,
  },
  scrollBody: {
    width: "72%",
    maxWidth: 560,
    flex: 1,
    backgroundColor: "#e8d5a3",
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderColor: "#b08d57",
  },
  scrollRollTop: {
    width: "78%",
    maxWidth: 600,
    height: 18,
    backgroundColor: "#c9a86b",
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#8b5a2b",
  },
  scrollRollBottom: {
    width: "78%",
    maxWidth: 600,
    height: 18,
    backgroundColor: "#c9a86b",
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#8b5a2b",
  },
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
