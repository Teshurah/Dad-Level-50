import React, { useEffect, useRef, useState } from "react";
import { View, Image, StyleSheet, Pressable, Dimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { PixelSprite, ARCADE_BOSS, COIN } from "../game/sprites";
import { CharacterSprite, CHAR_SIZES, CharDir } from "./CharacterSprite";
import { GameControls } from "./Controls";
import { HUD, DialogBubble, SpeechBubble } from "./HUD";
import { playSfx } from "../game/audio";
import { WORLD, HICCUP_COOLDOWN_MS } from "../game/world-assets";
import { loadProgress } from "../game/memories";

/**
 * Top-down boss arena for Level 5 (Arcade Fury) and Level 10 (The Time Keeper).
 * Dad moves freely with the joystick, gets close and presses ATK to strike.
 * Level 10 has 3 phases: chase+rings -> memory orbs (invulnerable) -> frenzy.
 */

const SPEED = 175;
const PLAYER_W = CHAR_SIZES.dad.w;
const CHAR_H = CHAR_SIZES.dad.h;
const M = 26; // arena wall thickness

interface BossLevelProps {
  level: 5 | 10;
  onComplete: () => void;
  onExit: () => void;
}

export function BossLevel({ level, onComplete, onExit }: BossLevelProps) {
  const { width: sw, height: sh } = Dimensions.get("window");
  const isBoss = level === 10;
  const bossPx = 4;
  const bossW = isBoss ? 150 : (ARCADE_BOSS[0]?.length ?? 12) * bossPx;
  const bossH = isBoss ? 105 : ARCADE_BOSS.length * bossPx;
  const dadW = PLAYER_W;
  const maxHP = isBoss ? 9 : 5;

  // player
  const pos = useRef({ x: sw / 2 - dadW / 2, y: sh - 150 });
  const flipRef = useRef(false);
  const dirRef = useRef<CharDir>("up");
  const movingRef = useRef(false);
  const animT = useRef(0);
  const joyRef = useRef({ x: 0, y: 0 });
  const lastHit = useRef(0);
  const lastAtk = useRef(0);

  // boss
  const boss = useRef({ x: sw / 2 - bossW / 2, y: level === 10 ? -bossH - 40 : 80, vx: 0, vy: 0, dashT: 0 });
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
  const intro = useRef({ active: level === 10, t: 0, landed: false });
  const shake = useRef(0);
  const [hasHiccup, setHasHiccup] = useState(false);
  const hiccupCd = useRef(0);
  const hh = useRef<{ active: boolean; x: number; y: number } | null>(null);
  useEffect(() => {
    loadProgress().then((pr) => setHasHiccup(pr.highestLevel >= 5));
  }, []);
  const [dialog, setDialog] = useState<{ speaker: string; text: string; color?: string } | null>(null);
  const dialogTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const familySpeech = useRef<Partial<Record<"mum" | "tesh" | "jd", { text: string; until: number }>>>({});

  const FAMILY: Record<string, "mum" | "tesh" | "jd"> = { MUM: "mum", TESH: "tesh", JD: "jd" };

  function showDialog(d: { speaker: string; text: string; color?: string }, ms = 3500) {
    playSfx("dialog");
    const who = FAMILY[d.speaker];
    if (who) {
      // family members speak from the sidelines via speech bubbles
      familySpeech.current[who] = { text: d.text, until: Date.now() + ms + 800 };
      return;
    }
    if (dialogTimer.current) clearTimeout(dialogTimer.current);
    setDialog(d);
    dialogTimer.current = setTimeout(() => setDialog(null), ms);
  }

  useEffect(() => {
    if (isBoss) {
      const t = setTimeout(
        () =>
          showDialog({ speaker: "TIME KEEPER", text: "So you've come, Player 1. Fifty years of memories... prove they made you strong!", color: COLORS.grassHopper }),
        2600
      );
      return () => clearTimeout(t);
    }
    showDialog({ speaker: "JD", text: "THE ARCADE MACHINE IS ALIVE?! Nope. NOPE. Dad — get close and PUNCH IT!!", color: COLORS.jdShirt });
  }, []); // eslint-disable-line

  function damagePlayer() {
    if (Date.now() - lastHit.current < 900) return;
    lastHit.current = Date.now();
    playSfx("hit");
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
        }
        animT.current += dt;
      }

      const pcx = pos.current.x + dadW / 2;
      const pcy = pos.current.y + CHAR_H / 2;
      const bcx = boss.current.x + bossW / 2;
      const bcy = boss.current.y + bossH / 2;
      const ph = phaseRef.current;

      // ---- dramatic entrance (Level 10)
      if (intro.current.active) {
        intro.current.t += dt;
        if (!intro.current.landed) {
          // the Time Keeper crashes down from the darkness
          const target = 80;
          boss.current.y += (900 + intro.current.t * 1800) * dt;
          if (boss.current.y >= target) {
            boss.current.y = target;
            intro.current.landed = true;
            shake.current = 0.7;
            rings.current.push({ x: boss.current.x + bossW / 2, y: boss.current.y + bossH / 2, r: 20 });
            playSfx("hit");
          }
        }
        if (intro.current.t > 2.6) intro.current.active = false;
      }
      if (shake.current > 0) shake.current = Math.max(0, shake.current - dt);

      if (!wonRef.current && !intro.current.active) {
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
            playSfx("coin");
            orbsCollectedRef.current += 1;
            setOrbsCollected(orbsCollectedRef.current);
          }
        }
      }

      // Hiccup rolls into the boss
      const roll = hh.current;
      if (roll && roll.active) {
        const rbx = boss.current.x + bossW / 2;
        const rby = boss.current.y + bossH / 2;
        const rd = Math.hypot(rbx - roll.x, rby - roll.y);
        if (rd < bossW / 2) {
          roll.active = false;
          if (!(isBoss && phaseRef.current === 2)) {
            playSfx("hit");
            bossHP.current = Math.max(0, bossHP.current - 2);
            setBossHPState(bossHP.current);
            bossFlash.current = Date.now();
            const ka = Math.atan2(rby - roll.y, rbx - roll.x);
            boss.current.x = Math.max(M, Math.min(sw - M - bossW, boss.current.x + Math.cos(ka) * 90));
            boss.current.y = Math.max(M + 36, Math.min(sh - M - bossH, boss.current.y + Math.sin(ka) * 90));
          }
        } else {
          roll.x += ((rbx - roll.x) / rd) * 340 * dt;
          roll.y += ((rby - roll.y) / rd) * 340 * dt;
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
        showDialog({ speaker: "JD", text: "TKO!! Okay that was... actually really cool. Don't tell anyone I said that.", color: COLORS.jdShirt });
      }
      return;
    }
    if (bossHPState <= 6 && phase === 1) {
      phaseRef.current = 2;
      setPhase(2);
      showDialog({ speaker: "TESH", text: "He's dropping memory orbs! Grab all 3 — classic boss mechanic, this is SO cool!", color: COLORS.teshShirt });
    }
    if (orbsCollected >= 3 && phase === 2) {
      phaseRef.current = 3;
      setPhase(3);
      showDialog({ speaker: "MUM", text: "Now, Indren! He's weak! Give it everything you've got!", color: COLORS.mumShirt });
    }
    if (bossHPState <= 0 && !won) {
      wonRef.current = true;
      setWon(true);
      playSfx("victory");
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
        showDialog({ speaker: "TESH", text: "He's invulnerable! Orbs first — every boss has a gimmick!", color: COLORS.teshShirt }, 2000);
        return;
      }
      playSfx("hit");
      bossHP.current -= 1;
      setBossHPState(bossHP.current);
      bossFlash.current = Date.now();
      // knockback boss
      const a = Math.atan2(bcy - pcy, bcx - pcx);
      boss.current.x = Math.max(M, Math.min(sw - M - bossW, boss.current.x + Math.cos(a) * 56));
      boss.current.y = Math.max(M + 36, Math.min(sh - M - bossH, boss.current.y + Math.sin(a) * 56));
    }
  };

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
    { who: "mum" as const, x: 175 },
    { who: "tesh" as const, x: 218 },
    { who: "jd" as const, x: 264 },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: floorBase },
        shake.current > 0
          ? { transform: [{ translateX: Math.sin(tick * 2.1) * shake.current * 9 }, { translateY: Math.cos(tick * 1.7) * shake.current * 7 }] }
          : null,
      ]}
    >
      {isBoss ? (
        <Image source={WORLD.caveBg} style={[StyleSheet.absoluteFillObject as any, { width: sw, height: sh }]} resizeMode="cover" />
      ) : (
        tiles
      )}

      {/* Arena walls */}
      <View style={[styles.wall, { left: 0, top: 0, width: sw, height: M }]} />
      <View style={[styles.wall, { left: 0, top: sh - M, width: sw, height: M }]} />
      <View style={[styles.wall, { left: 0, top: 0, width: M, height: sh }]} />
      <View style={[styles.wall, { left: sw - M, top: 0, width: M, height: sh }]} />

      {/* Companions cheering at the bottom-left edge */}
      {companionsLine.map((c, i) => (
        <View key={c.who} style={{ position: "absolute", left: c.x, top: sh - M - CHAR_SIZES[c.who].h - 6, transform: [{ translateY: Math.floor(tick / 20) % 2 === 0 ? 0 : -3 }] }}>
          <CharacterSprite who={c.who} moving={false} tick={tick + i * 13} />
        </View>
      ))}

      {/* Family speech bubbles from the sidelines */}
      {companionsLine.map((c) => {
        const sp = familySpeech.current[c.who];
        if (!sp || Date.now() > sp.until) return null;
        return (
          <SpeechBubble
            key={`fs${c.who}`}
            x={c.x + CHAR_SIZES[c.who].w / 2 + 60}
            y={sh - M - CHAR_SIZES[c.who].h - 4}
            speaker={c.who.toUpperCase()}
            text={sp.text}
            color={c.who === "mum" ? COLORS.mumShirt : c.who === "tesh" ? COLORS.teshShirt : COLORS.jdShirt}
          />
        );
      })}

      {/* Rings */}
      {rings.current.map((r, i) => (
        <View
          key={`r${i}`}
          style={{
            pointerEvents: "none",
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
        <View style={{ position: "absolute", left: 6, top: bossH - 8, width: bossW - 12, height: 10, backgroundColor: "rgba(0,0,0,0.35)", borderRadius: 5 }} />
        {isBoss ? (
          <Image source={WORLD.villain} style={{ width: bossW, height: bossH, transform: [{ translateY: Math.sin(tick / 7) * 3 }] }} resizeMode="contain" />
        ) : (
          <PixelSprite sprite={ARCADE_BOSS} pixelSize={bossPx} />
        )}
      </View>

      {/* Hiccup rolling */}
      {hh.current && hh.current.active ? (
        <View style={{ position: "absolute", left: hh.current.x - 18, top: hh.current.y - 15, zIndex: 25 }}>
          <Image source={WORLD.hiccup} style={{ width: 36, height: 30, transform: [{ rotate: `${(tick * 40) % 360}deg` }] }} resizeMode="contain" />
        </View>
      ) : null}

      {/* Player */}
      <View style={{ position: "absolute", left: pos.current.x, top: pos.current.y }} testID="player-dad">
        <View style={{ position: "absolute", left: 2, top: CHAR_H - 5, width: dadW - 4, height: 8, backgroundColor: "rgba(0,0,0,0.28)", borderRadius: 4 }} />
        <CharacterSprite who="dad" moving={movingRef.current} tick={tick} flip={flipRef.current} dir={dirRef.current} />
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
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(230,57,70,0.35)", pointerEvents: "none" as const }]} />
      ) : null}

      <HUD memoryCount={won ? 1 : 0} level={level} health={playerHP} />

      {isBoss && intro.current.active && intro.current.landed ? (
        <View style={{ position: "absolute", top: "34%", left: 0, right: 0, alignItems: "center", zIndex: 55 }} testID="boss-intro-banner">
          <PixelText size={26} color={COLORS.uiDanger}>THE TIME KEEPER</PixelText>
          <PixelText size={11} color={COLORS.uiTextDim} style={{ marginTop: 6 }}>KEEPER OF 50 YEARS</PixelText>
        </View>
      ) : null}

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
        buttons={[
          { label: "ATK", onPress: attack, color: COLORS.uiDanger, testID: "control-action" },
          ...(hasHiccup
            ? [
                {
                  label: Date.now() < hiccupCd.current ? String(Math.max(1, Math.ceil((hiccupCd.current - Date.now()) / 1000))) : "HOG",
                  onPress: () => {
                    if (Date.now() < hiccupCd.current || wonRef.current) return;
                    hiccupCd.current = Date.now() + HICCUP_COOLDOWN_MS;
                    hh.current = { active: true, x: pos.current.x + dadW / 2, y: pos.current.y + CHAR_H / 2 };
                    playSfx("dialog");
                  },
                  color: Date.now() < hiccupCd.current ? COLORS.uiTextDim : "#c98a4b",
                  testID: "control-hiccup",
                },
              ]
            : []),
        ]}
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
