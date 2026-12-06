import React, { useEffect, useRef, useState } from "react";
import { View, Image, StyleSheet, useWindowDimensions } from "react-native";
import { COLORS } from "../game/colors";
import { PixelText } from "./RetroUI";
import { PixelSprite, COIN, PORTAL, SLIME } from "../game/sprites";
import { CharacterSprite, CHAR_SIZES, CharDir } from "./CharacterSprite";
import { GameControls, ControlButton } from "./Controls";
import { HUD, DialogBubble, MiniHopper, SpeechBubble } from "./HUD";
import { Furniture, FURN } from "./Furniture";
import { ADVENTURE_LEVELS, Rect, NPCWho } from "../game/levels";
import { playSfx } from "../game/audio";
import { WORLD, HICCUP_COOLDOWN_MS } from "../game/world-assets";
import { loadProgress } from "../game/memories";
import { MemoryUnlock } from "./MemoryUnlock";

const SPEED = 170;
const NPC_WALK_SPEED = 120;
const NPC_WANDER_SPEED = 45;
const PLAYER_W = CHAR_SIZES.dad.w;
const PLAYER_H = CHAR_SIZES.dad.h;

const NPC_COLORS: Record<NPCWho, string> = {
  mum: COLORS.mumShirt,
  tesh: COLORS.teshShirt,
  jd: COLORS.jdShirt,
};

