import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, Dimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText, RetroButton } from "./RetroUI";
import { Image } from "react-native";
import { PixelSprite, COIN } from "../game/sprites";
import { CharacterSprite, CHAR_SIZES, CharWho } from "./CharacterSprite";
import { WORLD } from "../game/world-assets";
import { MEMORIES } from "../game/memories";
import { playSfx } from "../game/audio";

const SCRIPT: {
  bg?: [string, string];
  text: string;
  speaker?: string;
  color?: string;
  who?: CharWho | "hopper";
  showFamily?: boolean;
  showTV?: boolean;
  showHopper?: boolean;
  flash?: boolean;
}[] = [
  { bg: [COLORS.skyDusk, "#ffd6a5"], text: "It's Dad's 50th birthday. The whole family is together in the living room.", showFamily: true, showTV: true },
  { bg: [COLORS.skyDusk, "#ffd6a5"], text: "Dad opens his last present — a mysterious old retro game cartridge.", showFamily: true, showTV: true },
  { bg: [COLORS.uiPanel, COLORS.skyNight], text: "We plug it in. The TV glitches. The screen flashes...", showTV: true, flash: true },
  { bg: [COLORS.skyNight, COLORS.uiBg], text: "PLAYER ONE HAS BEEN CHOSEN.", speaker: "???", color: COLORS.uiDanger, showTV: true },
  { bg: [COLORS.skyNight, COLORS.uiBg], text: "The TV pulls us in... all four of us are sucked into the game world!", showFamily: true },
  { bg: [COLORS.skyNight, COLORS.grass], text: "A giant grasshopper appears. He calls himself THE TIME KEEPER.", showHopper: true },
  { bg: [COLORS.skyNight, COLORS.grass], text: "Dad, you are PLAYER 1. Complete 10 levels. Collect 10 Memory Coins. Reach LEVEL 50 to escape.", speaker: "TIME KEEPER", color: COLORS.grassHopper, who: "hopper", showHopper: true },
  { bg: [COLORS.skyDay, "#a3d9ff"], text: "Ready, Dad? We're INSIDE a game. This is going to be AWESOME — let's win this thing!", speaker: "TESH", color: COLORS.teshShirt, who: "tesh", showFamily: true },
];

// Speaker bust shown beside the dialog text — only the top half of the character
function SpeakerBust({ who }: { who: CharWho | "hopper" }) {
  if (who === "hopper") {
    return (
      <View style={styles.bust}>
        <Image source={WORLD.villain} style={{ width: 92, height: 66, marginBottom: -30 }} resizeMode="cover" />
      </View>
    );
  }
  const { w } = CHAR_SIZES[who];
  const scale = 1.6;
  return (
    <View style={[styles.bust, { width: w * scale + 16 }]}>
      <CharacterSprite who={who} scale={scale} />
    </View>
  );
}

