import React from "react";
import { View } from "react-native";
import { COLORS } from "./colors";

/**
 * Pixel sprite renderer + programmatic top-down character builder.
 * Sprites are 2D arrays of color strings ("." = transparent).
 * Character sprites are generated per direction (down/up/side) with 3 frames (idle, walkA, walkB).
 */

export type { Sprite, Dir, CharSprites, FrameSet } from "./characters";
export { CHARS, WALK_SEQ, charFrame, CHAR_ROWS, DAD_IDLE, DAD_WALK, MUM_SPRITE, TESH_SPRITE, JD_SPRITE } from "./characters";
import type { Sprite } from "./characters";

interface PixelSpriteProps {
  sprite: Sprite;
  pixelSize: number;
  flipX?: boolean;
}

export const PixelSprite = React.memo(function PixelSprite({
  sprite,
  pixelSize,
  flipX = false,
}: PixelSpriteProps) {
  const rows = sprite.length;
  const cols = sprite[0]?.length ?? 0;
  const width = cols * pixelSize;
  const height = rows * pixelSize;

  const pixels: React.ReactNode[] = [];
  for (let y = 0; y < rows; y++) {
    const row = sprite[y];
    for (let x = 0; x < cols; x++) {
      const key = row[x];
      if (!key || key === ".") continue;
      const color = (COLORS as any)[key] ?? key;
      const px = flipX ? (cols - 1 - x) * pixelSize : x * pixelSize;
      pixels.push(
        <View
          key={`${x}-${y}`}
          style={{
            position: "absolute",
            left: px,
            top: y * pixelSize,
            width: pixelSize,
            height: pixelSize,
            backgroundColor: color,
          }}
        />
      );
    }
  }

  return <View style={{ width, height }}>{pixels}</View>;
});

// ================= OBJECT SPRITES =================

