import React from "react";
import { View, StyleSheet } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import {
  PixelSprite,
  COIN,
  HEART,
  MINI_HOPPER,
} from "../game/sprites";

// HUD across all levels
export function HUD({
  memoryCount,
  level,
  health,
  maxHealth = 3,
  extra,
}: {
  memoryCount: number;
  level: number;
  health: number;
  maxHealth?: number;
  extra?: React.ReactNode;
}) {
  const hearts: React.ReactNode[] = [];
  for (let i = 0; i < maxHealth; i++) {
    hearts.push(
      <View key={i} style={{ marginRight: 4, opacity: i < health ? 1 : 0.25 }}>
        <PixelSprite sprite={HEART} pixelSize={3} />
      </View>
    );
  }

  return (
    <View style={[styles.hud, { pointerEvents: "none" as const }]} testID="game-hud">
      <View style={styles.hudLeft}>
        <View style={styles.hudPanel}>
          <PixelText size={12}>LEVEL {level}/10</PixelText>
        </View>
        <View style={[styles.hudPanel, { flexDirection: "row", alignItems: "center" }]}>
          <View style={{ marginRight: 6 }}>
            <PixelSprite sprite={COIN} pixelSize={2} />
          </View>
          <PixelText size={12} testID="memory-count">
            {memoryCount}/10
          </PixelText>
        </View>
      </View>
      <View style={styles.hudRight}>
        {extra}
        <View style={[styles.hudPanel, { flexDirection: "row", alignItems: "center", marginRight: 60 }]}>
          {hearts}
        </View>
      </View>
    </View>
  );
}

// Simple dialog bubble at the bottom middle-top of screen
export function DialogBubble({
  speaker,
  text,
  color = COLORS.uiAccent,
  onNext,
  testID,
}: {
  speaker: string;
  text: string;
  color?: string;
  onNext?: () => void;
  testID?: string;
}) {
  return (
    <View style={[styles.dialogWrap, { pointerEvents: "box-none" as const }]} testID={testID}>
      <View style={styles.dialogPanel}>
        <View style={[styles.speakerTag, { backgroundColor: color }]}>
          <PixelText size={11}>{speaker}</PixelText>
        </View>
        <View style={{ padding: 12 }}>
          <PixelText size={13} color={COLORS.uiText}>
            {text}
          </PixelText>
          {onNext ? (
            <View style={{ alignItems: "flex-end", marginTop: 6 }}>
              <PixelText size={10} color={COLORS.uiTextDim}>
                TAP TO CONTINUE
              </PixelText>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export function MiniHopper({ pixelSize = 3, style }: { pixelSize?: number; style?: any }) {
  return (
    <View style={[style, { pointerEvents: "none" as const }]}>
      <PixelSprite sprite={MINI_HOPPER} pixelSize={pixelSize} />
    </View>
  );
}

// Pixel speech bubble anchored above a character (world coordinates)
export function SpeechBubble({
  x,
  y,
  speaker,
  text,
  color = COLORS.uiAccent,
}: {
  x: number; // world x of bubble center
  y: number; // world y of the bubble bottom (character head top)
  speaker: string;
  text: string;
  color?: string;
}) {
  const W = 200;
  return (
    <View style={{ position: "absolute", left: x - W / 2, top: Math.max(2, y - 92), width: W, zIndex: 26, alignItems: "center", pointerEvents: "none" }}>
      <View style={bubbleStyles.panel}>
        <View style={[bubbleStyles.tag, { backgroundColor: color }]}>
          <PixelText size={8} color={COLORS.uiText}>{speaker}</PixelText>
        </View>
        <PixelText size={9} color="#1a1128" shadow={false} style={{ letterSpacing: 0.5 }}>
          {text}
        </PixelText>
      </View>
      <View style={bubbleStyles.tail} />
      <View style={bubbleStyles.tail2} />
    </View>
  );
}

const bubbleStyles = StyleSheet.create({
  panel: {
    backgroundColor: "#fef9ef",
    borderWidth: 3,
    borderColor: "#1a1128",
    paddingHorizontal: 8,
    paddingVertical: 6,
    width: "100%",
  },
  tag: {
    alignSelf: "flex-start",
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginBottom: 3,
    borderWidth: 2,
    borderColor: "#1a1128",
  },
  tail: {
    width: 14,
    height: 7,
    backgroundColor: "#1a1128",
  },
  tail2: {
    width: 8,
    height: 5,
    backgroundColor: "#1a1128",
    marginTop: -1,
  },
});

const styles = StyleSheet.create({
  hud: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 20,
  },
  hudLeft: {
    flexDirection: "row",
    gap: 8,
  },
  hudRight: {
    flexDirection: "row",
    gap: 8,
  },
  hudPanel: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 2,
    borderColor: COLORS.uiBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
  },
  dialogWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 60,
    alignItems: "center",
    zIndex: 30,
  },
  dialogPanel: {
    minWidth: "60%",
    maxWidth: "80%",
    backgroundColor: COLORS.uiPanel,
    borderWidth: 3,
    borderColor: COLORS.uiBorder,
  },
  speakerTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: -3,
    marginTop: -3,
    borderWidth: 2,
    borderColor: COLORS.uiText,
  },
});
