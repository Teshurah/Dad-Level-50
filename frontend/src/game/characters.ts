/**
 * High-detail 16-bit character sprite generator.
 * Grid: 28 rows tall, 20 cols (24 for Dad). Rendered at pixelSize 2 => ~40-48px wide, 56px tall.
 * Frames per direction: [idleA, idleB(blink/tilt), walkA, walkB, walkC]
 * Multiple shades per material, visible glasses, plaid pattern, cargo pockets,
 * clasped/crossed/relaxed idle poses, hair swing while walking.
 */

export type Sprite = string[][];
export type Dir = "down" | "up" | "side";
export type FrameSet = [Sprite, Sprite, Sprite, Sprite, Sprite];
export interface CharSprites {
  down: FrameSet;
  up: FrameSet;
  side: FrameSet;
  w: number;
  h: number;
}

export const CHAR_ROWS = 28;
const H = CHAR_ROWS;
const EYE = "#1d1d2b";
const EYE_WHITE = "#f6f1e7";

interface Shades3 {
  base: string;
  dark: string;
  light: string;
}

interface CharCfg {
  W: number;
  yOff: number; // vertical squash for shorter characters
  skin: Shades3;
  hair: Shades3;
  hairStyle: "short" | "spiky" | "long" | "shoulder";
  beard?: { base: string; light: string };
  glasses?: { frame: string; lens: string };
  lip: string;
  torso: (r: number, c: number, W: number) => string;
  sleeve: string;
  dress?: boolean;
  pants?: { base: string; dark: string; pocket?: string; stitch?: string };
  shoes: { base: string; dark: string };
  idle: "clasped" | "crossed" | "pockets" | "plain";
  tiltIdle?: boolean; // Tesh head tilt
}