// Grasshopper Time Keeper (giant boss - 16x14)
export const GRASSHOPPER: Sprite = [
  [".", ".", ".", ".", ".", "grassHopper", "grassHopper", "grassHopper", "grassHopper", ".", ".", ".", ".", ".", ".", "."],
  [".", ".", ".", ".", "grassHopper", "grassHopper", "enemyEye", "grassHopper", "grassHopper", "enemyEye", "grassHopper", ".", ".", ".", ".", "."],
  [".", ".", ".", "grassHopper", "grassHopper", "grassHopper", "clockHand", "grassHopper", "grassHopper", "clockHand", "grassHopper", "grassHopper", ".", ".", ".", "."],
  [".", ".", "grassHopperDark", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopperDark", ".", ".", ".", "."],
  [".", "clockFace", "clockFace", "clockFace", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "clockFace", "clockFace", "clockFace", ".", ".", "."],
  ["clockFace", "clockFace", "clockHand", "clockFace", "grassHopperDark", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopperDark", "clockFace", "clockHand", "clockFace", "clockFace", ".", "."],
  ["clockFace", "clockHand", "clockHand", "clockFace", "grassHopperDark", "grassHopperDark", "grassHopper", "grassHopper", "grassHopperDark", "grassHopperDark", "clockFace", "clockHand", "clockHand", "clockFace", ".", "."],
  ["clockFace", "clockFace", "clockFace", "clockFace", ".", "grassHopperDark", "grassHopperDark", "grassHopperDark", "grassHopperDark", ".", "clockFace", "clockFace", "clockFace", "clockFace", ".", "."],
  [".", "clockFace", "clockFace", ".", ".", ".", "grassHopperDark", "grassHopperDark", ".", ".", ".", "clockFace", "clockFace", ".", ".", "."],
  [".", ".", ".", ".", "grassHopper", "grassHopper", ".", ".", "grassHopper", "grassHopper", ".", ".", ".", ".", ".", "."],
  [".", ".", ".", "grassHopper", "grassHopper", ".", ".", ".", ".", "grassHopper", "grassHopper", ".", ".", ".", ".", "."],
  [".", ".", "grassHopperDark", "grassHopperDark", ".", ".", ".", ".", ".", ".", "grassHopperDark", "grassHopperDark", ".", ".", ".", "."],
  [".", "grassHopperDark", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", "grassHopperDark", ".", ".", "."],
  ["grassHopperDark", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", "grassHopperDark", ".", "."],
];

// Small grasshopper (cameo) 6x5
export const MINI_HOPPER: Sprite = [
  [".", "grassHopper", "grassHopper", "grassHopper", ".", "."],
  ["grassHopper", "enemyEye", "grassHopper", "enemyEye", "grassHopper", "."],
  ["grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper"],
  [".", "grassHopperDark", ".", ".", "grassHopperDark", "."],
  ["grassHopperDark", ".", ".", ".", ".", "grassHopperDark"],
];

// Coin (memory coin) 8x8
export const COIN: Sprite = [
  [".", ".", "coinShadow", "coinOuter", "coinOuter", "coinShadow", ".", "."],
  [".", "coinOuter", "coinInner", "coinInner", "coinInner", "coinInner", "coinShadow", "."],
  ["coinShadow", "coinInner", "coinInner", "coinOuter", "coinOuter", "coinInner", "coinInner", "coinShadow"],
  ["coinOuter", "coinInner", "coinOuter", "coinInner", "coinInner", "coinOuter", "coinInner", "coinShadow"],
  ["coinOuter", "coinInner", "coinOuter", "coinInner", "coinInner", "coinOuter", "coinInner", "coinShadow"],
  ["coinShadow", "coinInner", "coinInner", "coinOuter", "coinOuter", "coinInner", "coinInner", "coinShadow"],
  [".", "coinShadow", "coinInner", "coinInner", "coinInner", "coinInner", "coinShadow", "."],
  [".", ".", "coinShadow", "coinShadow", "coinShadow", "coinShadow", ".", "."],
];

// Heart 7x6
export const HEART: Sprite = [
  [".", "heart", "heart", ".", "heart", "heart", "."],
  ["heart", "heartDark", "heart", "heart", "heart", "heartDark", "heart"],
  ["heart", "heart", "heart", "heart", "heart", "heart", "heart"],
  [".", "heart", "heart", "heart", "heart", "heart", "."],
  [".", ".", "heart", "heart", "heart", ".", "."],
  [".", ".", ".", "heart", ".", ".", "."],
];

// Enemy: red slime 10x8
export const SLIME: Sprite = [
  [".", ".", ".", "enemyBody", "enemyBody", "enemyBody", "enemyBody", ".", ".", "."],
  [".", ".", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", ".", "."],
  [".", "enemyBody", "enemyEye", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyEye", "enemyBody", "."],
  [".", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "."],
  ["enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "enemyBody"],
  ["enemyBody", "enemyDark", "enemyBody", "enemyBody", "enemyDark", "enemyDark", "enemyBody", "enemyBody", "enemyDark", "enemyBody"],
  ["enemyDark", "enemyDark", "enemyDark", "enemyDark", "enemyDark", "enemyDark", "enemyDark", "enemyDark", "enemyDark", "enemyDark"],
  [".", "enemyDark", ".", "enemyDark", ".", ".", "enemyDark", ".", "enemyDark", "."],
];

// Portal 8x14
export const PORTAL: Sprite = [
  [".", ".", "portal", "portal", "portal", "portal", ".", "."],
  [".", "portal", "portalCore", "portal", "portal", "portalCore", "portal", "."],
  ["portal", "portalCore", "portal", "portalCore", "portalCore", "portal", "portalCore", "portal"],
  ["portal", "portal", "portalCore", "portal", "portal", "portalCore", "portal", "portal"],
  ["portal", "portalCore", "portal", "portalCore", "portalCore", "portal", "portalCore", "portal"],
  ["portal", "portal", "portalCore", "portal", "portal", "portalCore", "portal", "portal"],
  ["portal", "portalCore", "portal", "portalCore", "portalCore", "portal", "portalCore", "portal"],
  ["portal", "portal", "portalCore", "portal", "portal", "portalCore", "portal", "portal"],
  ["portal", "portalCore", "portal", "portalCore", "portalCore", "portal", "portalCore", "portal"],
  ["portal", "portal", "portalCore", "portal", "portal", "portalCore", "portal", "portal"],
  ["portal", "portalCore", "portal", "portalCore", "portalCore", "portal", "portalCore", "portal"],
  ["portal", "portal", "portalCore", "portal", "portal", "portalCore", "portal", "portal"],
  [".", "portal", "portalCore", "portal", "portal", "portalCore", "portal", "."],
  [".", ".", "portal", "portal", "portal", "portal", ".", "."],
];

// Retro pixel car (top-down) 10x12
export const CAR_TOP: Sprite = [
  [".", ".", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", ".", "."],
  [".", "dadShirt", "clockFace", "clockFace", "dadShirt", "dadShirt", "clockFace", "clockFace", "dadShirt", "."],
  [".", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "."],
  ["dadShoes", "dadShoes", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShoes", "dadShoes"],
  ["dadShoes", "dadShoes", "dadShirt", "clockFace", "clockFace", "clockFace", "clockFace", "dadShirt", "dadShoes", "dadShoes"],
  [".", ".", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", ".", "."],
  [".", ".", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", ".", "."],
  [".", ".", "dadShirt", "clockFace", "clockFace", "clockFace", "clockFace", "dadShirt", ".", "."],
  ["dadShoes", "dadShoes", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShoes", "dadShoes"],
  ["dadShoes", "dadShoes", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShoes", "dadShoes"],
  [".", "dadShirt", "coinOuter", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "coinOuter", "dadShirt", "."],
  [".", ".", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", "dadShirt", ".", "."],
];

// Obstacle car (green)
export const CAR_ENEMY: Sprite = [
  [".", ".", "grassHopperDark", "grassHopperDark", "grassHopperDark", "grassHopperDark", "grassHopperDark", "grassHopperDark", ".", "."],
  [".", "grassHopperDark", "clockFace", "clockFace", "grassHopperDark", "grassHopperDark", "clockFace", "clockFace", "grassHopperDark", "."],
  [".", "grassHopperDark", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopperDark", "."],
  ["dadShoes", "dadShoes", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "dadShoes", "dadShoes"],
  ["dadShoes", "dadShoes", "grassHopper", "clockFace", "clockFace", "clockFace", "clockFace", "grassHopper", "dadShoes", "dadShoes"],
  [".", ".", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", ".", "."],
  [".", ".", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", ".", "."],
  [".", ".", "grassHopper", "clockFace", "clockFace", "clockFace", "clockFace", "grassHopper", ".", "."],
  ["dadShoes", "dadShoes", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "dadShoes", "dadShoes"],
  ["dadShoes", "dadShoes", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "dadShoes", "dadShoes"],
  [".", "grassHopperDark", "grassHopperDark", "grassHopper", "grassHopper", "grassHopper", "grassHopper", "grassHopperDark", "grassHopperDark", "."],
  [".", ".", "grassHopperDark", "grassHopperDark", "grassHopperDark", "grassHopperDark", "grassHopperDark", "grassHopperDark", ".", "."],
];

// Big boss silly enemy for Level 5 (Arcade machine 12x14)
export const ARCADE_BOSS: Sprite = [
  [".", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "."],
  ["clockHand", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "clockHand"],
  ["clockHand", "uiText", "portal", "portal", "portal", "portal", "portal", "portal", "portal", "portal", "uiText", "clockHand"],
  ["clockHand", "uiText", "portal", "enemyEye", "portal", "portal", "portal", "portal", "enemyEye", "portal", "uiText", "clockHand"],
  ["clockHand", "uiText", "portal", "portal", "portal", "enemyBody", "enemyBody", "portal", "portal", "portal", "uiText", "clockHand"],
  ["clockHand", "uiText", "portal", "portal", "enemyBody", "enemyBody", "enemyBody", "enemyBody", "portal", "portal", "uiText", "clockHand"],
  ["clockHand", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "uiText", "clockHand"],
  ["clockHand", "coinOuter", "coinOuter", "coinOuter", "clockHand", "clockHand", "clockHand", "clockHand", "coinOuter", "coinOuter", "coinOuter", "clockHand"],
  ["clockHand", "clockHand", "coinOuter", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "coinOuter", "clockHand", "clockHand"],
  ["clockHand", "enemyBody", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "grassHopper", "clockHand"],
  ["clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand"],
  ["clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand", "clockHand"],
  [".", "clockHand", "clockHand", ".", ".", ".", ".", ".", ".", "clockHand", "clockHand", "."],
  [".", "clockHand", "clockHand", ".", ".", ".", ".", ".", ".", "clockHand", "clockHand", "."],
];
