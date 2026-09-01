import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Pressable, Dimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { PixelSprite, CHARS, charFrame, CHAR_ROWS, COIN, PORTAL, SLIME, Dir } from "../game/sprites";
import { GameControls, ControlButton } from "./Controls";
import { HUD, DialogBubble, MiniHopper } from "./HUD";
import { Furniture, FURN } from "./Furniture";
import { ADVENTURE_LEVELS, Rect } from "../game/levels";

const PX = 2;
const SPEED = 170;
const CHAR_H = CHAR_ROWS * PX;

function intersects(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

interface CompanionState {
  who: "mum" | "tesh" | "jd";
  x: number;
  y: number;
  dir: Dir;
  flip: boolean;
  moving: boolean;
}

interface AdventureLevelProps {
  level: number;
  onComplete: () => void;
  onExit: () => void;
}

export function AdventureLevel({ level, onComplete, onExit }: AdventureLevelProps) {
  const cfg = ADVENTURE_LEVELS[level];
  const { width: sw, height: sh } = Dimensions.get("window");

  const dadW = CHARS.dad.w * PX;

  // ---- refs (mutated every frame)
  const pos = useRef({ x: cfg.playerStart.x, y: cfg.playerStart.y });
  const dirRef = useRef<Dir>("down");
  const flipRef = useRef(false);
  const movingRef = useRef(false);
  const animT = useRef(0);
  const joyRef = useRef({ x: 0, y: 0 });
  const lastHit = useRef(0);
  const crumbs = useRef<{ x: number; y: number }[]>([]);
  const crumbDist = useRef(0);
  const companions = useRef<CompanionState[]>(
    cfg.companionsFollow
      ? (["mum", "tesh", "jd"] as const).map((who, i) => ({
          who,
          x: cfg.playerStart.x - (i + 1) * 30,
          y: cfg.playerStart.y,
          dir: "down" as Dir,
          flip: false,
          moving: false,
        }))
      : []
  );
  const enemies = useRef(
    cfg.enemies.map((e) => ({ ...e, ox: e.x, oy: e.y, vx: 0, vy: 0, t: 0, alive: true }))
  );
  const dialogsShown = useRef<Set<number>>(new Set());
  const exitHintShown = useRef(false);
  const doneRef = useRef(false);

  // ---- state
  const [tick, setTick] = useState(0);
  const [health, setHealth] = useState(3);
  const [coinTaken, setCoinTaken] = useState(false);
  const coinTakenRef = useRef(false);
  const [chestOpened, setChestOpened] = useState(false);
  const chestOpenedRef = useRef(false);
  const [dialog, setDialog] = useState<{ speaker: string; text: string; color?: string } | null>(null);
  const dialogTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [timeLeft, setTimeLeft] = useState(cfg.timeLimit ?? 0);
  const [nearNpc, setNearNpc] = useState<number>(-1);
  const [nearChest, setNearChest] = useState(false);

  // ---- solids
  const solids = useRef<Rect[]>([]);
  useEffect(() => {
    const list: Rect[] = [...cfg.walls];
    for (const f of cfg.furniture) {
      const meta = FURN[f.type];
      if (meta.solid) list.push({ x: f.x, y: f.y, w: meta.w, h: meta.h });
    }
    if (cfg.chest) list.push({ x: cfg.chest.x, y: cfg.chest.y, w: FURN.chest.w, h: FURN.chest.h });
    solids.current = list;
  }, [cfg]);

  function showDialog(d: { speaker: string; text: string; color?: string }, ms = 3800) {
    if (dialogTimer.current) clearTimeout(dialogTimer.current);
    setDialog(d);
    dialogTimer.current = setTimeout(() => setDialog(null), ms);
  }

  // Feet collision box (bottom third of sprite = top-down depth illusion)
  function feetBox(x: number, y: number): Rect {
    return { x: x + 8, y: y + CHAR_H - 18, w: dadW - 16, h: 18 };
  }

  function collides(x: number, y: number): boolean {
    const box = feetBox(x, y);
    if (box.x < 0 || box.y < 0 || box.x + box.w > cfg.worldW || box.y + box.h > cfg.worldH) return true;
    for (const s of solids.current) {
      if (intersects(box, s)) return true;
    }
    // exit door blocks until coin (door style)
    if (!coinTakenRef.current && cfg.exitStyle === "door" && intersects(box, cfg.exit)) return true;
    return false;
  }

  function resetLevel() {
    pos.current = { ...cfg.playerStart };
    setHealth(3);
    setCoinTaken(false);
    coinTakenRef.current = false;
    setChestOpened(false);
    chestOpenedRef.current = false;
    setTimeLeft(cfg.timeLimit ?? 0);
    dialogsShown.current.clear();
    enemies.current = cfg.enemies.map((e) => ({ ...e, ox: e.x, oy: e.y, vx: 0, vy: 0, t: 0, alive: true }));
  }

  // ---- main game loop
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
        const nx = v.x / (mag || 1);
        const ny = v.y / (mag || 1);
        const dx = nx * SPEED * dt;
        const dy = ny * SPEED * dt;

        // axis-separated collision
        if (!collides(pos.current.x + dx, pos.current.y)) pos.current.x += dx;
        if (!collides(pos.current.x, pos.current.y + dy)) pos.current.y += dy;

        // facing
        if (Math.abs(v.x) > Math.abs(v.y)) {
          dirRef.current = "side";
          flipRef.current = v.x < 0;
        } else {
          dirRef.current = v.y < 0 ? "up" : "down";
          flipRef.current = false;
        }
        animT.current += dt;

        // breadcrumbs for companions
        crumbDist.current += Math.hypot(dx, dy);
        if (crumbDist.current > 7) {
          crumbDist.current = 0;
          crumbs.current.unshift({ x: pos.current.x, y: pos.current.y });
          if (crumbs.current.length > 60) crumbs.current.pop();
        }
      }

      // companions follow trail
      if (cfg.companionsFollow) {
        companions.current.forEach((c, i) => {
          const idx = (i + 1) * 8;
          const target = crumbs.current[idx];
          if (target) {
            const ddx = target.x - c.x;
            const ddy = target.y - c.y;
            const d = Math.hypot(ddx, ddy);
            c.moving = d > 2;
            if (c.moving) {
              const step = Math.min(d, SPEED * dt);
              c.x += (ddx / d) * step;
              c.y += (ddy / d) * step;
              if (Math.abs(ddx) > Math.abs(ddy)) {
                c.dir = "side";
                c.flip = ddx < 0;
              } else {
                c.dir = ddy < 0 ? "up" : "down";
                c.flip = false;
              }
            }
          }
        });
      }

      // enemies wander
      const pBox = feetBox(pos.current.x, pos.current.y);
      for (const e of enemies.current) {
        if (!e.alive) continue;
        e.t -= dt;
        if (e.t <= 0) {
          e.t = 1 + Math.random() * 1.5;
          const dHome = Math.hypot(e.x - e.ox, e.y - e.oy);
          if (dHome > e.range) {
            const a = Math.atan2(e.oy - e.y, e.ox - e.x);
            e.vx = Math.cos(a) * 60;
            e.vy = Math.sin(a) * 60;
          } else {
            const a = Math.random() * Math.PI * 2;
            e.vx = Math.cos(a) * 55;
            e.vy = Math.sin(a) * 55;
          }
        }
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        // damage on contact
        const eBox = { x: e.x, y: e.y, w: 30, h: 24 };
        if (intersects(pBox, eBox) && Date.now() - lastHit.current > 1000) {
          lastHit.current = Date.now();
          setHealth((h) => Math.max(0, h - 1));
          // knockback
          const a = Math.atan2(pos.current.y - e.y, pos.current.x - e.x);
          const kx = Math.cos(a) * 40;
          const ky = Math.sin(a) * 40;
          if (!collides(pos.current.x + kx, pos.current.y)) pos.current.x += kx;
          if (!collides(pos.current.x, pos.current.y + ky)) pos.current.y += ky;
        }
      }

      // coin pickup
      if (!coinTakenRef.current && (!cfg.coinInChest || chestOpenedRef.current)) {
        const cBox = { x: cfg.coin.x - 8, y: cfg.coin.y - 8, w: 48, h: 48 };
        if (intersects(pBox, cBox)) {
          coinTakenRef.current = true;
          setCoinTaken(true);
          showDialog({ speaker: "MEMORY COIN", text: "You collected a Memory Coin! Now find the " + (cfg.exitStyle === "door" ? "door" : "portal") + "!", color: COLORS.coinOuter }, 3000);
        }
      }

      // exit
      const exitZone = { x: cfg.exit.x - 6, y: cfg.exit.y - 6, w: cfg.exit.w + 12, h: cfg.exit.h + 12 };
      if (intersects(pBox, exitZone)) {
        if (coinTakenRef.current && !doneRef.current) {
          doneRef.current = true;
          setTimeout(() => onComplete(), 600);
        } else if (!coinTakenRef.current && !exitHintShown.current) {
          exitHintShown.current = true;
          showDialog({ speaker: "TIME KEEPER", text: "Not so fast, Player 1. Find the Memory Coin first!", color: COLORS.grassHopper }, 3000);
        }
      }

      // dialog triggers
      const pcx = pos.current.x + dadW / 2;
      const pcy = pos.current.y + CHAR_H - 8;
      cfg.triggers.forEach((t, i) => {
        if (dialogsShown.current.has(i)) return;
        if (pcx >= t.x && pcx <= t.x + t.w && pcy >= t.y && pcy <= t.y + t.h) {
          dialogsShown.current.add(i);
          showDialog(t);
        }
      });

      // proximity indicators (NPC / chest)
      if (cfg.npcs.length) {
        let best = -1;
        let bestD = 80;
        cfg.npcs.forEach((n, i) => {
          const d = Math.hypot(n.x + 18 - pcx, n.y + 24 - pcy);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        setNearNpc(best);
      }
      if (cfg.chest && !chestOpenedRef.current) {
        const d = Math.hypot(cfg.chest.x + 24 - pcx, cfg.chest.y + 20 - pcy);
        setNearChest(d < 90);
      }

      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (dialogTimer.current) clearTimeout(dialogTimer.current);
    };
  }, []); // eslint-disable-line

  // level timer
  useEffect(() => {
    if (!cfg.timeLimit) return;
    const iv = setInterval(() => {
      if (doneRef.current) return;
      setTimeLeft((t) => {
        if (t <= 1) {
          showDialog({ speaker: "TIME KEEPER", text: "TIME'S UP! Back to the start with you!", color: COLORS.grassHopper }, 2500);
          resetLevel();
          return cfg.timeLimit!;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [cfg]); // eslint-disable-line

  // death reset
  useEffect(() => {
    if (health <= 0) {
      const t = setTimeout(() => resetLevel(), 500);
      return () => clearTimeout(t);
    }
  }, [health]); // eslint-disable-line

  const interact = () => {
    if (nearNpc >= 0 && cfg.npcs[nearNpc]) {
      const n = cfg.npcs[nearNpc];
      const color = n.who === "mum" ? COLORS.mumShirt : n.who === "tesh" ? COLORS.teshShirt : COLORS.jdShirt;
      showDialog({ speaker: n.who.toUpperCase(), text: n.dialog, color }, 4500);
      return;
    }
    if (nearChest && cfg.chest && !chestOpenedRef.current) {
      chestOpenedRef.current = true;
      setChestOpened(true);
      showDialog({ speaker: "TREASURE", text: "The chest creaks open... a Memory Coin shines inside!", color: COLORS.coinOuter }, 3000);
    }
  };

  const attack = () => {
    const pcx = pos.current.x + dadW / 2;
    const pcy = pos.current.y + CHAR_H / 2;
    for (const e of enemies.current) {
      if (!e.alive) continue;
      if (Math.hypot(e.x + 15 - pcx, e.y + 12 - pcy) < 75) {
        e.alive = false;
      }
    }
  };

  const buttons: ControlButton[] = [];
  if (cfg.npcs.length || cfg.chest) {
    buttons.push({ label: "INT", onPress: interact, color: COLORS.uiSuccess, testID: "control-interact" });
  }
  if (cfg.enemies.length) {
    buttons.push({ label: "ATK", onPress: attack, color: COLORS.uiDanger, testID: "control-action" });
  }

  // ---- camera
  const camX =
    cfg.worldW <= sw
      ? -(sw - cfg.worldW) / 2
      : Math.max(0, Math.min(cfg.worldW - sw, pos.current.x + dadW / 2 - sw / 2));
  const camY =
    cfg.worldH <= sh
      ? -(sh - cfg.worldH) / 2
      : Math.max(0, Math.min(cfg.worldH - sh, pos.current.y + CHAR_H / 2 - sh / 2));

  // ---- render helpers
  const frame = charFrame(movingRef.current, animT.current, tick);

  // floor alt tiles (checkerboard)
  const tiles: React.ReactNode[] = [];
  const tCols = Math.ceil(cfg.worldW / cfg.tile);
  const tRows = Math.ceil(cfg.worldH / cfg.tile);
  for (let r = 0; r < tRows; r++) {
    for (let c = 0; c < tCols; c++) {
      if ((r + c) % 2 === 0) continue;
      tiles.push(
        <View
          key={`t${r}-${c}`}
          style={{
            position: "absolute",
            left: c * cfg.tile,
            top: r * cfg.tile,
            width: cfg.tile,
            height: cfg.tile,
            backgroundColor: cfg.floorAlt,
          }}
        />
      );
    }
  }

  const coinVisible = !coinTaken && (!cfg.coinInChest || chestOpened);

  return (
    <View style={styles.container}>
      {/* World */}
      <View
        style={{
          position: "absolute",
          left: -camX,
          top: -camY,
          width: cfg.worldW,
          height: cfg.worldH,
          backgroundColor: cfg.floorBase,
        }}
      >
        {tiles}

        {/* Walls */}
        {cfg.walls.map((wl, i) => (
          <View key={`w${i}`} style={{ position: "absolute", left: wl.x, top: wl.y, width: wl.w, height: wl.h, backgroundColor: cfg.wallColor }}>
            <View style={{ position: "absolute", left: 0, top: 0, width: wl.w, height: Math.min(8, wl.h), backgroundColor: cfg.wallTop }} />
          </View>
        ))}

        {/* Exit: door or portal */}
        {cfg.exitStyle === "door" ? (
          <View
            style={{
              position: "absolute",
              left: cfg.exit.x,
              top: cfg.exit.y,
              width: cfg.exit.w,
              height: cfg.exit.h,
              backgroundColor: coinTaken ? "#c77dff" : "#3a2517",
              borderWidth: 3,
              borderColor: coinTaken ? "#f0aaff" : "#5c3a1c",
              alignItems: "center",
              justifyContent: "center",
            }}
            testID="exit-door"
          >
            <View style={{ width: 8, height: 8, backgroundColor: coinTaken ? "#fef9ef" : "#a97142", borderRadius: 4 }} />
          </View>
        ) : (
          <View style={{ position: "absolute", left: cfg.exit.x, top: cfg.exit.y, opacity: coinTaken ? 1 : 0.35 }} testID="exit-portal">
            <PixelSprite sprite={PORTAL} pixelSize={4} />
          </View>
        )}

        {/* Furniture */}
        {cfg.furniture.map((f, i) => (
          <Furniture key={`f${i}`} type={f.type} x={f.x} y={f.y} variant={f.variant} />
        ))}

        {/* Chest (levels with hidden coin) */}
        {cfg.chest ? <Furniture type="chest" x={cfg.chest.x} y={cfg.chest.y} open={chestOpened} /> : null}

        {/* Hopper cameo */}
        {cfg.hopperCameo ? (
          <View style={{ position: "absolute", left: cfg.hopperCameo.x, top: cfg.hopperCameo.y }}>
            <MiniHopper pixelSize={3} />
          </View>
        ) : null}

        {/* Memory Coin */}
        {coinVisible ? (
          <View
            style={{ position: "absolute", left: cfg.coin.x, top: cfg.coin.y + Math.sin(tick / 8) * 4 }}
            testID="memory-coin"
          >
            <View style={{ position: "absolute", left: 4, top: 34, width: 24, height: 6, backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 3 }} />
            <PixelSprite sprite={COIN} pixelSize={4} />
          </View>
        ) : null}

        {/* Stationary NPCs */}
        {cfg.npcs.map((n, i) => {
          const cs = CHARS[n.who];
          const idleFrame = charFrame(false, 0, tick + i * 23);
          return (
            <View key={`n${i}`} style={{ position: "absolute", left: n.x, top: n.y }}>
              <View style={{ position: "absolute", left: 4, top: CHAR_H - 6, width: cs.w * PX - 8, height: 8, backgroundColor: "rgba(0,0,0,0.25)", borderRadius: 4 }} />
              <PixelSprite sprite={cs.down[idleFrame]} pixelSize={PX} />
              {nearNpc === i ? (
                <View style={{ position: "absolute", top: -22, left: cs.w * PX / 2 - 8, backgroundColor: COLORS.uiPanel, borderWidth: 2, borderColor: COLORS.coinOuter, paddingHorizontal: 4 }}>
                  <PixelText size={10} color={COLORS.coinInner}>!</PixelText>
                </View>
              ) : null}
            </View>
          );
        })}

        {/* Companions (follow) */}
        {companions.current.map((c, i) => {
          const cs = CHARS[c.who];
          const cFrame = charFrame(c.moving, animT.current, tick + i * 17);
          return (
            <View key={`c${i}`} style={{ position: "absolute", left: c.x, top: c.y }}>
              <View style={{ position: "absolute", left: 4, top: CHAR_H - 6, width: cs.w * PX - 8, height: 8, backgroundColor: "rgba(0,0,0,0.25)", borderRadius: 4 }} />
              <PixelSprite sprite={cs[c.dir][cFrame]} pixelSize={PX} flipX={c.flip} />
            </View>
          );
        })}

        {/* Enemies */}
        {enemies.current.map((e, i) =>
          e.alive ? (
            <View key={`e${i}`} style={{ position: "absolute", left: e.x, top: e.y }}>
              <View style={{ position: "absolute", left: 2, top: 20, width: 26, height: 6, backgroundColor: "rgba(0,0,0,0.25)", borderRadius: 3 }} />
              <PixelSprite sprite={SLIME} pixelSize={3} />
            </View>
          ) : null
        )}

        {/* Chest hint */}
        {nearChest && cfg.chest && !chestOpened ? (
          <View style={{ position: "absolute", left: cfg.chest.x + 12, top: cfg.chest.y - 24, backgroundColor: COLORS.uiPanel, borderWidth: 2, borderColor: COLORS.coinOuter, paddingHorizontal: 4 }}>
            <PixelText size={10} color={COLORS.coinInner}>!</PixelText>
          </View>
        ) : null}

        {/* Player (Dad) */}
        <View style={{ position: "absolute", left: pos.current.x, top: pos.current.y }} testID="player-dad">
          <View style={{ position: "absolute", left: 5, top: CHAR_H - 6, width: dadW - 10, height: 8, backgroundColor: "rgba(0,0,0,0.28)", borderRadius: 4 }} />
          <PixelSprite sprite={CHARS.dad[dirRef.current][frame]} pixelSize={PX} flipX={flipRef.current} />
        </View>
      </View>

      {/* Damage flash */}
      {Date.now() - lastHit.current < 250 ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(230,57,70,0.35)" }]} />
      ) : null}

      <HUD
        memoryCount={coinTaken ? 1 : 0}
        level={level}
        health={health}
        extra={
          cfg.timeLimit ? (
            <View style={{ backgroundColor: COLORS.uiPanel, borderColor: COLORS.uiDanger, borderWidth: 2, paddingHorizontal: 10, paddingVertical: 6 }}>
              <PixelText size={12} color={COLORS.uiDanger} testID="time-left">
                TIME {timeLeft}
              </PixelText>
            </View>
          ) : null
        }
      />

      {/* Level name banner (first seconds) */}
      {tick < 140 ? (
        <View style={styles.levelName} pointerEvents="none">
          <PixelText size={14} color={COLORS.coinInner}>{cfg.name}</PixelText>
        </View>
      ) : null}

      {dialog ? <DialogBubble speaker={dialog.speaker} text={dialog.text} color={dialog.color} /> : null}

      <Pressable
        onPress={onExit}
        testID="btn-exit-level"
        style={styles.quitBtn}
      >
        <PixelText size={10}>QUIT</PixelText>
      </Pressable>

      <GameControls moveRef={joyRef} buttons={buttons} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0a1e", overflow: "hidden" },
  levelName: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  quitBtn: {
    position: "absolute",
    top: 10,
    right: 12,
    backgroundColor: COLORS.uiPanel,
    borderWidth: 2,
    borderColor: COLORS.uiText,
    paddingHorizontal: 8,
    paddingVertical: 4,
    zIndex: 40,
  },
});
