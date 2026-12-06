import React from "react";
import { Image, View } from "react-native";

export type CharWho = "dad" | "mum" | "tesh" | "jd";
export type CharDir = "down" | "up" | "side";

// Forward-facing frames cut directly from the family's cutscene video.
// Mario-style: characters always face the player; feet shuffle while walking.
// [0]=stand, [1]=left step, [2]=right step, [3]=idle breathe
const F: Record<CharWho, any[]> = {
  dad: [
    require("../../assets/charframes/dad_d0.png"),
    require("../../assets/charframes/dad_d1.png"),
    require("../../assets/charframes/dad_d2.png"),
    require("../../assets/charframes/dad_d3.png"),
  ],
  mum: [
    require("../../assets/charframes/mum_d0.png"),
    require("../../assets/charframes/mum_d1.png"),
    require("../../assets/charframes/mum_d2.png"),
    require("../../assets/charframes/mum_d3.png"),
  ],
  tesh: [
    require("../../assets/charframes/tesh_d0.png"),
    require("../../assets/charframes/tesh_d1.png"),
    require("../../assets/charframes/tesh_d2.png"),
    require("../../assets/charframes/tesh_d3.png"),
  ],
  jd: [
    require("../../assets/charframes/jd_d0.png"),
    require("../../assets/charframes/jd_d1.png"),
    require("../../assets/charframes/jd_d2.png"),
    require("../../assets/charframes/jd_d3.png"),
  ],
};

export const ALL_CHAR_FRAME_MODULES: any[] = Object.values(F).flat();

// Render sizes (asset native size — keeps pixels sharp)
export const CHAR_SIZES: Record<CharWho, { w: number; h: number }> = {
  dad: { w: 26, h: 60 },
  mum: { w: 19, h: 52 },
  tesh: { w: 20, h: 56 },
  jd: { w: 22, h: 56 },
};

const WALK_SEQ = [1, 0, 2, 0];

export function CharacterSprite({
  who,
  moving = false,
  tick = 0,
  scale = 1,
  // kept for call-site compatibility — characters always face forward now
  dir: _dir = "down",
  flip: _flip = false,
}: {
  who: CharWho;
  moving?: boolean;
  tick?: number;
  scale?: number;
  dir?: CharDir;
  flip?: boolean;
}) {
  const frames = F[who];
  const idx = moving ? WALK_SEQ[Math.floor(tick / 4) % 4] : Math.floor(tick / 16) % 8 === 7 ? 3 : 0;
  const { w, h } = CHAR_SIZES[who];
  const W = w * scale;
  const H = h * scale;
  // render all frames stacked, toggle opacity — avoids image remount flicker on web
  return (
    <View style={{ width: W, height: H }}>
      {frames.map((src, i) => (
        <Image
          key={i}
          source={src}
          style={{ position: "absolute", width: W, height: H, opacity: i === idx ? 1 : 0 }}
          resizeMode="contain"
        />
      ))}
    </View>
  );
}
