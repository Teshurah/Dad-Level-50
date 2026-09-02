import React from "react";
import { View, Image } from "react-native";

/**
 * Family character sprites built directly from the user's uploaded family art.
 * Each character was re-sampled onto a strict pixel grid and sliced into
 * head / arms / legs layers to create true frame animation:
 *  - frames 0/1/2: stand, left-step, right-step (legs alternate, arms swing, head bobs)
 *  - frame 3 (down only): idle breathing
 * Directions: down (front), up (generated back view), side (flip for left).
 * Frames are pre-scaled 2x with nearest-neighbour so pixels stay crisp.
 */

export type CharWho = "dad" | "mum" | "tesh" | "jd";
export type CharDir = "down" | "up" | "side";

const F: Record<CharWho, Record<CharDir, any[]>> = {
  dad: {
    down: [
      require("../../assets/charframes/dad_d0.png"),
      require("../../assets/charframes/dad_d1.png"),
      require("../../assets/charframes/dad_d2.png"),
      require("../../assets/charframes/dad_d3.png"),
    ],
    up: [
      require("../../assets/charframes/dad_u0.png"),
      require("../../assets/charframes/dad_u1.png"),
      require("../../assets/charframes/dad_u2.png"),
    ],
    side: [
      require("../../assets/charframes/dad_s0.png"),
      require("../../assets/charframes/dad_s1.png"),
      require("../../assets/charframes/dad_s2.png"),
    ],
  },
  mum: {
    down: [
      require("../../assets/charframes/mum_d0.png"),
      require("../../assets/charframes/mum_d1.png"),
      require("../../assets/charframes/mum_d2.png"),
      require("../../assets/charframes/mum_d3.png"),
    ],
    up: [
      require("../../assets/charframes/mum_u0.png"),
      require("../../assets/charframes/mum_u1.png"),
      require("../../assets/charframes/mum_u2.png"),
    ],
    side: [
      require("../../assets/charframes/mum_s0.png"),
      require("../../assets/charframes/mum_s1.png"),
      require("../../assets/charframes/mum_s2.png"),
    ],
  },
  tesh: {
    down: [
      require("../../assets/charframes/tesh_d0.png"),
      require("../../assets/charframes/tesh_d1.png"),
      require("../../assets/charframes/tesh_d2.png"),
      require("../../assets/charframes/tesh_d3.png"),
    ],
    up: [
      require("../../assets/charframes/tesh_u0.png"),
      require("../../assets/charframes/tesh_u1.png"),
      require("../../assets/charframes/tesh_u2.png"),
    ],
    side: [
      require("../../assets/charframes/tesh_s0.png"),
      require("../../assets/charframes/tesh_s1.png"),
      require("../../assets/charframes/tesh_s2.png"),
    ],
  },
  jd: {
    down: [
      require("../../assets/charframes/jd_d0.png"),
      require("../../assets/charframes/jd_d1.png"),
      require("../../assets/charframes/jd_d2.png"),
      require("../../assets/charframes/jd_d3.png"),
    ],
    up: [
      require("../../assets/charframes/jd_u0.png"),
      require("../../assets/charframes/jd_u1.png"),
      require("../../assets/charframes/jd_u2.png"),
    ],
    side: [
      require("../../assets/charframes/jd_s0.png"),
      require("../../assets/charframes/jd_s1.png"),
      require("../../assets/charframes/jd_s2.png"),
    ],
  },
};

// Render sizes (asset native size — no runtime scaling, keeps pixels sharp)
export const CHAR_SIZES: Record<CharWho, { w: number; h: number }> = {
  dad: { w: 38, h: 86 },
  mum: { w: 28, h: 70 },
  tesh: { w: 36, h: 78 },
  jd: { w: 36, h: 78 },
};

const WALK_SEQ = [1, 0, 2, 0];

export function CharacterSprite({
  who,
  moving = false,
  tick = 0,
  flip = false,
  dir = "down",
  scale = 1,
}: {
  who: CharWho;
  moving?: boolean;
  tick?: number;
  flip?: boolean;
  dir?: CharDir;
  scale?: number;
}) {
  const { w, h } = CHAR_SIZES[who];
  const frames = F[who][dir];
  let idx: number;
  if (moving) {
    idx = WALK_SEQ[Math.floor(tick / 7) % 4];
  } else {
    idx = dir === "down" && Math.floor(tick / 60) % 4 === 3 ? 3 : 0;
  }
  const src = frames[Math.min(idx, frames.length - 1)];
  return (
    <View style={{ width: w * scale, height: h * scale, pointerEvents: "none" }}>
      <Image
        source={src}
        style={{
          width: w * scale,
          height: h * scale,
          transform: [{ scaleX: flip && dir === "side" ? -1 : 1 }],
        }}
        resizeMode="contain"
      />
    </View>
  );
}
