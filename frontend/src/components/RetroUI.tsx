import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { COLORS } from "../game/colors";

// Retro pixel-style text (uses default system font but with tight tracking + uppercase)
export function PixelText({
  children,
  size = 14,
  color = COLORS.uiText,
  style,
  testID,
}: {
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: any;
  testID?: string;
}) {
  return (
    <Text
      testID={testID}
      style={[
        {
          color,
          fontSize: size,
          fontWeight: "900",
          letterSpacing: 2,
          textTransform: "uppercase",
          textShadowColor: "#000",
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 0,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// Retro button with double-border pixel look
export function RetroButton({
  label,
  onPress,
  testID,
  color = COLORS.uiAccent,
  width = 200,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
  color?: string;
  width?: number;
  disabled?: boolean;
}) {
  return (
    <Pressable
      testID={testID}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          width,
          backgroundColor: disabled ? COLORS.uiTextDim : color,
          transform: [{ translateY: pressed && !disabled ? 3 : 0 }],
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      <View style={styles.btnBorder}>
        <PixelText size={16} color={COLORS.uiText}>
          {label}
        </PixelText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 54,
    borderWidth: 3,
    borderColor: COLORS.uiText,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 8,
  },
  btnBorder: {
    borderWidth: 2,
    borderColor: COLORS.uiBg,
    paddingHorizontal: 20,
    paddingVertical: 8,
    minWidth: "100%",
    alignItems: "center",
  },
});
