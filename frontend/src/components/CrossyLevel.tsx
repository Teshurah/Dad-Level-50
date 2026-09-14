import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Pressable, Dimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { PixelSprite, COIN, PORTAL } from "../game/sprites";
import { CharacterSprite, CHAR_SIZES, CharDir } from "./CharacterSprite";
import { GameControls } from "./Controls";
import { HUD, DialogBubble } from "./HUD";
import { playSfx } from "../game/audio";

/**
 * LEVEL 5 — CROCWORLD CROSSING: jungle crossy-road.
 * Cross the rivers, dodge crocodiles & lizards, find the hidden coin, reach the portal.
 */

const W = Dimensions.get("window").width;
const H = Dimensions.get("window").height;
const PW = CHAR_SIZES.dad.w;
const PH = CHAR_SIZES.dad.h;
const LANE = 72;
// lanes bottom->top: g=grass, r=river(crocs), l=lizard trail
const LANES = ["g", "r", "g", "l", "r", "g", "r", "l", "g"] as const;
const WORLD_H = LANES.length * LANE + 120;

interface Critter { x: number; sp: number; w: number; croc: boolean }

export function CrossyLevel({ onComplete, onExit }: { onComplete: () => void; onExit: () => void }) {
  const pos = useRef({ x: W / 2 - PW / 2, y: WORLD_H - 90 });
  const joyRef = useRef({ x: 0, y: 0 });
  const dirRef = useRef<CharDir>("up");
  const flipRef = useRef(false);
  const movingRef = useRef(false);
  const lastHit = useRef(0);
  const doneRef = useRef(false);
  const critters = useRef<Critter[][]>(
    LANES.map((t, i) =>
      t === "g"
        ? []
        : Array.from({ length: t === "r" ? 3 : 2 }).map((_, k) => ({
            x: (k * 340 + i * 120) % (W + 200),
            sp: (t === "r" ? 90 : 130) * (i % 2 === 0 ? 1 : -1),
            w: t === "r" ? 92 : 58,
            croc: t === "r",
          }))
    )
  );
  const [tick, setTick] = useState(0);
  const [health, setHealth] = useState(3);
  const [coinTaken, setCoinTaken] = useState(false);
  const coinRef = useRef(false);
  const [dialog, setDialog] = useState<{ speaker: string; text: string; color?: string } | null>(null);
  const coinPos = { x: 60, y: 120 + 3 * LANE + 16 }; // tucked far left on a lizard trail

  useEffect(() => {
    setDialog({ speaker: "JD", text: "CROCWORLD?! Dad these crocs look HUNGRY. Cross the rivers — and find that coin!", color: COLORS.jdShirt });
    const t = setTimeout(() => setDialog(null), 4200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let last = Date.now();
    let raf: number;
    const loop = () => {
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const v = joyRef.current;
      const mag = Math.hypot(v.x, v.y);
      movingRef.current = mag > 0.05;
      if (movingRef.current) {
        pos.current.x = Math.max(6, Math.min(W - PW - 6, pos.current.x + v.x * 175 * dt));
        pos.current.y = Math.max(30, Math.min(WORLD_H - PH - 10, pos.current.y + v.y * 175 * dt));
        if (Math.abs(v.x) > Math.abs(v.y)) {
          dirRef.current = "side";
          flipRef.current = v.x < 0;
        } else dirRef.current = v.y < 0 ? "up" : "down";
      }
      const feetY = pos.current.y + PH - 14;
      const laneIdx = Math.floor((WORLD_H - 120 - feetY) / LANE);
      critters.current.forEach((lane, i) => {
        lane.forEach((c) => {
          c.x += c.sp * dt;
          if (c.x > W + 120) c.x = -c.w - 60;
          if (c.x < -c.w - 80) c.x = W + 80;
          if (i === laneIdx) {
            const laneY = WORLD_H - 120 - (i + 1) * LANE;
            if (
              pos.current.x + PW - 10 > c.x &&
              pos.current.x + 10 < c.x + c.w &&
              feetY > laneY &&
              feetY < laneY + LANE &&
              now - lastHit.current > 1000
            ) {
              lastHit.current = now;
              playSfx("hit");
              setHealth((h) => {
                if (h <= 1) {
                  pos.current = { x: W / 2 - PW / 2, y: WORLD_H - 90 };
                  return 3;
                }
                return h - 1;
              });
              pos.current.y = Math.min(WORLD_H - PH - 10, pos.current.y + 70);
            }
          }
        });
      });
      // coin
      if (!coinRef.current && Math.hypot(coinPos.x + 16 - pos.current.x - PW / 2, coinPos.y + 16 - feetY) < 42) {
        coinRef.current = true;
        setCoinTaken(true);
        playSfx("coin");
      }
      // portal at top (appears with coin)
      if (coinRef.current && !doneRef.current && pos.current.y < 70 && Math.abs(pos.current.x + PW / 2 - W / 2) < 70) {
        doneRef.current = true;
        setTimeout(() => onComplete(), 500);
      }
      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line

  const camY = Math.max(0, Math.min(WORLD_H - H, pos.current.y + PH / 2 - H / 2));

  return (
    <View style={{ flex: 1, backgroundColor: "#2f6a3a", overflow: "hidden" }}>
      <View style={{ position: "absolute", left: 0, top: -camY, width: W, height: WORLD_H }}>
        {/* goal bank */}
        <View style={{ position: "absolute", left: 0, top: 0, width: W, height: 120 - LANE + 60, backgroundColor: "#3d8c40" }} />
        {LANES.map((t, i) => {
          const y = WORLD_H - 120 - (i + 1) * LANE;
          return (
            <View key={i} style={{ position: "absolute", left: 0, top: y, width: W, height: LANE, backgroundColor: t === "r" ? "#3a6ea5" : t === "l" ? "#c9a05a" : "#3d8c40" }}>
              {t === "r" ? <View style={{ position: "absolute", top: 8, left: 0, right: 0, height: 3, backgroundColor: "#5aa9e6", opacity: 0.6 }} /> : null}
            </View>
          );
        })}
        {/* critters */}
        {critters.current.map((lane, i) =>
          lane.map((c, k) => {
            const y = WORLD_H - 120 - (i + 1) * LANE + 14;
            return (
              <View key={`${i}-${k}`} style={{ position: "absolute", left: c.x, top: y, width: c.w, height: 40, transform: [{ scaleX: c.sp < 0 ? -1 : 1 }] }}>
                <View style={{ position: "absolute", left: 0, top: 8, width: c.w, height: 22, backgroundColor: c.croc ? "#2f6a3a" : "#8a6d3a", borderRadius: 4, borderWidth: 2, borderColor: "#1a2e14" }} />
                <View style={{ position: "absolute", right: -6, top: 12, width: 18, height: 14, backgroundColor: c.croc ? "#3d8c40" : "#a5813d", borderWidth: 2, borderColor: "#1a2e14" }} />
                <View style={{ position: "absolute", right: -2, top: 14, width: 4, height: 4, backgroundColor: "#ffe066" }} />
                {c.croc ? <View style={{ position: "absolute", left: 8, top: 4, width: c.w - 30, height: 6, backgroundColor: "#245428" }} /> : null}
              </View>
            );
          })
        )}
        {/* hidden coin */}
        {!coinTaken ? (
          <View style={{ position: "absolute", left: coinPos.x, top: coinPos.y + Math.sin(tick / 8) * 3 }} testID="memory-coin">
            <PixelSprite sprite={COIN} pixelSize={3} />
          </View>
        ) : null}
        {/* portal (revealed by coin) */}
        <View style={{ position: "absolute", left: W / 2 - 20, top: 14, opacity: coinTaken ? 1 : 0 }} testID="exit-portal">
          <PixelSprite sprite={PORTAL} pixelSize={4} />
        </View>
        {/* player */}
        <View style={{ position: "absolute", left: pos.current.x, top: pos.current.y }} testID="player-dad">
          <CharacterSprite who="dad" moving={movingRef.current} tick={tick} flip={flipRef.current} dir={dirRef.current} />
        </View>
      </View>
      {Date.now() - lastHit.current < 250 ? <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(230,57,70,0.35)", pointerEvents: "none" as const }]} /> : null}
      <HUD memoryCount={coinTaken ? 1 : 0} level={5} health={health} />
      {tick < 140 ? (
        <View style={{ position: "absolute", top: 60, left: 0, right: 0, alignItems: "center", pointerEvents: "none" }}>
          <PixelText size={14} color={COLORS.coinInner}>CROCWORLD CROSSING</PixelText>
        </View>
      ) : null}
      {dialog ? <DialogBubble speaker={dialog.speaker} text={dialog.text} color={dialog.color} /> : null}
      <Pressable onPress={onExit} testID="btn-exit-level" style={{ position: "absolute", top: 10, right: 12, backgroundColor: COLORS.uiPanel, borderWidth: 2, borderColor: COLORS.uiText, paddingHorizontal: 8, paddingVertical: 4, zIndex: 40 }}>
        <PixelText size={10}>QUIT</PixelText>
      </Pressable>
      <GameControls moveRef={joyRef} />
    </View>
  );
}
