import React, { useEffect, useState } from "react";
import { View, Image, StyleSheet, Pressable, Dimensions } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, COIN } from "../src/game/sprites";
import { WORLD } from "../src/game/world-assets";
import { CharacterSprite } from "../src/components/CharacterSprite";
import { initAudio, playMusic, isMuted, setMuted } from "../src/game/audio";
import { loadProgress, Progress } from "../src/game/memories";

export default function MainMenu() {
  const router = useRouter();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [tick, setTick] = useState(0);
  const [muted, setMutedState] = useState(isMuted());

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    initAudio().then(() => {
      setMutedState(isMuted());
      playMusic("main");
    });
    const iv = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(iv);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadProgress().then(setProgress);
    }, [])
  );

  const { width, height } = Dimensions.get("window");
  const memoryCount = progress?.collected.length ?? 0;
  const hasProgress = memoryCount > 0 && !progress?.completed;
  const isCompleted = !!progress?.completed;

  return (
    <View style={styles.container} testID="main-menu">
      <StatusBar hidden />

      {/* Starry sky background */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.skyNight }]} />
      {Array.from({ length: 30 }).map((_, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: (i * 47) % width,
            top: (i * 73) % (height * 0.7),
            width: 3,
            height: 3,
            backgroundColor: i % 3 === 0 ? COLORS.coinInner : COLORS.uiText,
            opacity: (tick + i) % 4 === 0 ? 0.4 : 1,
          }}
        />
      ))}

      {/* Ground horizon */}
      <View style={{ position: "absolute", left: 0, right: 0, top: height * 0.62, height: 4, backgroundColor: COLORS.grassTop }} />
      <View style={{ position: "absolute", left: 0, right: 0, top: height * 0.62 + 4, bottom: 0, backgroundColor: COLORS.grass }} />

      {/* Big grasshopper watching from the right */}
      <View style={{ position: "absolute", right: 30, top: height * 0.24, opacity: 0.92 }}>
        <Image source={WORLD.villain} style={{ width: 150, height: 105, transform: [{ scaleX: -1 }, { translateY: Math.sin(tick / 2) * 3 }] }} resizeMode="contain" />
      </View>

      {/* Family lineup on the left */}
      <View style={{ position: "absolute", left: 30, bottom: height * 0.05, flexDirection: "row", alignItems: "flex-end" }}>
        <View style={{ marginHorizontal: 4, transform: [{ translateY: Math.sin(tick / 2) * 3 }] }}>
          <CharacterSprite who="dad" tick={tick * 8} scale={1.2} />
        </View>
        <View style={{ marginHorizontal: 4 }}>
          <CharacterSprite who="mum" tick={tick * 8} flip />
        </View>
        <View style={{ marginHorizontal: 4 }}>
          <CharacterSprite who="tesh" tick={tick * 8} />
        </View>
        <View style={{ marginHorizontal: 4 }}>
          <CharacterSprite who="jd" tick={tick * 8} flip />
        </View>
      </View>

      {/* Title */}
      <View style={{ position: "absolute", top: 30, left: 0, right: 0, alignItems: "center" }}>
        <View style={styles.titleBox}>
          <PixelText size={26} color={COLORS.coinInner}>DAD'S</PixelText>
          <PixelText size={40} color={COLORS.uiAccent}>LEVEL 50</PixelText>
          <View style={{ height: 4 }} />
          <PixelText size={10} color={COLORS.uiTextDim}>A BIRTHDAY ADVENTURE</PixelText>
        </View>
      </View>

      {/* Progress badge */}
      <View style={{ position: "absolute", top: 22, right: 22, flexDirection: "row", alignItems: "center", backgroundColor: COLORS.uiPanel, borderWidth: 2, borderColor: COLORS.uiBorder, padding: 8 }}>
        <View style={{ marginRight: 6 }}>
          <PixelSprite sprite={COIN} pixelSize={2} />
        </View>
        <PixelText size={12} testID="menu-memory-count">{memoryCount}/10</PixelText>
      </View>

      {/* Buttons */}
      <View style={styles.menuBtns}>
        <RetroButton
          testID="btn-start-game"
          label={isCompleted ? "PLAY AGAIN" : hasProgress ? "CONTINUE" : "START GAME"}
          onPress={() => router.push({ pathname: "/game", params: hasProgress ? { level: String(progress?.highestLevel ?? 1), skipIntro: "1" } : {} })}
          width={230}
          color={COLORS.uiSuccess}
        />
        {hasProgress ? (
          <RetroButton
            testID="btn-new-game"
            label="NEW GAME"
            onPress={() => router.push({ pathname: "/game", params: {} })}
            width={230}
            color={COLORS.uiAccent}
          />
        ) : null}
        <RetroButton
          testID="btn-level-select"
          label="LEVEL SELECT"
          onPress={() => router.push("/levels")}
          width={230}
          color={COLORS.uiAccent}
        />
        <RetroButton
          testID="btn-memories"
          label="MEMORIES"
          onPress={() => router.push("/memories")}
          width={230}
          color={COLORS.uiAccent}
        />
        <RetroButton
          testID="btn-how-to-play"
          label="HOW TO PLAY"
          onPress={() => router.push("/howtoplay")}
          width={230}
          color={COLORS.uiPanel}
        />
        <RetroButton
          testID="btn-sound-toggle"
          label={muted ? "SOUND: OFF" : "SOUND: ON"}
          onPress={() => {
            const m = !muted;
            setMutedState(m);
            setMuted(m);
          }}
          width={230}
          color={COLORS.uiPanel}
        />
      </View>

      {/* Footer */}
      <View style={{ position: "absolute", bottom: 6, left: 0, right: 0, alignItems: "center" }}>
        <PixelText size={9} color={COLORS.uiTextDim}>[ADD FAMILY MEMORY HERE - a message from the family]</PixelText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.skyNight,
    overflow: "hidden",
  },
  titleBox: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderWidth: 3,
    borderColor: COLORS.uiBorder,
    backgroundColor: "rgba(15,10,30,0.8)",
  },
  menuBtns: {
    position: "absolute",
    right: 40,
    top: "18%",
    width: 480,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    columnGap: 10,
  },
});
