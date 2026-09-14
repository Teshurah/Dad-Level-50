import React, { useEffect, useState } from "react";
import { View, Image, StyleSheet, Pressable, useWindowDimensions, Modal } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, COIN } from "../src/game/sprites";
import { loadProgress, resetProgress, Progress } from "../src/game/memories";
import { WORLD } from "../src/game/world-assets";
import { initAudio, playMusic, isMuted, setMuted } from "../src/game/audio";

export default function MainMenu() {
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [tick, setTick] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    initAudio().then(() => {
      setMutedState(isMuted());
      playMusic("main");
    });
    const iv = setInterval(() => setTick((t) => t + 1), 90);
    return () => clearInterval(iv);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadProgress().then(setProgress);
    }, [])
  );

  const hasProgress = (progress?.collected.length ?? 0) > 0 || (progress?.highestLevel ?? 1) > 1;

  const go = (path: string) => {
    setMenuOpen(false);
    setConfirmReset(false);
    router.push(path as any);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setConfirmReset(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Image source={WORLD.titleBg} style={{ position: "absolute", width, height }} resizeMode="cover" />

      {/* subtle vignette at the bottom so buttons read clearly over the art */}
      <View style={styles.bottomShade} pointerEvents="none" />

      {/* coin progress chip — top right */}
      {progress ? (
        <View style={styles.coinChip}>
          <PixelSprite sprite={COIN} pixelSize={1.4} />
          <PixelText size={10} color="#ffe066" style={{ marginLeft: 6 }}>
            {progress.collected.length}/10
          </PixelText>
        </View>
      ) : null}

      {/* main actions — bottom center, clean */}
      <View style={styles.actions}>
        <View style={styles.actionRow}>
          <View style={{ transform: [{ translateY: Math.sin(tick / 6) * 3 }] }}>
            <RetroButton
              testID="btn-start-game"
              label={hasProgress ? "CONTINUE" : "START GAME"}
              onPress={() => router.push("/game")}
              width={230}
              color={COLORS.uiSuccess}
            />
          </View>
          <RetroButton testID="btn-options" label="OPTIONS" onPress={() => setMenuOpen(true)} width={180} color={COLORS.uiPanel} />
        </View>
        <PixelText size={7} color="rgba(255,255,255,0.75)" style={{ marginTop: 2 }}>
          © 2026 FAMILY GAMES · MADE WITH ♥ FOR DAD
        </PixelText>
      </View>

      {/* Options modal */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={closeMenu}>
        <Pressable style={styles.modalBg} onPress={closeMenu}>
          <Pressable style={styles.modalPanel} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <PixelText size={13} color={COLORS.coinInner}>OPTIONS</PixelText>
              <Pressable testID="btn-close-options" onPress={closeMenu} style={styles.closeBtn}>
                <PixelText size={11} color="#fff">X</PixelText>
              </Pressable>
            </View>
            <View style={styles.divider} />
            <View style={styles.grid}>
              <RetroButton testID="btn-level-select" label="LEVEL SELECT" onPress={() => go("/levels")} width={215} color={COLORS.uiAccent} />
              <RetroButton testID="btn-memories" label="MEMORIES" onPress={() => go("/memories")} width={215} color={COLORS.uiAccent} />
              <RetroButton testID="btn-how-to-play" label="HOW TO PLAY" onPress={() => go("/howtoplay")} width={215} color={COLORS.uiPanel} />
              <RetroButton
                testID="btn-sound-toggle"
                label={muted ? "SOUND: OFF" : "SOUND: ON"}
                onPress={() => {
                  const m = !muted;
                  setMutedState(m);
                  setMuted(m);
                }}
                width={215}
                color={COLORS.uiPanel}
              />
              <RetroButton
                testID="btn-reset-save"
                label={confirmReset ? "ARE YOU SURE?" : "RESET SAVE"}
                onPress={async () => {
                  if (!confirmReset) {
                    setConfirmReset(true);
                    return;
                  }
                  const fresh = await resetProgress();
                  setProgress(fresh);
                  setConfirmReset(false);
                  setMenuOpen(false);
                }}
                width={215}
                color={confirmReset ? "#a33" : COLORS.uiPanel}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0a1e" },
  bottomShade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 150,
    backgroundColor: "rgba(0,0,0,0.28)",
  },
  coinChip: {
    position: "absolute",
    top: 14,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15,10,30,0.8)",
    borderWidth: 2,
    borderColor: "#f4c430",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actions: { position: "absolute", bottom: 12, alignSelf: "center", alignItems: "center" },
  actionRow: { flexDirection: "row", alignItems: "center", columnGap: 16 },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.65)", alignItems: "center", justifyContent: "center" },
  modalPanel: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 4,
    borderColor: COLORS.uiBorder,
    paddingHorizontal: 20,
    paddingBottom: 18,
    paddingTop: 12,
    alignItems: "center",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    alignSelf: "stretch",
    marginBottom: 8,
  },
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderWidth: 2,
    borderColor: COLORS.uiBorder,
    marginLeft: 24,
  },
  divider: { alignSelf: "stretch", height: 3, backgroundColor: COLORS.uiBorder, marginBottom: 8 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: 14,
    maxWidth: 500,
  },
});