export function IntroCutscene({ onDone }: { onDone: () => void }) {
  const { width, height } = Dimensions.get("window");
  const [i, setI] = useState(0);
  const scene = SCRIPT[i];

  const next = () => {
    playSfx("dialog");
    if (i < SCRIPT.length - 1) setI(i + 1);
    else onDone();
  };

  return (
    <Pressable style={styles.container} onPress={next} testID="intro-cutscene">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: scene.bg?.[0] ?? COLORS.uiBg }]} />
      <View style={{ position: "absolute", top: height * 0.4, left: 0, right: 0, bottom: 0, backgroundColor: scene.bg?.[1] ?? COLORS.uiBg }} />

      {scene.flash ? <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.uiText, opacity: 0.4 }]} /> : null}

      {/* TV in the room */}
      {scene.showTV ? (
        <View style={{ position: "absolute", left: width / 2 - 90, top: height * 0.28 }}>
          <View style={{ width: 180, height: 120, backgroundColor: COLORS.uiPanel, borderWidth: 6, borderColor: "#3a2517" }}>
            <View style={{ flex: 1, backgroundColor: scene.flash ? COLORS.uiText : COLORS.skyNight, margin: 4, alignItems: "center", justifyContent: "center" }}>
              <PixelText size={14} color={COLORS.coinInner}>DAD'S LVL 50</PixelText>
            </View>
          </View>
          <View style={{ width: 200, height: 8, backgroundColor: "#3a2517", marginLeft: -10 }} />
        </View>
      ) : null}

      {/* Family lineup */}
      {i <= 1 ? (
        <Image source={WORLD.loungeBg} style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, width: width, height: height, opacity: 0.55 }} resizeMode="cover" />
      ) : null}
      {scene.showFamily ? (
        <View style={{ position: "absolute", bottom: 100, left: 40, flexDirection: "row", alignItems: "flex-end" }}>
          <View style={{ marginHorizontal: 6 }}><CharacterSprite who="dad" scale={1.15} /></View>
          <View style={{ marginHorizontal: 6 }}><CharacterSprite who="mum" flip /></View>
          <View style={{ marginHorizontal: 6 }}><CharacterSprite who="tesh" /></View>
          <View style={{ marginHorizontal: 6 }}><CharacterSprite who="jd" flip /></View>
        </View>
      ) : null}

      {/* Grasshopper */}
      {scene.showHopper ? (
        <View style={{ position: "absolute", top: height * 0.18, left: width / 2 - 90 }}>
          <Image source={WORLD.villain} style={{ width: 180, height: 126 }} resizeMode="contain" />
        </View>
      ) : null}

      {/* Dialog box */}
      <View style={styles.dialog}>
        {scene.speaker ? (
          <View style={[styles.speakerTag, { backgroundColor: scene.color ?? COLORS.uiAccent }]}>
            <PixelText size={11}>{scene.speaker}</PixelText>
          </View>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          {scene.who ? <SpeakerBust who={scene.who} /> : null}
          <View style={{ padding: 12, flex: 1 }}>
            <PixelText size={13}>{scene.text}</PixelText>
            <View style={{ alignItems: "flex-end", marginTop: 6 }}>
              <PixelText size={9} color={COLORS.uiTextDim}>TAP TO CONTINUE ({i + 1}/{SCRIPT.length})</PixelText>
            </View>
          </View>
        </View>
      </View>

      <Pressable onPress={onDone} style={styles.skipBtn} testID="btn-skip-intro">
        <PixelText size={10}>SKIP ▶</PixelText>
      </Pressable>
    </Pressable>
  );
}

