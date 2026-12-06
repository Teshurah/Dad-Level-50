import React, { useEffect, useState } from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { CharacterSprite, CharWho } from "./CharacterSprite";

const DURATION = 5000;
const RUNNERS: CharWho[] = ["dad", "tesh", "jd", "mum"];

// Classic pre-level loading screen: the family runs along the bar as it fills green.
export function LoadingScreen({ level, name, onDone }: { level: number; name: string; onDone: () => void }) {
  const { width } = useWindowDimensions();
  const [t, setT] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const iv = setInterval(() => {
      const el = Date.now() - start;
      setT(Math.min(1, el / DURATION));
      setTick(Math.floor(el / 90));
      if (el >= DURATION) {
        clearInterval(iv);
        onDone();
      }
    }, 45);
    return () => clearInterval(iv);
  }, []); // eslint-disable-line

  const barW = Math.min(width * 0.62, 480);
  const dots = ".".repeat(1 + (Math.floor(t * (DURATION / 420)) % 3));

  return (
    <View style={styles.container} testID="loading-screen">
      <PixelText size={18} color={COLORS.coinInner}>LEVEL {level}</PixelText>
      <PixelText size={11} color={COLORS.uiText} style={{ marginTop: 8, marginBottom: 34 }}>{name}</PixelText>

      {/* runners above the bar */}
      <View style={{ width: barW, height: 64 }}>
        {RUNNERS.map((who, i) => {
          const lead = t * (barW - 30);
          const x = Math.max(0, lead - i * 26);
          return (
            <View key={who} style={{ position: "absolute", left: x, bottom: 0 }}>
              <CharacterSprite who={who} moving tick={tick + i * 2} />
            </View>
          );
        })}
      </View>

      {/* the bar */}
      <View style={[styles.bar, { width: barW }]}>
        <View style={[styles.fill, { width: `${Math.round(t * 100)}%` }]} />
      </View>

      <PixelText size={11} color={COLORS.uiText} style={{ marginTop: 14 }} testID="loading-dots">
        LOADING{dots}
      </PixelText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0f0a1e",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 85,
  },
  bar: {
    height: 22,
    borderWidth: 3,
    borderColor: COLORS.coinOuter,
    backgroundColor: "rgba(26,17,40,0.9)",
  },
  fill: { height: "100%", backgroundColor: "#3fae4a" },
});