function buildFrame(cfg: CharCfg, dir: Dir, f: number): Sprite {
  const { W, yOff } = cfg;
  const g: string[][] = Array.from({ length: H }, () => Array(W).fill("."));
  const set = (r: number, c: number, col: string) => {
    if (r >= 0 && r < H && c >= 0 && c < W) g[r][c] = col;
  };
  const fill = (r: number, c0: number, c1: number, col: string) => {
    for (let c = c0; c <= c1; c++) set(r, c, col);
  };

  const hL = Math.floor(W / 2) - 6; // head left (12 wide)
  const hairS = cfg.hairStyle;
  const sideHair = hairS === "long" || hairS === "shoulder";
  const isBlink = f === 1 && !cfg.tiltIdle;
  const headDx = f === 1 && cfg.tiltIdle && dir === "down" ? 1 : 0;
  const hairSwing = hairS === "long" && (f === 2 || f === 4) ? (f === 2 ? -1 : 1) : 0;
  const hd = (r: number) => r + yOff;
  const hset = (r: number, c: number, col: string) => set(hd(r), c + headDx, col);
  const hfill = (r: number, c0: number, c1: number, col: string) => {
    for (let c = c0; c <= c1; c++) hset(r, c, col);
  };

  const HB = cfg.hair.base;
  const HD = cfg.hair.dark;
  const HL = cfg.hair.light;
  const SK = cfg.skin.base;
  const SS = cfg.skin.dark;
  const SL = cfg.skin.light;

  // ================= HEAD (rows 0..11) =================
  if (dir === "down" || dir === "up") {
    // hair top with texture clusters
    if (hairS === "spiky") {
      hset(0, hL + 3, HD);
      hset(0, hL + 5, HB);
      hset(0, hL + 7, HL);
      hset(0, hL + 9, HB);
      hfill(1, hL + 1, hL + 10, HB);
      hset(1, hL + 2, HD);
      hset(1, hL + 6, HL);
    } else {
      hfill(0, hL + 3, hL + 8, HB);
      hset(0, hL + 4, HL);
      hfill(1, hL + 1, hL + 10, HB);
      hset(1, hL + 3, HL);
      hset(1, hL + 4, HL);
      hset(1, hL + 9, HD);
    }
    hfill(2, hL, hL + 11, HB);
    hset(2, hL + 2, HL);
    hset(2, hL + 3, HL);
    hset(2, hL, HD);
    hset(2, hL + 11, HD);
    hfill(3, hL, hL + 11, HB);
    hset(3, hL + 2, HD);
    hset(3, hL + 5, HD);
    hset(3, hL + 8, HD);
  }

  if (dir === "up") {
    // back of head: layered hair
    for (let r = 4; r <= 9; r++) {
      hfill(r, hL, hL + 11, HB);
      hset(r, hL + 3, HL);
      hset(r, hL + 8, HD);
      hset(r, hL, HD);
      hset(r, hL + 11, HD);
    }
    hfill(10, hL + 1, hL + 10, HD);
    hfill(11, hL + 4, hL + 7, SS); // neck
    if (sideHair) {
      // hair flows down the back
      const to = hairS === "long" ? 16 : 13;
      for (let r = 12; r <= to; r++) {
        hfill(r, hL + 2 + hairSwing, hL + 9 + hairSwing, HB);
        hset(r, hL + 4 + hairSwing, HL);
        hset(r, hL + 8 + hairSwing, HD);
      }
    }
  } else if (dir === "down") {
    const fLo = sideHair ? hL + 2 : hL + 1;
    const fHi = sideHair ? hL + 9 : hL + 10;
    // forehead (shadow under fringe)
    if (sideHair) {
      hset(4, hL, HB);
      hset(4, hL + 1, HB);
      hset(4, hL + 10, HB);
      hset(4, hL + 11, HB);
    } else {
      hset(4, hL, HB);
      hset(4, hL + 11, HB);
    }
    hfill(4, fLo, fHi, SS);

    // eyes / glasses rows 5-7
    for (let r = 5; r <= 7; r++) hfill(r, hL + 1, hL + 10, SK);
    if (cfg.glasses) {
      const F = cfg.glasses.frame;
      const LZ = cfg.glasses.lens;
      // round lenses, clearly readable
      hset(5, hL + 2, F);
      hset(5, hL + 3, F);
      hset(5, hL + 8, F);
      hset(5, hL + 9, F);
      hset(6, hL + 1, F);
      hset(6, hL + 2, LZ);
      hset(6, hL + 3, isBlink ? LZ : EYE);
      hset(6, hL + 4, F);
      hset(6, hL + 5, F); // bridge
      hset(6, hL + 6, F);
      hset(6, hL + 7, F);
      hset(6, hL + 8, isBlink ? LZ : EYE);
      hset(6, hL + 9, LZ);
      hset(6, hL + 10, F);
      hset(7, hL + 2, F);
      hset(7, hL + 3, F);
      hset(7, hL + 8, F);
      hset(7, hL + 9, F);
    } else {
      // slim brows + eyes with whites
      hfill(5, hL + 2, hL + 3, HD);
      hfill(5, hL + 8, hL + 9, HD);
      hset(6, hL + 2, isBlink ? SS : EYE_WHITE);
      hset(6, hL + 3, isBlink ? SS : EYE);
      hset(6, hL + 8, isBlink ? SS : EYE);
      hset(6, hL + 9, isBlink ? SS : EYE_WHITE);
    }
    // nose + cheek highlights
    hfill(8, hL + 1, hL + 10, SK);
    hset(8, hL + 5, SS);
    hset(8, hL + 6, SS);
    hset(8, hL + 2, SL);
    hset(8, hL + 9, SL);
    // mouth / beard
    hfill(9, hL + 1, hL + 10, SK);
    if (cfg.beard) {
      hfill(9, hL + 1, hL + 3, cfg.beard.base);
      hfill(9, hL + 8, hL + 10, cfg.beard.base);
      hset(9, hL + 2, cfg.beard.light);
      hset(9, hL + 9, cfg.beard.light);
      hset(9, hL + 5, cfg.lip);
      hset(9, hL + 6, cfg.lip);
      hfill(10, hL + 1, hL + 10, cfg.beard.base);
      hset(10, hL + 3, cfg.beard.light);
      hset(10, hL + 6, cfg.beard.light);
      hset(10, hL + 8, cfg.beard.light);
    } else {
      hfill(9, hL + 4, hL + 7, cfg.lip);
      hfill(10, hL + 2, hL + 9, SK);
      hset(10, hL + 2, SS);
      hset(10, hL + 9, SS);
    }
    // side hair framing the face
    if (sideHair) {
      for (let r = 5; r <= 10; r++) {
        hset(r, hL, HB);
        hset(r, hL + 11, HB);
        if (r % 2 === 0) hset(r, hL, HD);
        else hset(r, hL + 11, HL);
      }
    }
    // neck
    hfill(11, hL + 4, hL + 7, SS);
    if (sideHair) {
      hfill(11, hL, hL + 2, HB);
      hfill(11, hL + 9, hL + 11, HB);
    }
  } else {
    // ---- SIDE (facing right)
    hfill(0, hL + 3, hL + 8, HB);
    if (hairS === "spiky") {
      hset(0, hL + 2, HD);
      hset(0, hL + 6, HL);
    }
    hfill(1, hL + 1, hL + 10, HB);
    hset(1, hL + 3, HL);
    hfill(2, hL, hL + 10, HB);
    hset(2, hL + 2, HL);
    hfill(3, hL, hL + 11, HB);
    hset(3, hL + 9, HD);
    // face profile
    hfill(4, hL, hL + 7, HB);
    hfill(4, hL + 8, hL + 11, SS);
    hfill(5, hL, hL + 6, HB);
    hfill(5, hL + 7, hL + 11, SK);
    hfill(6, hL, hL + 5, HB);
    hfill(6, hL + 6, hL + 11, SK);
    hfill(7, hL, hL + 4, HB);
    hfill(7, hL + 5, hL + 11, SK);
    if (cfg.glasses) {
      const F = cfg.glasses.frame;
      const LZ = cfg.glasses.lens;
      hset(5, hL + 8, F);
      hset(5, hL + 9, F);
      hset(6, hL + 6, F); // temple arm
      hset(6, hL + 7, F);
      hset(6, hL + 8, isBlink ? LZ : EYE);
      hset(6, hL + 9, LZ);
      hset(6, hL + 10, F);
      hset(7, hL + 8, F);
      hset(7, hL + 9, F);
    } else {
      hset(5, hL + 7, HD);
      hset(5, hL + 8, HD); // brow
      hset(6, hL + 8, isBlink ? SS : EYE);
      hset(6, hL + 9, isBlink ? SS : EYE_WHITE);
    }
    hset(7, hL + 11, SL); // nose tip
    hfill(8, hL + 3, hL + 11, SK);
    hfill(8, hL, hL + 2, HB);
    hset(8, hL + 10, SS);
    hfill(9, hL + 2, hL + 11, SK);
    hset(9, hL + 9, cfg.lip);
    hset(9, hL + 10, cfg.lip);
    if (cfg.beard) {
      hfill(9, hL + 6, hL + 11, cfg.beard.base);
      hset(9, hL + 8, cfg.beard.light);
      hfill(10, hL + 5, hL + 10, cfg.beard.base);
      hset(10, hL + 7, cfg.beard.light);
    } else {
      hfill(10, hL + 4, hL + 9, SK);
      hset(10, hL + 4, SS);
      hset(10, hL + 9, SS);
    }
    if (hairS === "long" || hairS === "shoulder") {
      const to = hairS === "long" ? 15 : 12;
      for (let r = 4; r <= to; r++) {
        hset(r, hairSwing < 0 ? hL - 1 : hL, HB);
        hset(r, hL + 1, r % 2 === 0 ? HD : HB);
        hset(r, hL + 2, r % 3 === 0 ? HL : HB);
      }
    }
    hfill(11, hL + 4, hL + 7, SS);
  }

  // ================= TORSO (rows 12..19 + yOff) =================
  const tTop = 12 + yOff;
  const tBot = 19 + yOff;
  const tL = dir === "side" ? 4 : 2;
  const tR = dir === "side" ? W - 5 : W - 3;
  for (let r = tTop; r <= tBot; r++) {
    const inset = !cfg.dress && r >= tTop + 4 ? 1 : 0;
    for (let c = tL + inset; c <= tR - inset; c++) set(r, c, cfg.torso(r - tTop, c, W));
  }
  if (!cfg.dress && cfg.pants) {
    // belt line
    fill(tBot, tL + 1, tR - 1, cfg.pants.dark);
  }

  // arms & hands
  if (dir !== "side") {
    const aL: [number, number] = [0, 1];
    const aR: [number, number] = [W - 2, W - 1];
    // short sleeves
    for (const c of [...aL, ...aR]) {
      set(tTop, c, cfg.sleeve);
      set(tTop + 1, c, cfg.sleeve);
    }
    const isIdle = f === 0 || f === 1;
    if (isIdle && cfg.idle === "clasped" && dir === "down") {
      // arms angle inward, hands clasped at the waist
      set(tTop + 2, aL[1], SK);
      set(tTop + 3, aL[1] + 1, SK);
      set(tTop + 4, aL[1] + 2, SK);
      set(tTop + 2, aR[0], SK);
      set(tTop + 3, aR[0] - 1, SK);
      set(tTop + 4, aR[0] - 2, SK);
      fill(tTop + 5, Math.floor(W / 2) - 2, Math.floor(W / 2) + 1, SK);
      set(tTop + 5, Math.floor(W / 2) - 2, SS);
      set(tTop + 5, Math.floor(W / 2) + 1, SS);
    } else if (isIdle && cfg.idle === "crossed" && dir === "down") {
      // arms crossed over the chest
      for (const c of [...aL, ...aR]) set(tTop + 2, c, SK);
      fill(tTop + 3, 3, W - 4, cfg.sleeve);
      fill(tTop + 4, 3, W - 4, cfg.torso(4, 5, W));
      set(tTop + 3, 4, SK);
      set(tTop + 3, 5, SK);
      set(tTop + 4, W - 6, SK);
      set(tTop + 4, W - 5, SK);
    } else {
      // straight arms; swing while walking
      const swing = f === 2 ? -1 : f === 4 ? 1 : 0;
      for (const c of aL) {
        set(tTop + 2, c, SK);
        set(tTop + 3, c, SK);
        set(tTop + 4, c, SK);
        set(tTop + 5 + (swing < 0 ? -1 : swing > 0 ? 1 : 0), c, SK); // hand
      }
      for (const c of aR) {
        set(tTop + 2, c, SK);
        set(tTop + 3, c, SK);
        set(tTop + 4, c, SK);
        set(tTop + 5 + (swing > 0 ? -1 : swing < 0 ? 1 : 0), c, SK);
      }
    }
  } else {
    // side: single visible arm at the front of the torso
    const ac = Math.floor(W / 2);
    set(tTop, ac, cfg.sleeve);
    set(tTop, ac + 1, cfg.sleeve);
    set(tTop + 1, ac, cfg.sleeve);
    set(tTop + 1, ac + 1, cfg.sleeve);
    const swing = f === 2 ? 2 : f === 4 ? -2 : 0;
    set(tTop + 2, ac, SK);
    set(tTop + 3, ac + Math.sign(swing), SK);
    set(tTop + 4, ac + swing, SK);
    set(tTop + 5, ac + swing, SK);
  }

  // long/shoulder hair over the shoulders (down view drawn after torso)
  if (dir === "down" && sideHair) {
    const to = cfg.hairStyle === "long" ? 15 : 13;
    for (let r = 12; r <= to; r++) {
      const dx = r >= 14 ? hairSwing : 0;
      set(r + yOff, hL + dx, HB);
      set(r + yOff, hL + 1 + dx, r % 2 === 0 ? HD : HB);
      set(r + yOff, hL + 10 + dx, r % 2 === 0 ? HB : HL);
      set(r + yOff, hL + 11 + dx, HB);
    }
  }

  // ================= LEGS (rows 20+yOff..25) & SHOES (26..27) =================
  const legTop = 20 + yOff;
  if (cfg.dress) {
    // skirt rows 20..23 (pattern continues, flares 1px wider)
    for (let r = legTop; r <= 23; r++) {
      const flare = r >= 22 ? 1 : 0;
      for (let c = tL + 1 - flare; c <= tR - 1 + flare; c++) set(r, c, cfg.torso(r - tTop, c, W));
    }
    // hem shadow
    fill(23, tL, tR, cfg.torso(11, 3, W));
    const lL = Math.floor(W / 2) - 4;
    const lR = Math.floor(W / 2) + 2;
    // legs
    for (let r = 24; r <= 25; r++) {
      set(r, lL, SK);
      set(r, lL + 1, SK);
      set(r, lR, SK);
      set(r, lR + 1, SK);
    }
    // shoes with alternate lift while walking
    const liftL = f === 2;
    const liftR = f === 4;
    set(liftL ? 25 : 26, lL, cfg.shoes.base);
    set(liftL ? 25 : 26, lL + 1, cfg.shoes.base);
    set(liftL ? 26 : 27, lL, cfg.shoes.dark);
    set(liftL ? 26 : 27, lL + 1, cfg.shoes.dark);
    set(liftR ? 25 : 26, lR, cfg.shoes.base);
    set(liftR ? 25 : 26, lR + 1, cfg.shoes.base);
    set(liftR ? 26 : 27, lR, cfg.shoes.dark);
    set(liftR ? 26 : 27, lR + 1, cfg.shoes.dark);
  } else if (cfg.pants) {
    const P = cfg.pants;
    const mid = Math.floor(W / 2);
    const lCols = [mid - 5, mid - 4, mid - 3, mid - 2];
    const rCols = [mid + 1, mid + 2, mid + 3, mid + 4];
    const sideView = dir === "side";

    const drawLeg = (cols: number[], lifted: boolean, back: boolean) => {
      const bottom = lifted ? 23 : 25;
      for (let r = legTop; r <= bottom; r++) {
        cols.forEach((c, i) => {
          let col = i === 0 || i === cols.length - 1 ? P.dark : P.base;
          if (back && sideView) col = P.dark; // back leg in shadow
          set(r, c, col);
        });
      }
      // cargo pocket detail (outer thigh)
      if (P.pocket && !lifted) {
        const pc = back || cols === lCols ? cols[0] : cols[cols.length - 1];
        const pc2 = back || cols === lCols ? cols[1] : cols[cols.length - 2];
        set(legTop + 1, pc, P.pocket);
        set(legTop + 1, pc2, P.pocket);
        set(legTop + 2, pc, P.pocket);
        set(legTop + 2, pc2, P.pocket);
        if (P.stitch) {
          set(legTop + 3, pc, P.stitch);
          set(legTop + 3, pc2, P.stitch);
        }
      }
      // shoes
      const sTop = lifted ? 24 : 26;
      cols.forEach((c) => set(sTop, c, cfg.shoes.base));
      cols.forEach((c) => set(sTop + 1, c, cfg.shoes.dark));
    };

    if (f === 2) {
      drawLeg(lCols, false, true);
      drawLeg(rCols, true, false);
    } else if (f === 4) {
      drawLeg(lCols, true, true);
      drawLeg(rCols, false, false);
    } else {
      drawLeg(lCols, false, true);
      drawLeg(rCols, false, false);
    }
  }

  return g;
}

