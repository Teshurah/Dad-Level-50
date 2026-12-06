import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { PixelSprite, CAR_TOP, CAR_ENEMY, COIN } from "../game/sprites";
import { HUD, DialogBubble, MiniHopper } from "./HUD";
import { GameControls } from "./Controls";
import { playSfx } from "../game/audio";

// Top-down racing mini-game - 3 laps
// Player controls Dad's car left/right (across track). Forward speed automatic (touch jump = boost).
// Avoid green enemy cars, complete 3 laps to win Memory Coin #3.

interface RacingLevelProps {
  onComplete: () => void;
  onExit: () => void;
  baseCoins?: number;
}

const TRACK_LANES = 4;

export function RacingLevel({ onComplete, onExit, baseCoins = 0 }: RacingLevelProps) {
  const { width, height } = useWindowDimensions();
  const trackLeft = width * 0.18;
  const trackRight = width * 0.82;
  const trackWidth = trackRight - trackLeft;
  const laneWidth = trackWidth / TRACK_LANES;

  const laneXRef = useRef(trackLeft + laneWidth * 1 + laneWidth / 2 - 15);
  const joyRef = useRef({ x: 0, y: 0 });
  const speedRef = useRef(300);
  const boostRef = useRef(0);
  const distanceRef = useRef(0);
  const enemiesRef = useRef<{ lane: number; y: number; kind: "car" | "taxi" | "truck" }[]>([]);
  const spawnCooldown = useRef(0);
  const stripeOffset = useRef(0);
  const scrollRef = useRef(0);

  const [tick, setTick] = useState(0);
  const [lap, setLap] = useState(1);
  const [health, setHealth] = useState(3);
  const [won, setWon] = useState(false);
  const [dialog, setDialog] = useState<{ speaker: string; text: string; color?: string } | null>(null);
  const shownRef = useRef<Set<string>>(new Set());

  const LAP_DISTANCE = 3000;

  useEffect(() => {
    setDialog({ speaker: "JD", text: "SEND IT, DAD! Full send! Left lane! No, RIGHT!", color: COLORS.jdShirt });
    setTimeout(() => setDialog(null), 3500);
  }, []);

  useEffect(() => {
    let last = Date.now();
    let raf: any;
    const loop = () => {
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const boost = boostRef.current > 0 ? 1.6 : 1;
      const speed = speedRef.current * boost;
      distanceRef.current += speed * dt;
      stripeOffset.current = (stripeOffset.current + speed * dt) % 60;
      boostRef.current = Math.max(0, boostRef.current - dt);

      // Joystick steering (continuous across the track)
      laneXRef.current += joyRef.current.x * 340 * dt;
      laneXRef.current = Math.max(trackLeft + 8, Math.min(trackRight - 38, laneXRef.current));

      // Spawn enemies
      spawnCooldown.current -= dt;
      if (spawnCooldown.current <= 0) {
        spawnCooldown.current = 0.9 + Math.random() * 0.8;
        const lane = Math.floor(Math.random() * TRACK_LANES);
        const r = Math.random();
        const kind = r < 0.5 ? "car" : r < 0.8 ? "taxi" : "truck";
        enemiesRef.current.push({ lane, y: -120, kind });
      }

      // Move enemies
      for (const e of enemiesRef.current) {
        e.y += speed * dt;
      }
      enemiesRef.current = enemiesRef.current.filter((e) => e.y < height + 100);

      // Collision
      const playerY = height - 130;
      for (const e of enemiesRef.current) {
        const ex = trackLeft + e.lane * laneWidth + laneWidth / 2 - 15;
        const dx = Math.abs(ex - laneXRef.current);
        const eh = e.kind === "truck" ? 96 : 58;
        if (dx < 32 && e.y < playerY + 44 && e.y + eh > playerY) {
          // hit
          if (Date.now() - lastHitRef.current > 900) {
            lastHitRef.current = Date.now();
            playSfx("hit");
            setHealth((h) => Math.max(0, h - 1));
            // knock enemy away
            e.y = height + 200;
          }
        }
      }

      // Lap tracking
      const currentLap = Math.min(3, Math.floor(distanceRef.current / LAP_DISTANCE) + 1);
      setLap(currentLap);

      if (distanceRef.current >= LAP_DISTANCE * 3 && !won) {
        setWon(true);
      }

      // Halfway dialog
      if (distanceRef.current > LAP_DISTANCE * 1.5 && !shownRef.current.has("halfway")) {
        shownRef.current.add("halfway");
        setDialog({ speaker: "TESH", text: "Halfway. Try not to die. Ideally.", color: COLORS.teshShirt });
        setTimeout(() => setDialog(null), 3000);
      }
      if (distanceRef.current > LAP_DISTANCE * 2.5 && !shownRef.current.has("final")) {
        shownRef.current.add("final");
        setDialog({ speaker: "MUM", text: "Last lap, Indren! Steady now!", color: COLORS.mumShirt });
        setTimeout(() => setDialog(null), 3000);
      }

      scrollRef.current += speed * dt;
      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [height, laneWidth, trackLeft, won]);

  const lastHitRef = useRef(0);

  useEffect(() => {
    if (health <= 0) {
      // reset
      setTimeout(() => {
        distanceRef.current = 0;
        enemiesRef.current = [];
        setHealth(3);
        setLap(1);
        shownRef.current.clear();
      }, 500);
    }
  }, [health]);

  useEffect(() => {
    if (won) {
      playSfx("coin");
      setTimeout(() => onComplete(), 1500);
    }
  }, [won, onComplete]);

  return (
    <View style={styles.container}>
      {/* Grass */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.grass }]} />

      {/* Track */}
      <View
        style={{
          position: "absolute",
          left: trackLeft,
          top: 0,
          width: trackRight - trackLeft,
          height: height,
          backgroundColor: "#2a2a2a",
        }}
      >
        {/* lane divider stripes */}
        {Array.from({ length: TRACK_LANES - 1 }).map((_, i) => (
          <View
            key={`d${i}`}
            style={{ position: "absolute", left: (i + 1) * laneWidth - 2, top: 0, width: 4, height: height }}
          >
            {Array.from({ length: Math.ceil(height / 60) + 2 }).map((_, j) => (
              <View
                key={j}
                style={{
                  position: "absolute",
                  top: j * 60 + stripeOffset.current - 30,
                  left: 0,
                  width: 4,
                  height: 30,
                  backgroundColor: COLORS.clockFace,
                }}
              />
            ))}
          </View>
        ))}

        {/* Enemies */}
        {enemiesRef.current.map((e, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              left: e.lane * laneWidth + laneWidth / 2 - 15,
              top: e.y,
            }}
          >
            {e.kind === "taxi" ? (
              /* South African minibus taxi */
              <View style={{ width: 34, height: 58 }}>
                <View style={{ position: "absolute", left: 0, top: 0, width: 34, height: 58, backgroundColor: "#f0f0f0", borderWidth: 2, borderColor: "#333", borderRadius: 5 }} />
                <View style={{ position: "absolute", left: 14, top: 4, width: 6, height: 50, backgroundColor: "#f4c430" }} />
                <View style={{ position: "absolute", left: 4, top: 8, width: 26, height: 8, backgroundColor: "#28304a" }} />
                <View style={{ position: "absolute", left: 4, top: 24, width: 26, height: 7, backgroundColor: "#28304a" }} />
                <View style={{ position: "absolute", left: 4, top: 38, width: 26, height: 7, backgroundColor: "#28304a" }} />
                <View style={{ position: "absolute", left: 3, top: 52, width: 6, height: 4, backgroundColor: "#d04040" }} />
                <View style={{ position: "absolute", right: 3, top: 52, width: 6, height: 4, backgroundColor: "#d04040" }} />
              </View>
            ) : e.kind === "truck" ? (
              /* long delivery truck */
              <View style={{ width: 36, height: 96 }}>
                <View style={{ position: "absolute", left: 1, top: 0, width: 34, height: 26, backgroundColor: "#8a2f2f", borderWidth: 2, borderColor: "#3a1515", borderRadius: 4 }} />
                <View style={{ position: "absolute", left: 6, top: 5, width: 24, height: 8, backgroundColor: "#28304a" }} />
                <View style={{ position: "absolute", left: 0, top: 28, width: 36, height: 66, backgroundColor: "#9aa3ad", borderWidth: 2, borderColor: "#4a4f57" }} />
                <View style={{ position: "absolute", left: 6, top: 40, width: 24, height: 3, backgroundColor: "#4a4f57" }} />
                <View style={{ position: "absolute", left: 6, top: 60, width: 24, height: 3, backgroundColor: "#4a4f57" }} />
              </View>
            ) : (
              <PixelSprite sprite={CAR_ENEMY} pixelSize={3} />
            )}
          </View>
        ))}

        {/* Grasshopper cameo on side */}
        <View style={{ position: "absolute", left: -30, top: height * 0.4 }}>
          <MiniHopper pixelSize={2} />
        </View>

        {/* Player car */}
        <View style={{ position: "absolute", left: laneXRef.current - trackLeft, top: height - 130 }}>
          <PixelSprite sprite={CAR_TOP} pixelSize={3} />
        </View>
      </View>

      {/* Left/right grass borders decorations */}
      {Array.from({ length: 6 }).map((_, i) => (
        <View
          key={`t${i}`}
          style={{
            position: "absolute",
            left: 20,
            top: (i * 120 + stripeOffset.current) % (height + 120) - 60,
            width: 40,
            height: 40,
            backgroundColor: COLORS.grassTop,
            borderWidth: 3,
            borderColor: COLORS.grass,
          }}
        />
      ))}

      <HUD
        memoryCount={baseCoins + (won ? 1 : 0)}
        level={3}
        health={health}
        onQuit={onExit}
        extra={
          <View style={{ backgroundColor: COLORS.uiPanel, borderColor: COLORS.uiBorder, borderWidth: 2, paddingHorizontal: 10, paddingVertical: 6 }}>
            <PixelText size={12} color={COLORS.uiText} testID="lap-counter">
              LAP {lap}/3
            </PixelText>
          </View>
        }
      />

      {won ? (
        <View style={styles.wonOverlay}>
          <View style={styles.wonPanel}>
            <PixelText size={22} color={COLORS.coinInner}>FINISH!</PixelText>
            <View style={{ marginTop: 8, marginBottom: 6 }}>
              <PixelSprite sprite={COIN} pixelSize={4} />
            </View>
            <PixelText size={12} color={COLORS.uiText}>MEMORY COIN #3</PixelText>
          </View>
        </View>
      ) : null}

      {dialog ? <DialogBubble speaker={dialog.speaker} text={dialog.text} color={dialog.color} /> : null}

      <GameControls
        moveRef={joyRef}
        buttons={[{ label: "BST", onPress: () => { boostRef.current = 1.2; }, color: COLORS.uiAccent, testID: "control-action" }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.grass, overflow: "hidden" },
  wonOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  wonPanel: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 4,
    borderColor: COLORS.uiBorder,
    padding: 24,
    alignItems: "center",
  },
});
