import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Pressable, useWindowDimensions, Image } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { PixelSprite, COIN, MINI_HOPPER } from "../game/sprites";
import { CharacterSprite, CHAR_SIZES } from "./CharacterSprite";
import { HUD, DialogBubble } from "./HUD";
import { WORLD } from "../game/world-assets";
import { Furniture } from "./Furniture";
import { playSfx } from "../game/audio";
import { MemoryUnlock } from "./MemoryUnlock";

const PW = CHAR_SIZES.dad.w;
const PH = CHAR_SIZES.dad.h;
const GRAVITY = 2100;
const JUMP_V = -720;
const TARGET = 1000; // metres to the coin
const HOP_PX = 6;
const HOP_W = MINI_HOPPER[0].length * HOP_PX;
const HOP_H = MINI_HOPPER.length * HOP_PX;

interface Ob { x: number; w: number; h: number }

// Level 6 — THE BRAAI DASH: Chrome-dino style runner. Dad jumps over the
// Time Keeper's grasshopper minions crashing the family braai.
export function DinoLevel({ onComplete, onExit, baseCoins = 0 }: { onComplete: () => void; onExit: () => void; baseCoins?: number }) {
  const { width: W, height: H } = useWindowDimensions();
  const groundY = Math.round(H * 0.74);
  const dadX = 110;

  const [tick, setTick] = useState(0);
  const [health, setHealth] = useState(3);
  const healthRef = useRef(3);
  const [dist, setDist] = useState(0);
  const distRef = useRef(0);
  const yRef = useRef(0); // offset above ground (<= 0 while airborne)
  const vyRef = useRef(0);
  const obs = useRef<Ob[]>([]);
  const spawnCd = useRef(1.6);
  const lastHit = useRef(0);
  const coinX = useRef<number | null>(null);
  const [coinTaken, setCoinTaken] = useState(false);
  const coinRef = useRef(false);
  const [showMemory, setShowMemory] = useState(false);
  const pausedRef = useRef(false);
  const doneRef = useRef(false);
  const [dialog, setDialog] = useState<{ speaker: string; text: string; color?: string } | null>({
    speaker: "JD",
    text: "The minions crashed our braai! RUN, Dad — jump over them!",
    color: COLORS.jdShirt,
  });

  useEffect(() => {
    const t = setTimeout(() => setDialog(null), 3800);
    return () => clearTimeout(t);
  }, []);

  const jump = () => {
    if (yRef.current >= -1 && !pausedRef.current) {
      vyRef.current = JUMP_V;
      yRef.current = -2;
      playSfx("dialog");
    }
  };

  useEffect(() => {
    let raf: number;
    let last = Date.now();
    const loop = () => {
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (pausedRef.current || doneRef.current) {
        raf = requestAnimationFrame(loop);
        return;
      }
      const speed = 270 + Math.min(180, distRef.current * 0.18);

      // physics
      if (yRef.current < 0 || vyRef.current !== 0) {
        vyRef.current += GRAVITY * dt;
        yRef.current += vyRef.current * dt;
        if (yRef.current >= 0) {
          yRef.current = 0;
          vyRef.current = 0;
        }
      }

      // distance
      if (coinX.current === null) {
        distRef.current += speed * dt * 0.12;
        setDist(Math.floor(distRef.current));
        if (distRef.current >= TARGET) {
          coinX.current = W + 80;
          setDialog({ speaker: "TESH", text: "There's the Memory Coin! Grab it, Dad!", color: COLORS.teshShirt });
          setTimeout(() => setDialog(null), 2600);
        }
      }

      // spawn minions (stop once the coin is on its way)
      if (coinX.current === null) {
        spawnCd.current -= dt;
        if (spawnCd.current <= 0) {
          spawnCd.current = 0.95 + Math.random() * 1.1 - Math.min(0.35, distRef.current / 2000);
          obs.current.push({ x: W + 60, w: HOP_W, h: HOP_H });
        }
      }
      obs.current.forEach((o) => (o.x -= speed * dt));
      obs.current = obs.current.filter((o) => o.x > -80);

      // coin slides in
      if (coinX.current !== null && !coinRef.current) {
        coinX.current -= speed * dt;
        if (Math.abs(coinX.current - dadX) < 46) {
          coinRef.current = true;
          setCoinTaken(true);
          playSfx("coin");
          pausedRef.current = true;
          setShowMemory(true);
        }
      }

      // collisions
      const dadBottom = groundY;
      for (const o of obs.current) {
        if (o.x < dadX + PW - 6 && o.x + o.w > dadX + 6) {
          if (dadBottom + yRef.current > groundY - o.h + 4) {
            if (now - lastHit.current > 1100) {
              lastHit.current = now;
              playSfx("hit");
              healthRef.current = Math.max(0, healthRef.current - 1);
              setHealth(healthRef.current);
              if (healthRef.current <= 0) {
                healthRef.current = 3;
                setHealth(3);
                distRef.current = Math.max(0, distRef.current - 300);
                obs.current = [];
                setDialog({ speaker: "MUM", text: "Up you get, Indren! Watch those minions and try again!", color: COLORS.mumShirt });
                setTimeout(() => setDialog(null), 2800);
              }
            }
          }
        }
      }

      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line

  const invuln = Date.now() - lastHit.current < 1100;
  const scroll = tick * 5;

  return (
    <View style={styles.container} testID="dino-level">
      {/* dusk sky */}
      <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: groundY, backgroundColor: "#f2a65a" }} />
      <View style={{ position: "absolute", left: 0, right: 0, top: 0, height: groundY * 0.45, backgroundColor: "#e8865a" }} />
      <View style={{ position: "absolute", left: W * 0.72, top: 36, width: 46, height: 46, borderRadius: 23, backgroundColor: "#ffd36b" }} />
      {/* parallax fence */}
      {Array.from({ length: 10 }).map((_, i) => (
        <View key={`f${i}`} style={{ position: "absolute", left: ((i * 170 - scroll * 0.4) % (W + 200) + W + 200) % (W + 200) - 100, top: groundY - 54, width: 12, height: 54, backgroundColor: "#7a5433" }} />
      ))}
      {/* braai props drifting by */}
      {[0, 1].map((i) => {
        const bx = ((i * 700 + 300 - scroll * 0.7) % (W + 400) + W + 400) % (W + 400) - 200;
        return (
          <View key={`b${i}`} style={{ position: "absolute", left: bx, top: groundY - 52 }}>
            <Furniture type="braai" x={0} y={0} />
          </View>
        );
      })}
      {/* ground */}
      <View style={{ position: "absolute", left: 0, right: 0, top: groundY, bottom: 0, backgroundColor: "#3d8c40" }} />
      <View style={{ position: "absolute", left: 0, right: 0, top: groundY, height: 6, backgroundColor: "#2e6b31" }} />

      {/* minions */}
      {obs.current.map((o, i) => (
        <View key={i} style={{ position: "absolute", left: o.x, top: groundY - o.h - Math.abs(Math.sin(tick / 3 + i)) * 4 }}>
          <PixelSprite sprite={MINI_HOPPER} pixelSize={HOP_PX} />
        </View>
      ))}

      {/* coin */}
      {coinX.current !== null && !coinTaken ? (
        <View style={{ position: "absolute", left: coinX.current, top: groundY - 70 + Math.sin(tick / 6) * 6 }} testID="dino-coin">
          <PixelSprite sprite={COIN} pixelSize={4} />
        </View>
      ) : null}

      {/* Dad */}
      <View style={{ position: "absolute", left: dadX, top: groundY - PH + yRef.current, opacity: invuln ? 0.5 : 1 }} testID="dino-dad">
        <CharacterSprite who="dad" moving={yRef.current >= 0} tick={tick} />
      </View>
      {/* Hiccup tails along */}
      <View style={{ position: "absolute", left: dadX - 52, top: groundY - 26 }}>
        <Image source={WORLD.hiccup} style={{ width: 34, height: 28, transform: [{ translateY: Math.abs(Math.sin(tick / 3)) * -5 }] }} resizeMode="contain" />
      </View>

      <HUD
        memoryCount={baseCoins + (coinTaken ? 1 : 0)}
        level={6}
        health={health}
        onQuit={onExit}
        extra={
          <View style={{ backgroundColor: COLORS.uiPanel, borderColor: COLORS.coinOuter, borderWidth: 2, paddingHorizontal: 10, paddingVertical: 6, marginRight: 6 }}>
            <PixelText size={12} color={COLORS.coinInner} testID="dino-distance">
              {Math.min(TARGET, dist)}M / {TARGET}M
            </PixelText>
          </View>
        }
      />

      {dialog ? <DialogBubble speaker={dialog.speaker} text={dialog.text} color={dialog.color} /> : null}

      {/* JUMP button */}
      <Pressable testID="control-jump" onPress={jump} style={({ pressed }) => [styles.jumpBtn, { transform: [{ translateY: pressed ? 3 : 0 }] }]}>
        <PixelText size={13}>JUMP</PixelText>
      </Pressable>

      {showMemory ? (
        <MemoryUnlock
          level={6}
          onContinue={() => {
            setShowMemory(false);
            doneRef.current = true;
            onComplete();
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0a1e", overflow: "hidden" },
  jumpBtn: {
    position: "absolute",
    right: 26,
    bottom: 30,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.uiSuccess,
    borderWidth: 3,
    borderColor: COLORS.uiText,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  },
});
