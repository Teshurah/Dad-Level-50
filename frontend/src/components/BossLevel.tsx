import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Pressable, Dimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { PixelSprite, CHARS, charFrame, CHAR_ROWS, GRASSHOPPER, ARCADE_BOSS, COIN, Dir } from "../game/sprites";
import { GameControls } from "./Controls";
import { HUD, DialogBubble } from "./HUD";

/**
 * Top-down boss arena for Level 5 (Arcade Fury) and Level 10 (The Time Keeper).
 * Dad moves freely with the joystick, gets close and presses ATK to strike.
 * Level 10 has 3 phases: chase+rings -> memory orbs (invulnerable) -> frenzy.
 */

const PX = 2;
const SPEED = 175;
const CHAR_H = CHAR_ROWS * PX;
const M = 26; // arena wall thickness

interface BossLevelProps {
  level: 5 | 10;
  onComplete: () => void;
  onExit: () => void;
}

export function BossLevel({ level, onComplete, onExit }: BossLevelProps) {
  const { width: sw, height: sh } = Dimensions.get("window");
  const isBoss = level === 10;
  const bossSprite = isBoss ? GRASSHOPPER : ARCADE_BOSS;
  const bossPx = isBoss ? 5 : 4;
  const bossW = (bossSprite[0]?.length ?? 16) * bossPx;
  const bossH = bossSprite.length * bossPx;
  const dadW = CHARS.dad.w * PX;
  const maxHP = isBoss ? 9 : 5;

  // player
  const pos = useRef({ x: sw / 2 - dadW / 2, y: sh - 150 });
  const dirRef = useRef<Dir>("up");
  const flipRef = useRef(false);
  const movingRef = useRef(false);
  const animT = useRef(0);
  const joyRef = useRef({ x: 0, y: 0 });
  const lastHit = useRef(0);
  const lastAtk = useRef(0);

  // boss
  const boss = useRef({ x: sw / 2 - bossW / 2, y: 80, vx: 0, vy: 0, dashT: 0 });
  const bossHP = useRef(maxHP);
  const bossFlash = useRef(0);
  const projectiles = useRef<{ x: number; y: number; vx: number; vy: number }[]>([]);
  const rings = useRef<{ x: number; y: number; r: number }[]>([]);
  const orbs = useRef<{ x: number; y: number; taken: boolean }[]>([]);
  const nextProj = useRef(Date.now() + 2200);
  const nextRing = useRef(Date.now() + 3200);
  const nextTele = useRef(Date.now() + 1800);

  const [tick, setTick] = useState(0);
  const [playerHP, setPlayerHP] = useState(3);
  const [bossHPState, setBossHPState] = useState(maxHP);
  const [phase, setPhase] = useState(1);
  const phaseRef = useRef(1);
  const [orbsCollected, setOrbsCollected] = useState(0);
  const orbsCollectedRef = useRef(0);
  const [won, setWon] = useState(false);
  const wonRef = useRef(false);
  const [dialog, setDialog] = useState<{ speaker: string; text: string; color?: string } | null>(null);
  const dialogTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showDialog(d: { speaker: string; text: string; color?: string }, ms = 3500) {
    if (dialogTimer.current) clearTimeout(dialogTimer.current);
    setDialog(d);
    dialogTimer.current = setTimeout(() => setDialog(null), ms);
  }

  useEffect(() => {
    showDialog(
      isBoss
        ? { speaker: "TIME KEEPER", text: "So you've come, Player 1. Fifty years of memories... prove they made you strong!", color: COLORS.grassHopper }
        : { speaker: "JD", text: "Uhh... the arcade machine is ALIVE?! DAD! Get close and PUNCH IT!", color: COLORS.jdShirt }
    );
  }, []); // eslint-disable-line

  function damagePlayer() {
    if (Date.now() - lastHit.current < 900) return;
    lastHit.current = Date.now();
    setPlayerHP((h) => Math.max(0, h - 1));
  }

  useEffect(() => {
    let last = Date.now();
    let raf: number;
    const loop = () => {
      const now = Date.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // ---- player movement (clamped to arena)
      const v = joyRef.current;
      const mag = Math.hypot(v.x, v.y);
      movingRef.current = mag > 0.05;
      if (movingRef.current) {
        pos.current.x += (v.x / (mag || 1)) * SPEED * dt * mag;
        pos.current.y += (v.y / (mag || 1)) * SPEED * dt * mag;
        pos.current.x = Math.max(M, Math.min(sw - M - dadW, pos.current.x));
        pos.current.y = Math.max(M + 40, Math.min(sh - M - CHAR_H, pos.current.y));
        if (Math.abs(v.x) > Math.abs(v.y)) {
          dirRef.current = "side";
          flipRef.current = v.x < 0;
        } else {
          dirRef.current = v.y < 0 ? "up" : "down";
          flipRef.current = false;
        }
        animT.current += dt;
      }

      const pcx = pos.current.x + dadW / 2;
      const pcy = pos.current.y + CHAR_H / 2;
      const bcx = boss.current.x + bossW / 2;
      const bcy = boss.current.y + bossH / 2;
      const ph = phaseRef.current;

      if (!wonRef.current) {
        // ---- boss AI
        if (isBoss && ph === 2) {
          // teleport phase: hop around dropping memory orbs
          if (now > nextTele.current) {
            nextTele.current = now + 1800;
            if (orbs.current.length < 3) {
              orbs.current.push({ x: bcx - 12, y: bcy - 12, taken: false });
            }
            boss.current.x = M + 40 + Math.random() * (sw - M * 2 - 80 - bossW);
            boss.current.y = M + 50 + Math.random() * (sh - M * 2 - 140 - bossH);
          }
        } else {
          // chase player
          const chaseSpeed = ph === 3 ? 110 : isBoss ? 75 : 60;
          const a = Math.atan2(pcy - bcy, pcx - bcx);
          boss.current.dashT -= dt;
          const dashMul = boss.current.dashT > 0 ? 3.2 : 1;
          boss.current.x += Math.cos(a) * chaseSpeed * dashMul * dt;
          boss.current.y += Math.sin(a) * chaseSpeed * dashMul * dt;
          boss.current.x = Math.max(M, Math.min(sw - M - bossW, boss.current.x));
          boss.current.y = Math.max(M + 36, Math.min(sh - M - bossH, boss.current.y));
          if (boss.current.dashT <= -2.6) boss.current.dashT = 0.4; // periodic dash

          // projectiles
          if (now > nextProj.current) {
            nextProj.current = now + (ph === 3 ? 1000 : 1700);
            const pa = Math.atan2(pcy - bcy, pcx - bcx);
            projectiles.current.push({ x: bcx, y: bcy, vx: Math.cos(pa) * 190, vy: Math.sin(pa) * 190 });
          }
          // rings (level 10 only)
          if (isBoss && now > nextRing.current) {
            nextRing.current = now + (ph === 3 ? 2600 : 3600);
            rings.current.push({ x: bcx, y: bcy, r: 24 });
          }
        }

        // boss contact damage
        if (Math.hypot(pcx - bcx, pcy - bcy) < (bossW + dadW) / 2 - 6) {
          damagePlayer();
          // push player away
          const a = Math.atan2(pcy - bcy, pcx - bcx);
          pos.current.x = Math.max(M, Math.min(sw - M - dadW, pos.current.x + Math.cos(a) * 60));
          pos.current.y = Math.max(M + 40, Math.min(sh - M - CHAR_H, pos.current.y + Math.sin(a) * 60));
        }
      }

      // ---- projectiles
      for (const p of projectiles.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (Math.hypot(p.x - pcx, p.y - pcy) < 22) {
          damagePlayer();
          p.x = -9999;
        }
      }
      projectiles.current = projectiles.current.filter((p) => p.x > -100 && p.x < sw + 100 && p.y > -100 && p.y < sh + 100);

      // ---- rings
      for (const r of rings.current) {
        r.r += 200 * dt;
        const d = Math.hypot(pcx - r.x, pcy - r.y);
        if (Math.abs(d - r.r) < 14) damagePlayer();
      }
      rings.current = rings.current.filter((r) => r.r < Math.max(sw, sh) * 0.7);

      // ---- orbs pickup (phase 2)
      if (isBoss && ph === 2) {
        for (const o of orbs.current) {
          if (!o.taken && Math.hypot(o.x + 12 - pcx, o.y + 12 - pcy) < 36) {
            o.taken = true;
            orbsCollectedRef.current += 1;
            setOrbsCollected(orbsCollectedRef.current);
          }
        }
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

  // phase transitions
  useEffect(() => {
    if (!isBoss) {
      if (bossHPState <= 0 && !won) {
        wonRef.current = true;
        setWon(true);
        showDialog({ speaker: "JD", text: "TKO!! DAD IS THE ARCADE KING! Nobody beats Dad at games. NOBODY.", color: COLORS.jdShirt });
      }
      return;
    }
    if (bossHPState <= 6 && phase === 1) {
      phaseRef.current = 2;
      setPhase(2);
      showDialog({ speaker: "TESH", text: "He's dropping memory orbs! Grab all 3 — logically that's his weakness.", color: COLORS.teshShirt });
    }
    if (orbsCollected >= 3 && phase === 2) {
      phaseRef.current = 3;
      setPhase(3);
      showDialog({ speaker: "MUM", text: "Now, love! He's weak! Give it everything you've got!", color: COLORS.mumShirt });
    }
    if (bossHPState <= 0 && !won) {
      wonRef.current = true;
      setWon(true);
      showDialog({ speaker: "TIME KEEPER", text: "LEVEL 50... UNLOCKED. Well played, Player 1. Well played.", color: COLORS.grassHopper });
    }
  }, [bossHPState, phase, orbsCollected, isBoss, won]); // eslint-disable-line

  // death reset
  useEffect(() => {
    if (playerHP <= 0) {
      const t = setTimeout(() => {
        pos.current = { x: sw / 2 - dadW / 2, y: sh - 150 };
        boss.current = { x: sw / 2 - bossW / 2, y: 80, vx: 0, vy: 0, dashT: 0 };
        bossHP.current = maxHP;
        setBossHPState(maxHP);
        setPlayerHP(3);
        phaseRef.current = 1;
        setPhase(1);
        orbsCollectedRef.current = 0;
        setOrbsCollected(0);
        orbs.current = [];
        projectiles.current = [];
        rings.current = [];
      }, 500);
      return () => clearTimeout(t);
    }
  }, [playerHP]); // eslint-disable-line

  useEffect(() => {
    if (won) {
      const t = setTimeout(() => onComplete(), 2200);
      return () => clearTimeout(t);
    }
  }, [won, onComplete]);

  const attack = () => {
    if (wonRef.current) return;
    if (Date.now() - lastAtk.current < 400) return;
    lastAtk.current = Date.now();
    const pcx = pos.current.x + dadW / 2;
    const pcy = pos.current.y + CHAR_H / 2;
    const bcx = boss.current.x + bossW / 2;
    const bcy = boss.current.y + bossH / 2;
    if (Math.hypot(pcx - bcx, pcy - bcy) < (bossW + dadW) / 2 + 42) {
      if (isBoss && phaseRef.current === 2) {
        showDialog({ speaker: "TESH", text: "He's invulnerable! Get the orbs first!", color: COLORS.teshShirt }, 2000);
        return;
      }
      bossHP.current -= 1;
      setBossHPState(bossHP.current);
      bossFlash.current = Date.now();
      // knockback boss
      const a = Math.atan2(bcy - pcy, bcx - pcx);
      boss.current.x = Math.max(M, Math.min(sw - M - bossW, boss.current.x + Math.cos(a) * 56));
      boss.current.y = Math.max(M + 36, Math.min(sh - M - bossH, boss.current.y + Math.sin(a) * 56));
    }
  };

  const frame = charFrame(movingRef.current, animT.current, tick);
  const floorBase = isBoss ? "#241c3f" : "#1e1633";
  const floorAlt = isBoss ? "#2a2149" : "#241b3d";
  const tile = 70;

  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < Math.ceil(sh / tile); r++) {
    for (let c = 0; c < Math.ceil(sw / tile); c++) {
      if ((r + c) % 2 === 0) continue;
      tiles.push(
        <View key={`t${r}${c}`} style={{ position: "absolute", left: c * tile, top: r * tile, width: tile, height: tile, backgroundColor: floorAlt }} />
      );
    }
  }

  const companionsLine = [
    { who: "mum" as const, x: M + 10 },
    { who: "tesh" as const, x: M + 56 },
    { who: "jd" as const, x: M + 100 },
  ];

  return (
    <View style={[styles.container, { backgroundColor: floorBase }]}>
      {tiles}

      {/* Arena walls */}
      <View style={[styles.wall, { left: 0, top: 0, width: sw, height: M }]} />
      <View style={[styles.wall, { left: 0, top: sh - M, width: sw, height: M }]} />
      <View style={[styles.wall, { left: 0, top: 0, width: M, height: sh }]} />
      <View style={[styles.wall, { left: sw - M, top: 0, width: M, height: sh }]} />

      {/* Companions cheering at the bottom-left edge */}
      {companionsLine.map((c) => (
        <View key={c.who} style={{ position: "absolute", left: c.x, top: sh - M - CHAR_H - 6, transform: [{ translateY: Math.floor(tick / 20) % 2 === 0 ? 0 : -3 }] }}>
          <PixelSprite sprite={CHARS[c.who].down[0]} pixelSize={2} />
        </View>
      ))}

      {/* Rings */}
      {rings.current.map((r, i) => (
        <View
          key={`r${i}`}
          pointerEvents="none"
          style={{
            position: "absolute",
            left: r.x - r.r,
            top: r.y - r.r,
            width: r.r * 2,
            height: r.r * 2,
            borderRadius: r.r,
            borderWidth: 5,
            borderColor: COLORS.uiDanger,
            opacity: Math.max(0.15, 1 - r.r / 420),
          }}
        />
      ))}

      {/* Projectiles */}
      {projectiles.current.map((p, i) => (
        <View key={`p${i}`} style={{ position: "absolute", left: p.x - 7, top: p.y - 7, width: 14, height: 14, backgroundColor: COLORS.portal, borderWidth: 2, borderColor: COLORS.portalCore }} />
      ))}

      {/* Memory orbs (phase 2) */}
      {orbs.current.filter((o) => !o.taken).map((o, i) => (
        <View key={`o${i}`} style={{ position: "absolute", left: o.x, top: o.y + Math.sin(tick / 8) * 3 }}>
          <PixelSprite sprite={COIN} pixelSize={3} />
        </View>
      ))}

      {/* Boss */}
      <View style={{ position: "absolute", left: boss.current.x, top: boss.current.y, opacity: Date.now() - bossFlash.current < 150 ? 0.4 : 1 }} testID="boss-sprite">
        <View style={{ position: "absolute", left: 6, top: bossH - 8, width: bossW - 12, height: 10, backgroundColor: "rgba(0,0,0,0.3)", borderRadius: 5 }} />
        <PixelSprite sprite={bossSprite} pixelSize={bossPx} />
      </View>

      {/* Player */}
      <View style={{ position: "absolute", left: pos.current.x, top: pos.current.y }} testID="player-dad">
        <View style={{ position: "absolute", left: 5, top: CHAR_H - 6, width: dadW - 10, height: 8, backgroundColor: "rgba(0,0,0,0.28)", borderRadius: 4 }} />
        <PixelSprite sprite={CHARS.dad[dirRef.current][frame]} pixelSize={PX} flipX={flipRef.current} />
      </View>

      {/* Boss HP bar */}
      <View style={{ position: "absolute", top: 12, left: sw / 2 - 110, width: 220, backgroundColor: COLORS.uiPanel, borderWidth: 2, borderColor: COLORS.uiText, padding: 4, zIndex: 30 }}>
        <PixelText size={10} color={COLORS.uiText}>
          {isBoss ? "TIME KEEPER" : "ARCADE FURY"} {isBoss ? `— PHASE ${phase}` : ""}
        </PixelText>
        <View style={{ height: 10, backgroundColor: COLORS.uiBg, marginTop: 4, borderWidth: 1, borderColor: COLORS.uiText }}>
          <View testID="enemy-hp-bar" style={{ height: 8, width: `${(bossHPState / maxHP) * 100}%`, backgroundColor: phase === 2 ? COLORS.uiTextDim : COLORS.uiDanger }} />
        </View>
        {isBoss && phase === 2 ? (
          <PixelText size={9} color={COLORS.coinInner}>ORBS {orbsCollected}/3</PixelText>
        ) : null}
      </View>

      {/* Damage flash */}
      {Date.now() - lastHit.current < 250 ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(230,57,70,0.35)" }]} />
      ) : null}

      <HUD memoryCount={won ? 1 : 0} level={level} health={playerHP} />

      {won ? (
        <View style={styles.wonOverlay}>
          <View style={styles.wonPanel}>
            <PixelText size={22} color={COLORS.coinInner}>{isBoss ? "LEVEL 50 UNLOCKED" : "K.O.!"}</PixelText>
            <View style={{ marginTop: 8, marginBottom: 6 }}>
              <PixelSprite sprite={COIN} pixelSize={4} />
            </View>
            <PixelText size={12} color={COLORS.uiText}>MEMORY COIN #{level}</PixelText>
          </View>
        </View>
      ) : null}

      {dialog ? <DialogBubble speaker={dialog.speaker} text={dialog.text} color={dialog.color} /> : null}

      <Pressable onPress={onExit} testID="btn-exit-level" style={styles.quitBtn}>
        <PixelText size={10}>QUIT</PixelText>
      </Pressable>

      <GameControls
        moveRef={joyRef}
        buttons={[{ label: "ATK", onPress: attack, color: COLORS.uiDanger, testID: "control-action" }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: "hidden" },
  wall: {
    position: "absolute",
    backgroundColor: "#161129",
    borderColor: "#3a2f5c",
    borderWidth: 2,
  },
  wonOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 60,
  },
  wonPanel: {
    backgroundColor: COLORS.uiPanel,
    borderWidth: 4,
    borderColor: COLORS.uiBorder,
    padding: 24,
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