function intersects(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

interface NPCState {
  who: NPCWho;
  x: number;
  y: number;
  home: { x: number; y: number };
  wanderR: number;
  target: { x: number; y: number } | null;
  gotoTarget: { x: number; y: number } | null;
  wanderT: number;
  stuckT: number;
  flip: boolean;
  dir: CharDir;
  moving: boolean;
}

interface AdventureLevelProps {
  level: number;
  onComplete: () => void;
  onExit: () => void;
  baseCoins?: number;
}

export function AdventureLevel({ level, onComplete, onExit, baseCoins = 0 }: AdventureLevelProps) {
  const cfg = ADVENTURE_LEVELS[level];
  const { width: sw, height: sh } = useWindowDimensions();

  // ---- refs (mutated every frame)
  const pos = useRef({ x: cfg.playerStart.x, y: cfg.playerStart.y });
  const flipRef = useRef(false);
  const dirRef = useRef<CharDir>("down");
  const movingRef = useRef(false);
  const animT = useRef(0);
  const joyRef = useRef({ x: 0, y: 0 });
  const lastHit = useRef(0);

  const makeNpcs = (): NPCState[] =>
    cfg.npcs.map((n) => ({
      who: n.who,
      x: n.x,
      y: n.y,
      home: { x: n.x, y: n.y },
      wanderR: n.wander ?? 50,
      target: null,
      gotoTarget: null,
      wanderT: 1 + Math.random() * 2,
      stuckT: 0,
      flip: false,
      dir: "down" as CharDir,
      moving: false,
    }));
  const npcs = useRef<NPCState[]>(makeNpcs());
  const speech = useRef<Partial<Record<NPCWho, { text: string; until: number }>>>({});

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
  const [showMemory, setShowMemory] = useState(false);
  const pausedRef = useRef(false);
  const coinTakenAt = useRef(0);
  const tipsShown = useRef(0);
  const notesTotal = cfg.collectibles?.length ?? 0;
  const notesTakenRef = useRef<boolean[]>((cfg.collectibles ?? []).map(() => false));
  const [noteCount, setNoteCount] = useState(0);
  const noteCountRef = useRef(0);
  const [chestOpened, setChestOpened] = useState(false);
  const chestOpenedRef = useRef(false);
  const [dialog, setDialog] = useState<{ speaker: string; text: string; color?: string } | null>(null);
  const dialogTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [timeLeft, setTimeLeft] = useState(cfg.timeLimit ?? 0);
  const [nearNpc, setNearNpc] = useState<number>(-1);
  const [nearChest, setNearChest] = useState(false);
  const [hasHiccup, setHasHiccup] = useState(false);
  const bornAt = useRef(Date.now());
  const pet = useRef({ x: cfg.playerStart.x - 44, y: cfg.playerStart.y + 30, flip: false, moving: false });
  const hiccupCd = useRef(0);
  const hh = useRef<{ active: boolean; x: number; y: number; tx: number; ty: number; target: number } | null>(null);

  useEffect(() => {
    loadProgress().then((pr) => setHasHiccup(pr.highestLevel >= 6));
  }, []);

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

  // top-of-screen panel — only for bodiless speakers (Time Keeper, narrator)
  function showDialog(d: { speaker: string; text: string; color?: string }, ms = 3800) {
    if (dialogTimer.current) clearTimeout(dialogTimer.current);
    setDialog(d);
    playSfx("dialog");
    dialogTimer.current = setTimeout(() => setDialog(null), ms);
  }

  // speech bubble above a family member
  function speak(who: NPCWho, text: string, ms = 4600) {
    speech.current[who] = { text, until: Date.now() + ms };
    playSfx("dialog");
  }

  function feetBox(x: number, y: number, w: number, h: number): Rect {
    return { x: x + 4, y: y + h - 18, w: w - 8, h: 18 };
  }

  function collidesBox(box: Rect): boolean {
    if (box.x < 0 || box.y < 0 || box.x + box.w > cfg.worldW || box.y + box.h > cfg.worldH) return true;
    for (const s of solids.current) {
      if (intersects(box, s)) return true;
    }
    return false;
  }

  function playerCollides(x: number, y: number): boolean {
    const box = feetBox(x, y, PLAYER_W, PLAYER_H);
    if (collidesBox(box)) return true;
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
    speech.current = {};
    npcs.current = makeNpcs();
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

      if (pausedRef.current) {
        raf = requestAnimationFrame(loop);
        return;
      }

      const v = joyRef.current;
      const mag = Math.hypot(v.x, v.y);
      movingRef.current = mag > 0.05;

      if (movingRef.current) {
        const nx = v.x / (mag || 1);
        const ny = v.y / (mag || 1);
        const dx = nx * SPEED * dt;
        const dy = ny * SPEED * dt;
        if (!playerCollides(pos.current.x + dx, pos.current.y)) pos.current.x += dx;
        if (!playerCollides(pos.current.x, pos.current.y + dy)) pos.current.y += dy;
        if (Math.abs(v.x) > Math.abs(v.y)) {
          dirRef.current = "side";
          flipRef.current = v.x < 0;
        } else {
          dirRef.current = v.y < 0 ? "up" : "down";
        }
        animT.current += dt;
      }

      // ---- autonomous NPCs
      for (const n of npcs.current) {
        const nw = CHAR_SIZES[n.who].w;
        const nh = CHAR_SIZES[n.who].h;
        const target = n.gotoTarget ?? n.target;
        if (!target) {
          n.moving = false;
          n.wanderT -= dt;
          if (n.wanderT <= 0) {
            n.wanderT = 1.6 + Math.random() * 2.4;
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * n.wanderR;
            n.target = { x: n.home.x + Math.cos(a) * r, y: n.home.y + Math.sin(a) * r };
          }
        } else {
          const ddx = target.x - n.x;
          const ddy = target.y - n.y;
          const d = Math.hypot(ddx, ddy);
          if (d < 5) {
            if (n.gotoTarget) {
              n.home = { ...n.gotoTarget };
              n.gotoTarget = null;
            }
            n.target = null;
            n.moving = false;
            n.dir = "down";
          } else {
            const speed = n.gotoTarget ? NPC_WALK_SPEED : NPC_WANDER_SPEED;
            const step = Math.min(d, speed * dt);
            const sx = (ddx / d) * step;
            const sy = (ddy / d) * step;
            let blocked = 0;
            if (!collidesBox(feetBox(n.x + sx, n.y, nw, nh))) n.x += sx;
            else blocked++;
            if (!collidesBox(feetBox(n.x, n.y + sy, nw, nh))) n.y += sy;
            else blocked++;
            if (blocked === 2) {
              n.stuckT += dt;
              if (n.stuckT > 1.4) {
                // give up: settle where they are
                n.stuckT = 0;
                n.home = { x: n.x, y: n.y };
                n.gotoTarget = null;
                n.target = null;
              }
            } else {
              n.stuckT = 0;
            }
            n.moving = true;
            if (Math.abs(ddx) > Math.abs(ddy)) {
              n.dir = "side";
              n.flip = ddx < 0;
            } else {
              n.dir = ddy < 0 ? "up" : "down";
            }
          }
        }
      }

      // ---- enemies wander
      const pBox = feetBox(pos.current.x, pos.current.y, PLAYER_W, PLAYER_H);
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
        if (cfg.enemyStyle === "bird") {
          if (Math.abs(e.vx) < 30) e.vx = 150;
          e.x += e.vx * 1.6 * dt;
          e.y += Math.sin(e.x / 60) * 60 * dt;
          if (e.x > cfg.worldW - 40) e.vx = -Math.abs(e.vx);
          if (e.x < 40) e.vx = Math.abs(e.vx);
        } else {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        }
        const eBox = { x: e.x, y: e.y, w: 30, h: 24 };
        if (intersects(pBox, eBox) && Date.now() - lastHit.current > 1000) {
          lastHit.current = Date.now();
          playSfx("hit");
          setHealth((h) => Math.max(0, h - 1));
          const a = Math.atan2(pos.current.y - e.y, pos.current.x - e.x);
          const kx = Math.cos(a) * 40;
          const ky = Math.sin(a) * 40;
          if (!playerCollides(pos.current.x + kx, pos.current.y)) pos.current.x += kx;
          if (!playerCollides(pos.current.x, pos.current.y + ky)) pos.current.y += ky;
        }
      }

      // ---- Hiccup trots beside Dad
      {
        const side = flipRef.current ? 1 : -1;
        const tx = pos.current.x + side * 44;
        const ty = pos.current.y + PLAYER_H - 34;
        const pdx = tx - pet.current.x;
        const pdy = ty - pet.current.y;
        const pd = Math.hypot(pdx, pdy);
        pet.current.moving = pd > 6;
        if (pd > 6) {
          const step = Math.min(pd, (pd > 160 ? 320 : 200) * dt);
          pet.current.x += (pdx / pd) * step;
          pet.current.y += (pdy / pd) * step;
          if (Math.abs(pdx) > 3) pet.current.flip = pdx < 0;
        }
      }

      // ---- Hiccup rolling attack
      const roll = hh.current;
      if (roll && roll.active) {
        const rd = Math.hypot(roll.tx - roll.x, roll.ty - roll.y);
        if (rd < 12) {
          const te = enemies.current[roll.target];
          if (te && te.alive) {
            te.alive = false;
            playSfx("hit");
          }
          roll.active = false;
          pet.current.x = roll.x;
          pet.current.y = roll.y;
        } else {
          roll.x += ((roll.tx - roll.x) / rd) * 320 * dt;
          roll.y += ((roll.ty - roll.y) / rd) * 320 * dt;
        }
      }

      // ---- music note collectibles (coin appears once all are found)
      if (cfg.collectibles && noteCountRef.current < notesTotal) {
        cfg.collectibles.forEach((c, i) => {
          if (notesTakenRef.current[i]) return;
          if (Math.hypot(c.x + 10 - (pos.current.x + PLAYER_W / 2), c.y + 14 - (pos.current.y + PLAYER_H - 10)) < 48) {
            notesTakenRef.current[i] = true;
            noteCountRef.current += 1;
            setNoteCount(noteCountRef.current);
            playSfx("coin");
            if (noteCountRef.current >= notesTotal) {
              showDialog({ speaker: "TESH", text: "That's the whole melody! Look — the Memory Coin appeared on the piano!", color: COLORS.teshShirt }, 3600);
            }
          }
        });
      }

      // ---- coin pickup
      if (
        !coinTakenRef.current &&
        (!cfg.coinInChest || chestOpenedRef.current) &&
        (!cfg.collectibles || noteCountRef.current >= notesTotal)
      ) {
        const cBox = { x: cfg.coin.x - 8, y: cfg.coin.y - 8, w: 48, h: 48 };
        if (intersects(pBox, cBox)) {
          coinTakenRef.current = true;
          setCoinTaken(true);
          playSfx("coin");
          pausedRef.current = true;
          setShowMemory(true);
        }
      }

      // ---- gentle hints if the player can't find the hidden exit
      if (coinTakenRef.current && coinTakenAt.current > 0 && tipsShown.current < 2) {
        const waited = Date.now() - coinTakenAt.current;
        if (waited > 18000 * (tipsShown.current + 1)) {
          tipsShown.current += 1;
          const TIP: Record<string, string> = {
            stump: "Huh... that old tree stump looks WAY too suspicious.",
            gate: "That gate over there looks like it really wants to be opened...",
            arch: "That stone arch seems a little too perfect, don't you think?",
            amp: "Wait — why would there be TWO amps in here? One of them looks... odd.",
          };
          const text = (cfg.exitDisguise && TIP[cfg.exitDisguise]) ||
            (cfg.exitStyle === "door" ? "Huh... that door looks suspicious. Maybe try it?" : "Something around here is hiding the way out...");
          showDialog({ speaker: "TESH", text, color: COLORS.teshShirt }, 4200);
        }
      }

      // ---- exit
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

      // ---- dialog triggers
      const pcx = pos.current.x + PLAYER_W / 2;
      const pcy = pos.current.y + PLAYER_H - 8;
      cfg.triggers.forEach((t, i) => {
        if (Date.now() - bornAt.current < 1600) return; // wait for the level card to fade
        if (dialogsShown.current.has(i)) return;
        if (pcx >= t.x && pcx <= t.x + t.w && pcy >= t.y && pcy <= t.y + t.h) {
          dialogsShown.current.add(i);
          if (t.who) {
            speak(t.who, t.text);
            if (t.goTo) {
              const n = npcs.current.find((x) => x.who === t.who);
              if (n) n.gotoTarget = { ...t.goTo };
            }
          } else {
            showDialog(t);
          }
        }
      });

      // ---- proximity indicators (NPC / chest)
      let best = -1;
      let bestD = 85;
      npcs.current.forEach((n, i) => {
        const nw = CHAR_SIZES[n.who].w;
        const d = Math.hypot(n.x + nw / 2 - pcx, n.y + CHAR_SIZES[n.who].h - 10 - pcy);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setNearNpc(best);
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
      if (doneRef.current || pausedRef.current || Date.now() - bornAt.current < 1600) return;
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
    if (nearNpc >= 0 && npcs.current[nearNpc]) {
      const n = npcs.current[nearNpc];
      const def = cfg.npcs.find((d) => d.who === n.who);
      if (def) {
        setDialog(null); // don't let the narrator panel cover the NPC's bubble
        speak(n.who, def.dialog);
      }
      return;
    }
    if (nearChest && cfg.chest && !chestOpenedRef.current) {
      chestOpenedRef.current = true;
      setChestOpened(true);
      playSfx("coin");
      showDialog({ speaker: "TREASURE", text: "The chest creaks open... a Memory Coin shines inside!", color: COLORS.coinOuter }, 3000);
    }
  };

  const attack = () => {
    const pcx = pos.current.x + PLAYER_W / 2;
    const pcy = pos.current.y + PLAYER_H / 2;
    for (const e of enemies.current) {
      if (!e.alive) continue;
      if (Math.hypot(e.x + 15 - pcx, e.y + 12 - pcy) < 75) {
        e.alive = false;
        playSfx("hit");
      }
    }
  };

  const sendHiccup = () => {
    if (Date.now() < hiccupCd.current) return;
    const pcx = pos.current.x + PLAYER_W / 2;
    const pcy = pos.current.y + PLAYER_H / 2;
    let ti = -1;
    let td = 500;
    enemies.current.forEach((e, i) => {
      if (!e.alive) return;
      const d = Math.hypot(e.x + 15 - pcx, e.y + 12 - pcy);
      if (d < td) {
        td = d;
        ti = i;
      }
    });
    if (ti < 0) return;
    hiccupCd.current = Date.now() + HICCUP_COOLDOWN_MS;
    const te = enemies.current[ti];
    hh.current = { active: true, x: pet.current.x + 17, y: pet.current.y + 14, tx: te.x + 15, ty: te.y + 12, target: ti };
    playSfx("dialog");
  };

  const hiccupCdLeft = Math.max(0, Math.ceil((hiccupCd.current - Date.now()) / 1000));
  const canInteract = nearNpc >= 0 || (nearChest && !!cfg.chest && !chestOpened);
  const buttons: ControlButton[] = [
    { label: "INTERACT", onPress: interact, color: COLORS.uiSuccess, testID: "control-interact", active: canInteract },
  ];
  if (cfg.enemies.length) {
    buttons.push({ label: "ATK", onPress: attack, color: COLORS.uiDanger, testID: "control-action" });
  }
  if (hasHiccup && cfg.enemies.length) {
    buttons.push({
      label: hiccupCdLeft > 0 ? String(hiccupCdLeft) : "HOG",
      onPress: sendHiccup,
      color: hiccupCdLeft > 0 ? COLORS.uiTextDim : "#c98a4b",
      testID: "control-hiccup",
    });
  }

  // ---- camera
  const camX =
    cfg.worldW <= sw
      ? -(sw - cfg.worldW) / 2
      : Math.max(0, Math.min(cfg.worldW - sw, pos.current.x + PLAYER_W / 2 - sw / 2));
  const camY =
    cfg.worldH <= sh
      ? -(sh - cfg.worldH) / 2
      : Math.max(0, Math.min(cfg.worldH - sh, pos.current.y + PLAYER_H / 2 - sh / 2));

  // floor alt tiles (checkerboard) — skipped when a painted background is used
  const tiles: React.ReactNode[] = [];
  const tCols = cfg.bg ? 0 : Math.ceil(cfg.worldW / cfg.tile);
  const tRows = cfg.bg ? 0 : Math.ceil(cfg.worldH / cfg.tile);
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

  const coinVisible = !coinTaken && (!cfg.coinInChest || chestOpened) && (!cfg.collectibles || noteCount >= notesTotal);
  const now = Date.now();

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
        {cfg.bg === "lounge" || cfg.bg === "kitchen" ? (
          <Image
            source={cfg.bg === "lounge" ? WORLD.loungeBg : WORLD.kitchenBg}
            style={{ position: "absolute", left: 0, top: 0, width: cfg.worldW, height: cfg.worldH }}
            resizeMode="stretch"
          />
        ) : null}
        {cfg.bg === "forest"
          ? Array.from({ length: Math.ceil(cfg.worldW / 800) * Math.ceil(cfg.worldH / 736) }).map((_, i) => {
              const cols = Math.ceil(cfg.worldW / 800);
              const cx = i % cols;
              const cy = Math.floor(i / cols);
              return (
                <Image
                  key={`bg${i}`}
                  source={WORLD.forestBg}
                  style={{ position: "absolute", left: cx * 800, top: cy * 736, width: 800, height: 736 }}
                  resizeMode="cover"
                />
              );
            })
          : null}
        {tiles}

        {/* Walls (invisible in painted rooms — collision only) */}
        {cfg.bg === "lounge" || cfg.bg === "kitchen" ? null : cfg.walls.map((wl, i) => (
          <View key={`w${i}`} style={{ position: "absolute", left: wl.x, top: wl.y, width: wl.w, height: wl.h, backgroundColor: cfg.wallColor }}>
            <View style={{ position: "absolute", left: 0, top: 0, width: wl.w, height: Math.min(8, wl.h), backgroundColor: cfg.wallTop }} />
          </View>
        ))}

        {/* Exit: door or portal */}
        {cfg.exitStyle === "door" ? (
          cfg.bg === "lounge" || cfg.bg === "kitchen" ? (
            coinTaken ? (
              <View
                style={{
                  position: "absolute",
                  left: cfg.exit.x,
                  top: cfg.exit.y,
                  width: cfg.exit.w,
                  height: cfg.exit.h,
                  backgroundColor: "rgba(199,125,255,0.35)",
                  borderWidth: 3,
                  borderColor: "#f0aaff",
                }}
                testID="exit-door"
              />
            ) : (
              <View style={{ position: "absolute", left: cfg.exit.x, top: cfg.exit.y, width: 1, height: 1 }} testID="exit-door" />
            )
          ) : (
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
          )
        ) : cfg.exitDisguise ? (
          /* Exit disguised as a world object — no highlight; tips point the way */
          <View style={{ position: "absolute", left: cfg.exit.x, top: cfg.exit.y }} testID="exit-portal">
            <Furniture type={cfg.exitDisguise} x={0} y={0} />
          </View>
        ) : (
          <View style={{ position: "absolute", left: cfg.exit.x, top: cfg.exit.y, opacity: coinTaken ? 1 : 0 }} testID="exit-portal">
            <PixelSprite sprite={PORTAL} pixelSize={4} />
          </View>
        )}

        {/* Furniture */}
        {cfg.furniture.map((f, i) => (
          <Furniture key={`f${i}`} type={f.type} x={f.x} y={f.y} variant={f.variant} />
        ))}

        {/* Chest */}
        {cfg.chest ? <Furniture type="chest" x={cfg.chest.x} y={cfg.chest.y} open={chestOpened} /> : null}

        {/* Hopper cameo */}
        {cfg.hopperCameo ? (
          <View style={{ position: "absolute", left: cfg.hopperCameo.x, top: cfg.hopperCameo.y }}>
            <MiniHopper pixelSize={3} />
          </View>
        ) : null}

        {/* Music note collectibles */}
        {cfg.collectibles
          ? cfg.collectibles.map((c, i) =>
              notesTakenRef.current[i] ? null : (
                <View key={`note${i}`} style={{ position: "absolute", left: c.x, top: c.y + Math.sin(tick / 7 + i) * 4 }} testID={`music-note-${i}`}>
                  <View style={{ position: "absolute", left: -7, top: -4, width: 34, height: 36, borderRadius: 17, backgroundColor: "rgba(255,224,102,0.22)" }} />
                  <View style={{ position: "absolute", left: 12, top: 0, width: 4, height: 20, backgroundColor: "#1a1128" }} />
                  <View style={{ position: "absolute", left: 12, top: 0, width: 10, height: 5, backgroundColor: "#1a1128" }} />
                  <View style={{ position: "absolute", left: 4, top: 16, width: 12, height: 9, borderRadius: 4, backgroundColor: "#1a1128" }} />
                </View>
              )
            )
          : null}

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

        {/* Enemies (grasshopper minions) */}
        {enemies.current.map((e, i) =>
          e.alive ? (
            <View key={`e${i}`} style={{ position: "absolute", left: e.x, top: e.y }}>
              <View style={{ position: "absolute", left: 4, top: 32, width: 36, height: 7, backgroundColor: "rgba(0,0,0,0.25)", borderRadius: 3 }} />
              <Image source={WORLD.minions[i % 3]} style={{ width: 44, height: 38, transform: [{ scaleX: e.vx < 0 ? -1 : 1 }, { translateY: Math.sin((tick + i * 9) / (cfg.enemyStyle === "bird" ? 2.5 : 5)) * (cfg.enemyStyle === "bird" ? 6 : 2) }, { rotate: cfg.enemyStyle === "bird" ? `${Math.sin(tick / 4) * 10}deg` : "0deg" }] }} resizeMode="contain" />
            </View>
          ) : null
        )}

        {/* Hiccup trotting beside Dad */}
        {hasHiccup && !(hh.current && hh.current.active) ? (
          <View style={{ position: "absolute", left: pet.current.x, top: pet.current.y }}>
            <View style={{ position: "absolute", left: 3, top: 24, width: 28, height: 6, backgroundColor: "rgba(0,0,0,0.22)", borderRadius: 3 }} />
            <Image
              source={WORLD.hiccup}
              style={{
                width: 34,
                height: 28,
                transform: [
                  { scaleX: pet.current.flip ? -1 : 1 },
                  { translateY: pet.current.moving ? Math.abs(Math.sin(tick / 3)) * -4 : Math.sin(tick / 12) * 1.5 },
                  { rotate: pet.current.moving ? `${Math.sin(tick / 3) * 8}deg` : "0deg" },
                ],
              }}
              resizeMode="contain"
            />
          </View>
        ) : null}

        {/* Hiccup rolling attack */}
        {hh.current && hh.current.active ? (
          <View style={{ position: "absolute", left: hh.current.x - 18, top: hh.current.y - 15 }}>
            <Image source={WORLD.hiccup} style={{ width: 36, height: 30, transform: [{ rotate: `${(tick * 40) % 360}deg` }] }} resizeMode="contain" />
          </View>
        ) : null}

        {/* Chest hint */}
        {nearChest && cfg.chest && !chestOpened ? (
          <View style={{ position: "absolute", left: cfg.chest.x + 12, top: cfg.chest.y - 24, backgroundColor: COLORS.uiPanel, borderWidth: 2, borderColor: COLORS.coinOuter, paddingHorizontal: 4 }}>
            <PixelText size={10} color={COLORS.coinInner}>!</PixelText>
          </View>
        ) : null}

        {/* Family NPCs (autonomous) */}
        {npcs.current.map((n, i) => {
          const nw = CHAR_SIZES[n.who].w;
          const nh = CHAR_SIZES[n.who].h;
          return (
            <View key={`n${i}`} style={{ position: "absolute", left: n.x, top: n.y }}>
              <View style={{ position: "absolute", left: 2, top: nh - 5, width: nw - 4, height: 8, backgroundColor: "rgba(0,0,0,0.25)", borderRadius: 4 }} />
              <CharacterSprite who={n.who} moving={n.moving} tick={tick + i * 13} flip={n.flip} dir={n.dir} />
              {nearNpc === i && !speech.current[n.who] ? (
                <View style={{ position: "absolute", top: -22, left: nw / 2 - 8, backgroundColor: COLORS.uiPanel, borderWidth: 2, borderColor: COLORS.coinOuter, paddingHorizontal: 4 }}>
                  <PixelText size={10} color={COLORS.coinInner}>!</PixelText>
                </View>
              ) : null}
            </View>
          );
        })}

        {/* Player (Dad) */}
        <View style={{ position: "absolute", left: pos.current.x, top: pos.current.y }} testID="player-dad">
          <View style={{ position: "absolute", left: 2, top: PLAYER_H - 5, width: PLAYER_W - 4, height: 8, backgroundColor: "rgba(0,0,0,0.28)", borderRadius: 4 }} />
          <CharacterSprite who="dad" moving={movingRef.current} tick={tick} flip={flipRef.current} dir={dirRef.current} />
        </View>

        {/* Speech bubbles (drawn above everything in the world) */}
        {npcs.current.map((n) => {
          const s = speech.current[n.who];
          if (!s || now > s.until) return null;
          const nw = CHAR_SIZES[n.who].w;
          return (
            <SpeechBubble
              key={`s${n.who}`}
              x={n.x + nw / 2}
              y={n.y}
              speaker={n.who.toUpperCase()}
              text={s.text}
              color={NPC_COLORS[n.who]}
            />
          );
        })}
      </View>

      {/* Damage flash */}
      {Date.now() - lastHit.current < 250 ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(230,57,70,0.35)", pointerEvents: "none" as const }]} />
      ) : null}

      <HUD
        memoryCount={baseCoins + (coinTaken ? 1 : 0)}
        level={level}
        health={health}
        onQuit={onExit}
        extra={
          <>
            {notesTotal ? (
              <View style={{ backgroundColor: COLORS.uiPanel, borderColor: COLORS.coinOuter, borderWidth: 2, paddingHorizontal: 10, paddingVertical: 6, marginRight: 6 }}>
                <PixelText size={12} color={COLORS.coinInner} testID="note-count">
                  ♪ {noteCount}/{notesTotal}
                </PixelText>
              </View>
            ) : null}
            {cfg.timeLimit ? (
              <View style={{ backgroundColor: COLORS.uiPanel, borderColor: COLORS.uiDanger, borderWidth: 2, paddingHorizontal: 10, paddingVertical: 6 }}>
                <PixelText size={12} color={COLORS.uiDanger} testID="time-left">
                  TIME {timeLeft}
                </PixelText>
              </View>
            ) : null}
          </>
        }
      />

      {dialog ? <DialogBubble speaker={dialog.speaker} text={dialog.text} color={dialog.color} /> : null}

      {showMemory ? (
        <MemoryUnlock
          level={level}
          onContinue={() => {
            setShowMemory(false);
            pausedRef.current = false;
            coinTakenAt.current = Date.now(); // hint timer starts once play resumes
            showDialog(
              cfg.exitDisguise
                ? { speaker: "TIME KEEPER", text: "The way out is HIDDEN somewhere in this world, Player 1. Look for something... unusual.", color: COLORS.grassHopper }
                : { speaker: "MEMORY COIN", text: "Memory saved! Now find the " + (cfg.exitStyle === "door" ? "door" : "portal") + "!", color: COLORS.coinOuter },
              3600
            );
          }}
        />
      ) : null}

      <GameControls moveRef={joyRef} buttons={buttons} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0a1e", overflow: "hidden" },
});