function buildChar(cfg: CharCfg): CharSprites {
  const dirs: Dir[] = ["down", "up", "side"];
  const out: any = { w: cfg.W, h: H };
  for (const d of dirs) {
    out[d] = [0, 1, 2, 3, 4].map((f) => buildFrame(cfg, d, f)) as FrameSet;
  }
  return out as CharSprites;
}

// ================= CHARACTER DEFINITIONS =================

// Dad — broad, black shirt w/ folds, black cargo pants w/ pockets & stitching,
// short dark hair, grey beard detailing, hands clasped idle
const dadCfg: CharCfg = {
  W: 24,
  yOff: 0,
  skin: { base: "#e0a97e", dark: "#c68d63", light: "#edbd93" },
  hair: { base: "#3a322a", dark: "#241f19", light: "#544a3e" },
  hairStyle: "short",
  beard: { base: "#8f8f8f", light: "#b5b5b5" },
  lip: "#b06a52",
  torso: (r, c, W) => {
    if (r === 0) return "#3a3a42"; // shoulder highlight
    if (c === Math.floor(W / 2)) return "#141417"; // center fold
    if (c === 5 || c === W - 6) return "#26262b"; // side folds
    if (r >= 6) return "#1a1a1e";
    return "#1e1e22";
  },
  sleeve: "#1e1e22",
  pants: { base: "#2a2a30", dark: "#1a1a1e", pocket: "#3d3d45", stitch: "#101013" },
  shoes: { base: "#44444c", dark: "#2c2c33" },
  idle: "clasped",
};

