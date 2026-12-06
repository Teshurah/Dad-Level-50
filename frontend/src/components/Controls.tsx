import React, { useRef, useState } from "react";
import { View, Pressable, StyleSheet, PanResponder } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";

export interface ControlButton {
  label: string;
  onPress: () => void;
  color?: string;
  testID?: string;
  active?: boolean; // dims the button when the action isn't currently possible
}

interface GameControlsProps {
  moveRef: React.MutableRefObject<{ x: number; y: number }>;
  buttons?: ControlButton[];
}

const RADIUS = 52;
const KNOB = 46;

export function GameControls({ moveRef, buttons = [] }: GameControlsProps) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const insets = useSafeAreaInsets();

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        // allow instant direction on touch-down using locationX/Y relative to base center
        const { locationX, locationY } = evt.nativeEvent;
        const dx = locationX - (RADIUS + 14);
        const dy = locationY - (RADIUS + 14);
        applyVec(dx, dy);
      },
      onPanResponderMove: (_evt, g) => {
        applyVec(g.dx, g.dy);
      },
      onPanResponderRelease: () => reset(),
      onPanResponderTerminate: () => reset(),
    })
  ).current;

  function applyVec(dx: number, dy: number) {
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    const nx = dx / RADIUS;
    const ny = dy / RADIUS;
    const mag = Math.hypot(nx, ny);
    moveRef.current = mag < 0.18 ? { x: 0, y: 0 } : { x: nx, y: ny };
  }

  function reset() {
    setKnob({ x: 0, y: 0 });
    moveRef.current = { x: 0, y: 0 };
  }

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: "box-none" as const }]}>
      {/* Joystick */}
      <View style={[styles.joyWrap, { left: 16 + insets.left, bottom: 14 + insets.bottom }]} {...pan.panHandlers} testID="joystick">
        <View style={styles.joyBase}>
          {/* cross hint */}
          <View style={[styles.joyHint, { top: 8 }]}>
            <PixelText size={10} color={COLORS.uiTextDim}>▲</PixelText>
          </View>
          <View style={[styles.joyHint, { bottom: 8 }]}>
            <PixelText size={10} color={COLORS.uiTextDim}>▼</PixelText>
          </View>
          <View style={[styles.joyHint, { left: 10, top: RADIUS + 14 - 8 }]}>
            <PixelText size={10} color={COLORS.uiTextDim}>◀</PixelText>
          </View>
          <View style={[styles.joyHint, { right: 10, top: RADIUS + 14 - 8 }]}>
            <PixelText size={10} color={COLORS.uiTextDim}>▶</PixelText>
          </View>
          <View
            style={[
              styles.joyKnob,
              { transform: [{ translateX: knob.x }, { translateY: knob.y }] },
            ]}
          />
        </View>
      </View>

      {/* Action buttons */}
      <View style={[styles.btnCluster, { right: 16 + insets.right, bottom: 20 + insets.bottom, pointerEvents: "box-none" as const }]}>
        {buttons.map((b, i) => {
          const active = b.active !== false;
          return (
            <Pressable
              key={i}
              testID={b.testID}
              onPress={b.onPress}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: active ? b.color ?? COLORS.uiDanger : "rgba(60,54,80,0.85)",
                  borderColor: active ? COLORS.uiText : COLORS.uiTextDim,
                  transform: [{ translateY: pressed ? 3 : 0 }],
                  opacity: pressed ? 0.85 : active ? 0.95 : 0.55,
                },
              ]}
            >
              <PixelText size={b.label.length > 4 ? 9 : 16} color={active ? COLORS.uiText : COLORS.uiTextDim}>
                {b.label}
              </PixelText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  joyWrap: {
    position: "absolute",
    width: (RADIUS + 14) * 2,
    height: (RADIUS + 14) * 2,
    zIndex: 50,
  },
  joyBase: {
    width: (RADIUS + 14) * 2,
    height: (RADIUS + 14) * 2,
    borderRadius: RADIUS + 14,
    backgroundColor: "rgba(15,10,30,0.55)",
    borderWidth: 3,
    borderColor: COLORS.uiBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  joyKnob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: COLORS.uiAccent,
    borderWidth: 3,
    borderColor: COLORS.uiText,
  },
  joyHint: {
    position: "absolute",
    alignSelf: "center",
  },
  btnCluster: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "flex-end",
    zIndex: 50,
  },
  actionBtn: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 3,
    borderColor: COLORS.uiText,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 14,
  },
});
