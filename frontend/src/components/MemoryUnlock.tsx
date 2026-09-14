import React from "react";
import { View, Image, StyleSheet, useWindowDimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText, RetroButton } from "./RetroUI";
import { PixelSprite, COIN } from "../game/sprites";
import { MEMORIES } from "../game/memories";

// Special "MEMORY UNLOCKED" moment shown the instant a Memory Coin is collected.
export function MemoryUnlock({ level, onContinue }: { level: number; onContinue: () => void }) {
  const { width, height } = useWindowDimensions();
  const mem = MEMORIES.find((m) => m.level === level);
  const num = String(level).padStart(2, "0");
  return (
    <View style={styles.overlay} testID="memory-unlock">
      <View style={[styles.panel, { width: Math.min(width * 0.86, 620), maxHeight: height * 0.96 }]}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <PixelSprite sprite={COIN} pixelSize={3} />
          <PixelText size={13} color={COLORS.coinInner} style={{ marginLeft: 10 }}>
            MEMORY COIN {num} UNLOCKED!
          </PixelText>
        </View>
        <View style={styles.divider} />
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {mem?.photo ? <Image source={mem.photo} style={styles.photo} resizeMode="cover" /> : null}
          <View style={{ flex: 1, marginLeft: mem?.photo ? 12 : 0 }}>
            <PixelText size={12} color={COLORS.uiText}>{mem?.title ?? "MEMORY"}</PixelText>
            <PixelText
              size={9}
              color={COLORS.uiText}
              style={{ textTransform: "none" as any, letterSpacing: 0.5, marginTop: 6 }}
            >
              {mem?.message ?? ""}
            </PixelText>
          </View>
        </View>
        <View style={{ marginTop: 10, alignItems: "center" }}>
          <RetroButton testID="btn-memory-continue" label="CONTINUE" onPress={onContinue} color={COLORS.uiSuccess} width={200} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10,6,20,0.88)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 60,
  },
  panel: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 4,
    borderColor: COLORS.coinOuter,
    padding: 14,
  },
  divider: { alignSelf: "stretch", height: 3, backgroundColor: COLORS.coinOuter, marginVertical: 8, opacity: 0.5 },
  photo: { width: 150, height: 110, borderWidth: 3, borderColor: COLORS.coinOuter },
});
