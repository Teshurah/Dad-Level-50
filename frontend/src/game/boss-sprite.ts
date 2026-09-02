import type { Sprite } from "./characters";

/**
 * The Time Keeper — detailed high-res grasshopper boss (30x26 grid).
 * Painted programmatically: layered greens, big red compound eyes,
 * ticking clock embedded in the abdomen, folded wings, giant jumping legs.
 */

const GL = "#a4d43a"; // light green highlight
const GB = "#7cb518"; // base green
const GM = "#5a9110"; // mid shade
const GD = "#3f6b0a"; // dark
const GX = "#2c4d06"; // darkest / outline
const ER = "#e63946"; // eye red
const ED = "#8b1e2b"; // eye dark rim
const PU = "#1a1128"; // pupil / clock hands
const EH = "#ffe066"; // eye highlight
const CF = "#f4e04d"; // clock face
const CR = "#a97b00"; // clock rim
const CC = "#e63946"; // clock center

const W = 30;
const HH = 26;

function build(): Sprite {
  const g: string[][] = Array.from({ length: HH }, () => Array(W).fill("."));
  const set = (r: number, c: number, col: string) => {
    if (r >= 0 && r < HH && c >= 0 && c < W) g[r][c] = col;
  };
  const fill = (r: number, c0: number, c1: number, col: string) => {
    for (let c = c0; c <= c1; c++) set(r, c, col);
  };
  const mir = (r: number, c: number, col: string) => {
    set(r, c, col);
    set(r, W - 1 - c, col);
  };

  // ---- antennae
  mir(0, 7, GD);
  mir(0, 6, GX);
  mir(1, 8, GD);
  mir(2, 9, GD);
  mir(3, 10, GM);

  // ---- head dome (rows 3..9)
  fill(3, 12, 17, GB);
  set(3, 13, GL);
  set(3, 14, GL);
  fill(4, 11, 18, GB);
  set(4, 12, GL);
  fill(5, 10, 19, GB);
  fill(6, 10, 19, GB);
  fill(7, 10, 19, GM);
  set(5, 10, GD);
  set(5, 19, GD);
  set(6, 10, GD);
  set(6, 19, GD);

  // ---- big compound eyes (rows 4..7)
  for (const [r, c0, c1] of [
    [4, 11, 13],
    [5, 11, 13],
    [6, 11, 13],
    [7, 12, 13],
  ] as const) {
    for (let c = c0; c <= c1; c++) mir(r, c, ER);
  }
  mir(4, 11, ED);
  mir(7, 12, ED);
  mir(5, 12, PU);
  mir(6, 12, PU);
  mir(4, 12, EH);

  // ---- mandibles / mouth (rows 8..9)
  fill(8, 12, 17, GD);
  set(8, 14, GX);
  set(8, 15, GX);
  fill(9, 13, 16, GX);

  // ---- thorax collar (rows 9..11)
  fill(9, 9, 12, GM);
  fill(9, 17, 20, GM);
  fill(10, 8, 21, GB);
  set(10, 9, GL);
  set(10, 20, GD);
  fill(11, 7, 22, GB);
  set(11, 8, GL);
  set(11, 21, GD);

  // ---- front legs from thorax
  mir(11, 6, GD);
  mir(12, 5, GD);
  mir(13, 4, GD);
  mir(14, 4, GX);
  mir(14, 3, GX);

  // ---- abdomen w/ folded wings (rows 12..21)
  for (let r = 12; r <= 20; r++) {
    const spread = r <= 16 ? 0 : r - 16;
    fill(r, 6 + spread, 23 - spread, GB);
    // wing covers (striped shading)
    if (r <= 19) {
      for (let c = 6 + spread; c <= 9; c++) set(r, c, (r + c) % 2 === 0 ? GM : GD);
      for (let c = 20; c <= 23 - spread; c++) set(r, c, (r + c) % 2 === 0 ? GM : GD);
    }
    set(r, 6 + spread, GX);
    set(r, 23 - spread, GX);
  }
  fill(21, 11, 18, GM);
  fill(22, 12, 17, GD);
  fill(23, 13, 16, GX);

  // ---- embedded clock (rows 12..20, cols 10..19)
  const cx = 14.5;
  const cy = 16;
  for (let r = 12; r <= 20; r++) {
    for (let c = 10; c <= 19; c++) {
      const d = Math.hypot((c - cx) * 0.95, r - cy);
      if (d <= 4.6) set(r, c, d >= 3.7 ? CR : CF);
    }
  }
  // hands: minute up, hour right
  set(13, 14, PU);
  set(14, 14, PU);
  set(15, 14, PU);
  set(16, 15, PU);
  set(16, 16, PU);
  set(16, 17, PU);
  set(16, 14, CC);
  // tick marks
  set(12, 14, PU);
  set(12, 15, PU);
  set(20, 14, PU);
  set(16, 10, PU);
  set(16, 19, PU);

  // ---- giant rear jumping legs
  for (const [r, c0, c1, col] of [
    [14, 24, 26, GM],
    [15, 24, 27, GB],
    [16, 25, 28, GM],
    [17, 25, 28, GD],
    [18, 26, 28, GD],
    [19, 26, 27, GX],
  ] as const) {
    for (let c = c0; c <= c1; c++) {
      set(r, c, col);
      set(r, W - 1 - c, col);
    }
  }
  // shins angle down-in to feet
  for (const [r, c] of [
    [20, 26],
    [21, 25],
    [22, 24],
    [23, 23],
  ] as const) {
    mir(r, c, GX);
    mir(r, c - 1, GD);
  }
  // feet
  fill(24, 20, 24, GX);
  fill(24, 5, 9, GX);
  mir(25, 21, GX);
  mir(25, 22, GX);

  return g;
}

export const GRASSHOPPER_BOSS: Sprite = build();