// Tesh — long brown hair (multi-shade), round black glasses, black dress w/ folds, head-tilt idle
const teshCfg: CharCfg = {
  W: 20,
  yOff: 0,
  skin: { base: "#e3ac83", dark: "#c8905f", light: "#f0c096" },
  hair: { base: "#6a4b2f", dark: "#4e3620", light: "#8a6540" },
  hairStyle: "long",
  glasses: { frame: "#141414", lens: "#cfe8ff" },
  lip: "#c26a58",
  torso: (r, c, W) => {
    if (r === 0) return "#2b2b30";
    if (c === Math.floor(W / 2) - 1) return "#0e0e10";
    if (r >= 8) return c % 4 === 0 ? "#0e0e10" : "#17171a"; // skirt folds
    if (r >= 5) return "#101013";
    return "#17171a";
  },
  sleeve: "#17171a",
  dress: true,
  shoes: { base: "#2a2118", dark: "#1a140e" },
  idle: "plain",
  tiltIdle: true,
};

// JD — spiky dark hair, black glasses, green/beige plaid w/ real repeating pattern, slightly shorter
const jdCfg: CharCfg = {
  W: 20,
  yOff: 2,
  skin: { base: "#e6bb90", dark: "#cd9c6b", light: "#f2caa0" },
  hair: { base: "#1b1b1d", dark: "#0e0e10", light: "#35353c" },
  hairStyle: "spiky",
  glasses: { frame: "#0d0d0d", lens: "#bcd4e6" },
  lip: "#c07458",
  torso: (r, c) => {
    const stripeR = r % 4 === 1;
    const stripeC = c % 4 === 1;
    if (stripeR && stripeC) return "#2f4a29"; // plaid intersections
    if (stripeR || stripeC) return "#4e7d43"; // green stripes
    if (r === 0) return "#e3d5ae"; // highlight
    return (Math.floor(r / 2) + Math.floor(c / 2)) % 2 === 0 ? "#d8c79b" : "#bfae82"; // beige checks
  },
  sleeve: "#4e7d43",
  pants: { base: "#33393f", dark: "#242930" },
  shoes: { base: "#4a3b2a", dark: "#33291d" },
  idle: "plain",
};

