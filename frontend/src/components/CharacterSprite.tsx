import React from "react";
import { CHARS, charFrame } from "../game/characters";
import { PixelSprite } from "../game/sprites";

/**
 * Animated family characters — detailed 16-bit pixel sprites modelled on the
 * user's reference art (outfits, hair, glasses). Fully animated:
 * - walking: legs step alternately, arms swing, long hair sways
 * - idle: blink / head-tilt, clasped or crossed arm poses
 * Side view while moving, front view while standing.
 */

export type CharWho = "dad" | "mum" | "tesh" | "jd";

const BASE_PX = 2;

// In-world footprint sizes (px) at scale 1
export const CHAR_SIZES: Record<CharWho, { w: number; h: number }> = {
  dad: { w: CHARS.dad.w * BASE_PX, h: CHARS.dad.h * BASE_PX },
  mum: { w: CHARS.mum.w * BASE_PX, h: CHARS.mum.h * BASE_PX },
  tesh: { w: CHARS.tesh.w * BASE_PX, h: CHARS.tesh.h * BASE_PX },
  jd: { w: CHARS.jd.w * BASE_PX, h: CHARS.jd.h * BASE_PX },
};

export function CharacterSprite({
  who,
  moving = false,
  tick = 0,
  flip = false,
  scale = 1,
}: {
  who: CharWho;
  moving?: boolean;
  tick?: number;
  flip?: boolean;
  scale?: number;
}) {
  const cs = CHARS[who];
  const frame = charFrame(moving, tick * 0.02, tick);
  const dir = moving ? "side" : "down";
  return <PixelSprite sprite={cs[dir][frame]} pixelSize={BASE_PX * scale} flipX={flip} />;
}