// Ending cutscene shown after level 10 completion
export function EndingCutscene({ onDone }: { onDone: () => void }) {
  const { width, height } = Dimensions.get("window");
  const [phase, setPhase] = useState(0);
  const [mIdx, setMIdx] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (phase < 4) {
      const t = setTimeout(() => setPhase(phase + 1), phase === 0 ? 2000 : 2500);
      return () => clearTimeout(t);
    }
    if (phase === 5) {
      playSfx("victory");
      const iv = setInterval(() => setTick((t) => t + 1), 50);
      return () => clearInterval(iv);
    }
  }, [phase]);

  // Memory montage: tap through all 10 collected memories
  if (phase === 4) {
    const mem = MEMORIES[mIdx];
    return (
      <Pressable
        style={[styles.container, { alignItems: "center", justifyContent: "center", backgroundColor: COLORS.uiBg }]}
        testID="memory-montage"
        onPress={() => {
          playSfx("coin");
          if (mIdx < MEMORIES.length - 1) setMIdx(mIdx + 1);
          else setPhase(5);
        }}
      >
        <PixelText size={12} color={COLORS.uiTextDim}>THE MEMORIES YOU COLLECTED</PixelText>
        <View style={{ height: 10 }} />
        <View style={{ backgroundColor: COLORS.uiPanel, borderWidth: 4, borderColor: COLORS.uiBorder, padding: 18, alignItems: "center", width: Math.min(width * 0.72, 540) }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <PixelSprite sprite={COIN} pixelSize={4} />
            <View style={{ width: 12 }} />
            <PixelText size={16} color={COLORS.coinInner}>{mem.title}</PixelText>
          </View>
          {mem.photo ? (
            <Image source={mem.photo} style={{ width: 150, height: 110, marginTop: 8, borderWidth: 3, borderColor: COLORS.coinOuter }} resizeMode="cover" />
          ) : null}
          <View style={{ height: 10 }} />
          <PixelText size={10} color={COLORS.uiText} style={{ textTransform: "none" as any, letterSpacing: 1 }}>
            {mem.message}
          </PixelText>
        </View>
        <View style={{ height: 12 }} />
        <PixelText size={10} color={COLORS.uiTextDim}>MEMORY {mIdx + 1}/10 — TAP TO CONTINUE</PixelText>
      </Pressable>
    );
  }

  // Victory photo: family group shot in the lounge with confetti + banner
  if (phase >= 5) {
    const CONF = ["#e63946", "#f4c430", "#5aa9e6", "#5cc75f", "#c77dff"];
    const flash = Math.max(0, 1 - tick / 16);
    return (
      <View style={styles.container} testID="victory-photo">
        <Image source={WORLD.loungeBg} style={{ position: "absolute", left: 0, top: 0, width, height }} resizeMode="cover" />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(10,6,20,0.25)" }]} />

        {/* Birthday banner */}
        <View style={{ position: "absolute", top: 12, alignSelf: "center", backgroundColor: "#c1272d", borderWidth: 3, borderColor: "#f4c430", paddingHorizontal: 18, paddingVertical: 8, transform: [{ rotate: "-1.5deg" }] }}>
          <PixelText size={15} color="#ffe066">HAPPY 50TH BIRTHDAY INDREN!</PixelText>
        </View>

        {/* Family group shot */}
        <View style={{ position: "absolute", bottom: height * 0.30, left: 0, right: 0, flexDirection: "row", justifyContent: "center", alignItems: "flex-end" }}>
          {(["mum", "dad", "tesh", "jd"] as const).map((w, i) => (
            <View key={w} style={{ marginHorizontal: 8, transform: [{ translateY: Math.sin(tick / 4 + i) * 4 }] }}>
              <CharacterSprite who={w} tick={tick} flip={i >= 2} />
            </View>
          ))}
          <View style={{ marginLeft: 10, transform: [{ translateY: Math.abs(Math.sin(tick / 3)) * -8 }] }}>
            <Image source={WORLD.hiccup} style={{ width: 38, height: 31 }} resizeMode="contain" />
          </View>
        </View>

        {/* Confetti */}
        <View style={[StyleSheet.absoluteFill, { pointerEvents: "none" as const }]}>
          {Array.from({ length: 36 }).map((_, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                left: ((i * 73) % width) + Math.sin(tick / 6 + i) * 14,
                top: ((tick * (3 + (i % 3)) + i * 53) % (height + 40)) - 40,
                width: 7,
                height: 7,
                backgroundColor: CONF[i % CONF.length],
                transform: [{ rotate: `${(tick * 9 + i * 40) % 360}deg` }],
              }}
            />
          ))}
        </View>

        {/* Sweet birthday message */}
        <View style={{ position: "absolute", bottom: 14, left: 30, right: 30, alignItems: "center" }}>
          <View style={{ backgroundColor: "rgba(15,10,30,0.92)", borderWidth: 3, borderColor: COLORS.coinOuter, paddingHorizontal: 16, paddingVertical: 10, alignItems: "center", maxWidth: 640 }}>
            <PixelText size={11} color={COLORS.coinInner} style={{ textAlign: "center", textTransform: "none" as any, letterSpacing: 1 }}>
              Dear Dad — 50 levels, 50 years, and a lifetime of memories.
            </PixelText>
            <PixelText size={11} color={COLORS.uiText} style={{ textAlign: "center", textTransform: "none" as any, letterSpacing: 1, marginTop: 4 }}>
              Thank you for being our hero, our teammate and our best friend.
            </PixelText>
            <PixelText size={11} color="#ff8fa3" style={{ textAlign: "center", textTransform: "none" as any, letterSpacing: 1, marginTop: 4 }}>
              We love you endlessly. Happy 50th, Indren! — Mum, Tesh, JD & Hiccup ❤
            </PixelText>
            <View style={{ marginTop: 8 }}>
              <RetroButton testID="btn-view-memories" label="VIEW MEMORIES" onPress={onDone} color={COLORS.uiAccent} width={220} />
            </View>
          </View>
        </View>

        {/* camera flash */}
        {flash > 0 ? <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(255,255,255,${flash * 0.9})`, pointerEvents: "none" as const }]} /> : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.skyDusk }]} />
      <View style={{ position: "absolute", top: height * 0.4, left: 0, right: 0, bottom: 0, backgroundColor: "#ffd6a5" }} />

      {/* TV */}
      <View style={{ position: "absolute", left: width / 2 - 100, top: height * 0.25 }}>
        <View style={{ width: 200, height: 140, backgroundColor: COLORS.uiPanel, borderWidth: 6, borderColor: "#3a2517" }}>
          <View style={{ flex: 1, backgroundColor: phase < 2 ? "#000" : COLORS.skyNight, margin: 4, alignItems: "center", justifyContent: "center" }}>
            {phase >= 2 ? <PixelText size={14} color={COLORS.coinInner}>LEVEL 50</PixelText> : null}
            {phase >= 2 ? <PixelText size={11} color={COLORS.uiText}>COMPLETE</PixelText> : null}
            {phase >= 3 ? (
              <View style={{ marginTop: 6, alignItems: "center" }}>
                <PixelText size={9} color={COLORS.coinInner}>HAPPY 50TH</PixelText>
                <PixelText size={9} color={COLORS.coinInner}>DAD!</PixelText>
              </View>
            ) : null}
          </View>
        </View>
        <View style={{ width: 220, height: 8, backgroundColor: "#3a2517", marginLeft: -10 }} />
      </View>

      {/* Family - all celebrating */}
      <View style={{ position: "absolute", bottom: 80, left: 40, flexDirection: "row", alignItems: "flex-end" }}>
        {(["dad", "mum", "tesh", "jd"] as const).map((w, i) => (
          <View key={i} style={{ marginHorizontal: 6, transform: [{ translateY: phase >= 3 ? Math.sin((phase + i) * 2) * 6 : 0 }] }}>
            <CharacterSprite who={w} scale={w === "dad" ? 1.15 : 1} flip={i % 2 === 1} />
          </View>
        ))}
      </View>

      {/* Coin shower */}
      {phase >= 3 ? (
        <View style={[StyleSheet.absoluteFill, { pointerEvents: "none" as const }]}>
          {Array.from({ length: 12 }).map((_, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                left: (i * 87) % width,
                top: (Date.now() / 6 + i * 40) % height,
              }}
            >
              <PixelSprite sprite={COIN} pixelSize={2} />
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.dialog}>
        <View style={{ padding: 12, alignItems: "center" }}>
          {phase === 0 && <PixelText size={13}>Dad and the family return to the living room. The TV turns off...</PixelText>}
          {phase === 1 && <PixelText size={13}>Then, the TV turns back on...</PixelText>}
          {phase === 2 && <PixelText size={14} color={COLORS.coinInner}>LEVEL 50 COMPLETE</PixelText>}
          {phase === 3 && <PixelText size={16} color={COLORS.coinInner}>HAPPY 50TH BIRTHDAY DAD!</PixelText>}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.uiBg },
  dialog: {
    position: "absolute",
    left: 40,
    right: 40,
    bottom: 20,
    backgroundColor: COLORS.uiPanel,
    borderWidth: 3,
    borderColor: COLORS.uiBorder,
    minHeight: 80,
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
  bust: {
    height: 62,
    overflow: "hidden",
    justifyContent: "flex-start",
    alignItems: "center",
    marginLeft: 10,
  },
  skipBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: COLORS.uiPanel,
    borderWidth: 2,
    borderColor: COLORS.uiText,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