// Mum — shoulder-length dark layered hair, light-brown glasses,
// white patterned dress w/ grey depth, arms crossed idle
const mumCfg: CharCfg = {
  W: 20,
  yOff: 0,
  skin: { base: "#eabf99", dark: "#d0a374", light: "#f5d0ab" },
  hair: { base: "#2c2015", dark: "#1b1209", light: "#46351f" },
  hairStyle: "shoulder",
  glasses: { frame: "#7a4b22", lens: "#efe3cb" },
  lip: "#c26a58",
  torso: (r, c, W) => {
    if (r === 0) return "#faf7ef";
    if (r === 11) return "#c4bca6"; // hem shadow
    if (c <= 3 || c >= W - 4) return "#dcd5c4"; // side shading
    if (r % 3 === 1 && c % 4 === 2) return "#c9a66b"; // repeating pattern
    if (c === Math.floor(W / 2) + 2) return "#e6dfd0"; // fold
    return "#f2ede2";
  },
  sleeve: "#f2ede2",
  dress: true,
  shoes: { base: "#8a6d4a", dark: "#6a5238" },
  idle: "crossed",
};

export const CHARS: Record<"dad" | "tesh" | "jd" | "mum", CharSprites> = {
  dad: buildChar(dadCfg),
  tesh: buildChar(teshCfg),
  jd: buildChar(jdCfg),
  mum: buildChar(mumCfg),
};

// Shared animation helpers
export const WALK_SEQ = [2, 3, 4, 3];
export function charFrame(moving: boolean, animT: number, tick: number): number {
  if (moving) return WALK_SEQ[Math.floor(animT * 8) % 4];
  return Math.floor(tick / 55) % 4 === 3 ? 1 : 0; // occasional blink / head tilt
}

// Legacy aliases (menu / cutscenes)
export const DAD_IDLE = CHARS.dad.down[0];
export const DAD_WALK = CHARS.dad.down[2];
export const MUM_SPRITE = CHARS.mum.down[0];
export const TESH_SPRITE = CHARS.tesh.down[0];
export const JD_SPRITE = CHARS.jd.down[0];
