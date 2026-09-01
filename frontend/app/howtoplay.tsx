import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/game/colors";
import { PixelText, RetroButton } from "../src/components/RetroUI";
import { PixelSprite, DAD_IDLE } from "../src/game/sprites";

export default function HowToPlayScreen() {
  const router = useRouter();
  return (
    <View style={styles.container} testID="how-to-play-screen">
      <StatusBar hidden />
      <View style={styles.header}>
        <PixelText size={20} color={COLORS.coinInner}>HOW TO PLAY</PixelText>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Row label="JOYSTICK" desc="Drag the stick to walk Dad in any direction — up, down, left, right." />
        <Row label="INT" desc="Talk to family members and open treasure chests." />
        <Row label="ATK" desc="Attack — squish slimes and punch bosses up close." />
        <Row label="GOAL" desc="Explore each area, collect the Memory Coin, then reach the door or portal." />
        <Row label="RACE" desc="Level 3 — steer with the joystick, boost with BST, dodge cars." />
        <Row label="FIGHT" desc="Level 5 & 10 — get close, strike with ATK, dodge rings and orbs." />
        <Row label="LEVEL 50" desc="Beat all 10 levels to see the ending. Progress saves automatically." />
      </ScrollView>
      <View style={{ alignItems: "center", paddingBottom: 12 }}>
        <RetroButton testID="btn-back-menu" label="BACK" onPress={() => router.replace("/")} width={200} />
      </View>
    </View>
  );
}

function Row({ label, desc }: { label: string; desc: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowKey}>
        <PixelText size={12} color={COLORS.coinInner}>{label}</PixelText>
      </View>
      <View style={{ flex: 1 }}>
        <PixelText size={11} color={COLORS.uiText} style={{ letterSpacing: 1 }}>{desc}</PixelText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.uiBg, paddingTop: 14 },
  header: { alignItems: "center", marginBottom: 12 },
  body: { paddingHorizontal: 30, paddingBottom: 20 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.uiPanel,
    padding: 10,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: COLORS.uiBorder,
  },
  rowKey: {
    width: 110,
    marginRight: 12,
  },
});
