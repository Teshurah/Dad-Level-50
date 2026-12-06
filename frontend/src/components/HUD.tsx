import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import {
  PixelSprite,
  COIN,
  HEART,
  MINI_HOPPER,
} from "../game/sprites";

// HUD across all levels — compact, safe-area aware
export function HUD({
  memoryCount,
  level,
  health,
  maxHealth = 3,
  extra,
  onQuit,
}: {
  memoryCount: number;
  level: number;
  health: number;
  maxHealth?: number;
  extra?: React.ReactNode;
  onQuit?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const hearts: React.ReactNode[] = [];
  for (let i = 0; i < maxHealth; i++) {
    hearts.push(
      <View key={i} style={{ marginRight: 4, opacity: i < health ? 1 : 0.25 }}>
        <PixelSprite sprite={HEART} pixelSize={3} />
      </View>
    );
  }

  return (
    <View
      style={[styles.hud, { top: 8 + insets.top, left: 8 + insets.left, right: 8 + insets.right }]}
      pointerEvents="box-none"
      testID="game-hud"
    >
      {/* top-left: level + coin progress in one compact panel */}
      <View style={[styles.hudPanel, styles.row]} pointerEvents="none">
        <PixelText size={11}>LV {level}/10</PixelText>
        <View style={styles.sep} />
        <View style={{ marginRight: 4 }}>
          <PixelSprite sprite={COIN} pixelSize={2} />
        </View>
        <PixelText size={11} testID="memory-count">
          {memoryCount}/10
        </PixelText>
      </View>
      {/* top-right: extras (timer/notes), hearts, menu */}
      <View style={styles.hudRight} pointerEvents="box-none">
        <View style={styles.row} pointerEvents="none">{extra}</View>
        <View style={[styles.hudPanel, styles.row]} pointerEvents="none">
          {hearts}
        </View>
        {onQuit ? (
          <Pressable onPress={onQuit} testID="btn-exit-level" style={styles.menuBtn}>
            <PixelText size={10}>MENU</PixelText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// Compact dialog bubble with a typewriter reveal; tap to reveal instantly / advance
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
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(0);
    const iv = setInterval(() => {
      setShown((s) => {
        if (s + 2 >= text.length) {
          clearInterval(iv);
          return text.length;
        }
        return s + 2;
      });
    }, 22);
    return () => clearInterval(iv);
  }, [text]);
  const full = shown >= text.length;
  const onPress = () => {
    if (!full) setShown(text.length);
    else if (onNext) onNext();
  };
  return (
    <View style={styles.dialogWrap} pointerEvents="box-none" testID={testID}>
      <Pressable style={styles.dialogPanel} onPress={onPress}>
        <View style={[styles.speakerTag, { backgroundColor: color }]}>
          <PixelText size={10}>{speaker}</PixelText>
        </View>
        <View style={{ paddingHorizontal: 10, paddingVertical: 8 }}>
          {/* invisible full text reserves the final layout so typing doesn't jump */}
          <PixelText size={11} style={{ opacity: 0 }}>
            {text}
          </PixelText>
          <View style={StyleSheet.absoluteFill}>
            <View style={{ paddingHorizontal: 10, paddingVertical: 8 }}>
              <PixelText size={11} color={COLORS.uiText}>
                {text.slice(0, shown)}
              </PixelText>
            </View>
          </View>
          {onNext && full ? (
            <View style={{ alignItems: "flex-end", marginTop: 4 }}>
              <PixelText size={9} color={COLORS.uiTextDim}>
                TAP TO CONTINUE
              </PixelText>
            </View>
          ) : null}
        </View>
      </Pressable>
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
    <View style={{ position: "absolute", left: x - W / 2, top: Math.max(2, y - 92), width: W, zIndex: 32, alignItems: "center", pointerEvents: "none" }}>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    zIndex: 20,
  },
  row: { flexDirection: "row", alignItems: "center" },
  sep: { width: 2, height: 14, backgroundColor: COLORS.uiBorder, marginHorizontal: 8 },
  hudRight: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  hudPanel: {
    backgroundColor: "rgba(26,17,40,0.82)",
    borderWidth: 2,
    borderColor: COLORS.uiBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
  },
  menuBtn: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 2,
    borderColor: COLORS.uiText,
    paddingHorizontal: 12,
    minHeight: 44,
    minWidth: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  dialogWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 52,
    alignItems: "center",
    zIndex: 30,
  },
  dialogPanel: {
    maxWidth: "64%",
    minWidth: 260,
    backgroundColor: "rgba(26,17,40,0.94)",
    borderWidth: 3,
    borderColor: COLORS.uiBorder,
  },
  speakerTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: -3,
    marginTop: -3,
    borderWidth: 2,
    borderColor: COLORS.uiText,
  },
});
