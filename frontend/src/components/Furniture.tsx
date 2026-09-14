import React from "react";
import { View } from "react-native";
import { PixelText } from "./RetroUI";

/**
 * Top-down pixel-art furniture & environment objects.
 * Each type has a fixed size (used for collision) and is drawn from a slightly
 * angled overhead perspective with pixel shadows.
 */

export type FurnType =
  | "couch"
  | "tv"
  | "console"
  | "coffeeTable"
  | "present"
  | "rug"
  | "plant"
  | "bookshelf"
  | "banner"
  | "balloon"
  | "window"
  | "fridge"
  | "kitchenTable"
  | "bed"
  | "tree"
  | "bush"
  | "rock"
  | "chest"
  | "photo"
  | "palm"
  | "clockDecal"
  | "braai"
  | "stump"
  | "gate"
  | "arch"
  | "piano"
  | "guitar"
  | "amp"
  | "sign";

export const FURN: Record<FurnType, { w: number; h: number; solid: boolean }> = {
  couch: { w: 132, h: 56, solid: true },
  tv: { w: 96, h: 60, solid: true },
  console: { w: 44, h: 26, solid: true },
  coffeeTable: { w: 96, h: 52, solid: true },
  present: { w: 30, h: 30, solid: true },
  rug: { w: 300, h: 180, solid: false },
  plant: { w: 36, h: 44, solid: true },
  bookshelf: { w: 64, h: 92, solid: true },
  banner: { w: 280, h: 30, solid: false },
  balloon: { w: 24, h: 44, solid: false },
  window: { w: 70, h: 36, solid: false },
  fridge: { w: 48, h: 80, solid: true },
  kitchenTable: { w: 110, h: 60, solid: true },
  bed: { w: 80, h: 120, solid: true },
  tree: { w: 72, h: 80, solid: true },
  bush: { w: 48, h: 32, solid: true },
  rock: { w: 40, h: 30, solid: true },
  chest: { w: 48, h: 40, solid: true },
  photo: { w: 40, h: 50, solid: false },
  palm: { w: 70, h: 88, solid: true },
  clockDecal: { w: 60, h: 60, solid: false },
  braai: { w: 56, h: 52, solid: true },
  stump: { w: 66, h: 58, solid: false },
  gate: { w: 72, h: 60, solid: false },
  arch: { w: 74, h: 64, solid: false },
  piano: { w: 100, h: 62, solid: true },
  guitar: { w: 36, h: 58, solid: true },
  amp: { w: 60, h: 56, solid: false },
  sign: { w: 44, h: 52, solid: true },
};

const PRESENT_COLORS = [
  ["#c1272d", "#f4c430"],
  ["#2a9d8f", "#fef9ef"],
  ["#8a4fbe", "#ffe066"],
];

function Shadow({ w, h }: { w: number; h: number }) {
  return (
    <View
      style={{
        position: "absolute",
        left: 3,
        top: h - 7,
        width: w - 6,
        height: 8,
        backgroundColor: "rgba(0,0,0,0.22)",
        borderRadius: 4,
      }}
    />
  );
}

export function Furniture({
  type,
  x,
  y,
  variant = 0,
  open = false,
}: {
  type: FurnType;
  x: number;
  y: number;
  variant?: number;
  open?: boolean;
}) {
  const { w, h } = FURN[type];
  return (
    <View style={{ position: "absolute", left: x, top: y, width: w, height: h, pointerEvents: "none" }}>
      {type !== "rug" && type !== "banner" && type !== "window" && type !== "photo" && type !== "clockDecal" ? (
        <Shadow w={w} h={h} />
      ) : null}
      {renderInner(type, w, h, variant, open)}
    </View>
  );
}

function renderInner(type: FurnType, w: number, h: number, variant: number, open: boolean) {
  switch (type) {
    case "couch":
      return (
        <>
          {/* backrest */}
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: 16, backgroundColor: "#5c3d6e" }} />
          {/* seat */}
          <View style={{ position: "absolute", left: 8, top: 16, width: w - 16, height: h - 24, backgroundColor: "#7a4f91" }} />
          {/* cushion split */}
          <View style={{ position: "absolute", left: w / 2 - 2, top: 18, width: 4, height: h - 28, backgroundColor: "#5c3d6e" }} />
          {/* armrests */}
          <View style={{ position: "absolute", left: 0, top: 12, width: 10, height: h - 16, backgroundColor: "#4a3159" }} />
          <View style={{ position: "absolute", right: 0, top: 12, width: 10, height: h - 16, backgroundColor: "#4a3159" }} />
        </>
      );
    case "tv":
      return (
        <>
          {/* stand */}
          <View style={{ position: "absolute", left: 4, top: h - 14, width: w - 8, height: 10, backgroundColor: "#3a2517" }} />
          {/* body */}
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 14, backgroundColor: "#1a1128", borderWidth: 4, borderColor: "#3a2517" }} />
          {/* screen glow */}
          <View style={{ position: "absolute", left: 8, top: 6, width: w - 16, height: h - 30, backgroundColor: "#3a6ea5" }}>
            <View style={{ position: "absolute", left: 4, top: 4, width: 12, height: 6, backgroundColor: "#7db4e6" }} />
          </View>
        </>
      );
    case "console":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 6, backgroundColor: "#3d3d3d" }} />
          <View style={{ position: "absolute", left: 4, top: 4, width: 10, height: 4, backgroundColor: "#5cc75f" }} />
          {/* controller wires */}
          <View style={{ position: "absolute", left: 8, top: h - 6, width: 3, height: 6, backgroundColor: "#222" }} />
          <View style={{ position: "absolute", right: 8, top: h - 6, width: 3, height: 6, backgroundColor: "#222" }} />
        </>
      );
    case "coffeeTable":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 6, backgroundColor: "#8b5a2b", borderWidth: 3, borderColor: "#6b3f2a" }} />
          <View style={{ position: "absolute", left: 6, top: 5, width: w - 12, height: 4, backgroundColor: "#a97142" }} />
        </>
      );
    case "present": {
      const [box, ribbon] = PRESENT_COLORS[variant % PRESENT_COLORS.length];
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 4, width: w, height: h - 8, backgroundColor: box }} />
          <View style={{ position: "absolute", left: w / 2 - 3, top: 4, width: 6, height: h - 8, backgroundColor: ribbon }} />
          <View style={{ position: "absolute", left: 0, top: h / 2 - 2, width: w, height: 5, backgroundColor: ribbon }} />
          {/* bow */}
          <View style={{ position: "absolute", left: w / 2 - 6, top: 0, width: 12, height: 7, backgroundColor: ribbon }} />
        </>
      );
    }
    case "rug":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, backgroundColor: "#b2503c" }} />
          <View style={{ position: "absolute", left: 12, top: 12, width: w - 24, height: h - 24, backgroundColor: "#d98a4a" }} />
          <View style={{ position: "absolute", left: 26, top: 26, width: w - 52, height: h - 52, backgroundColor: "#b2503c" }} />
          <View style={{ position: "absolute", left: 40, top: 40, width: w - 80, height: h - 80, backgroundColor: "#e8b48d" }} />
        </>
      );
    case "plant":
      return (
        <>
          <View style={{ position: "absolute", left: w / 2 - 10, top: h - 18, width: 20, height: 14, backgroundColor: "#a5713d" }} />
          <View style={{ position: "absolute", left: 2, top: 6, width: w - 4, height: 18, backgroundColor: "#3d8c40" }} />
          <View style={{ position: "absolute", left: 8, top: 0, width: w - 16, height: 14, backgroundColor: "#5cc75f" }} />
          <View style={{ position: "absolute", left: w / 2 - 3, top: 18, width: 6, height: 10, backgroundColor: "#2f6a3a" }} />
        </>
      );
    case "bookshelf":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 6, backgroundColor: "#6b3f2a", borderWidth: 3, borderColor: "#4a2c1a" }} />
          {[0, 1, 2].map((s) => (
            <View key={s} style={{ position: "absolute", left: 6, top: 8 + s * 26, width: w - 12, height: 18, backgroundColor: "#3a2517", flexDirection: "row", alignItems: "flex-end" }}>
              {["#c1272d", "#2a9d8f", "#f4c430", "#8a4fbe", "#5aa9e6"].map((bc, i) => (
                <View key={i} style={{ width: 7, height: 10 + ((i + s) % 3) * 3, backgroundColor: bc, marginLeft: 2 }} />
              ))}
            </View>
          ))}
        </>
      );
    case "banner":
      return (
        <View style={{ width: w, height: h, backgroundColor: "#c1272d", borderWidth: 3, borderColor: "#f4c430", alignItems: "center", justifyContent: "center" }}>
          <PixelText size={11} color="#ffe066">HAPPY 50TH DAD!</PixelText>
        </View>
      );
    case "balloon": {
      const bc = ["#e63946", "#f4c430", "#5aa9e6"][variant % 3];
      return (
        <>
          <View style={{ position: "absolute", left: 2, top: 0, width: 20, height: 22, borderRadius: 8, backgroundColor: bc }} />
          <View style={{ position: "absolute", left: 6, top: 3, width: 5, height: 5, backgroundColor: "rgba(255,255,255,0.5)" }} />
          <View style={{ position: "absolute", left: 11, top: 22, width: 2, height: 20, backgroundColor: "#8b7ea6" }} />
        </>
      );
    }
    case "window":
      return (
        <View style={{ width: w, height: h, backgroundColor: "#a3d9ff", borderWidth: 4, borderColor: "#4a2c1a" }}>
          <View style={{ position: "absolute", left: w / 2 - 2 - 4, top: 0, width: 4, height: h - 8, backgroundColor: "#4a2c1a" }} />
          <View style={{ position: "absolute", left: 0, top: h / 2 - 2 - 4, width: w - 8, height: 4, backgroundColor: "#4a2c1a" }} />
        </View>
      );
    case "fridge":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 6, backgroundColor: "#d8dde3", borderWidth: 3, borderColor: "#9aa3ad" }} />
          <View style={{ position: "absolute", left: 4, top: h * 0.35, width: w - 8, height: 3, backgroundColor: "#9aa3ad" }} />
          <View style={{ position: "absolute", left: 6, top: 10, width: 4, height: 12, backgroundColor: "#9aa3ad" }} />
        </>
      );
    case "kitchenTable":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 6, backgroundColor: "#a97142", borderWidth: 3, borderColor: "#6b3f2a" }} />
          {/* plates */}
          <View style={{ position: "absolute", left: 14, top: 12, width: 18, height: 14, backgroundColor: "#fef9ef", borderRadius: 4 }} />
          <View style={{ position: "absolute", right: 14, top: 20, width: 18, height: 14, backgroundColor: "#fef9ef", borderRadius: 4 }} />
        </>
      );
    case "bed":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 6, backgroundColor: "#8b5a2b", borderWidth: 3, borderColor: "#5c3a1c" }} />
          <View style={{ position: "absolute", left: 5, top: 5, width: w - 10, height: 24, backgroundColor: "#fef9ef" }} />
          <View style={{ position: "absolute", left: 5, top: 32, width: w - 10, height: h - 44, backgroundColor: "#3a6ea5" }} />
          <View style={{ position: "absolute", left: 5, top: 32, width: w - 10, height: 6, backgroundColor: "#2b5480" }} />
        </>
      );
    case "tree":
      return (
        <>
          <View style={{ position: "absolute", left: w / 2 - 8, top: h - 26, width: 16, height: 22, backgroundColor: "#6b3f2a" }} />
          <View style={{ position: "absolute", left: 0, top: 14, width: w, height: 34, backgroundColor: "#2f6a3a" }} />
          <View style={{ position: "absolute", left: 10, top: 0, width: w - 20, height: 26, backgroundColor: "#3d8c40" }} />
          <View style={{ position: "absolute", left: 18, top: 6, width: 10, height: 8, backgroundColor: "#5cc75f" }} />
        </>
      );
    case "bush":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 8, width: w, height: h - 10, backgroundColor: "#2f6a3a" }} />
          <View style={{ position: "absolute", left: 6, top: 0, width: w - 12, height: 16, backgroundColor: "#3d8c40" }} />
          <View style={{ position: "absolute", left: 12, top: 4, width: 8, height: 6, backgroundColor: "#5cc75f" }} />
        </>
      );
    case "rock":
      return (
        <>
          <View style={{ position: "absolute", left: 2, top: 6, width: w - 4, height: h - 10, backgroundColor: "#6d6875" }} />
          <View style={{ position: "absolute", left: 8, top: 0, width: w - 16, height: 12, backgroundColor: "#9a8f96" }} />
        </>
      );
    case "chest":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: open ? 12 : 8, width: w, height: h - (open ? 18 : 14), backgroundColor: "#8b5a2b", borderWidth: 3, borderColor: "#5c3a1c" }} />
          <View style={{ position: "absolute", left: 0, top: open ? 0 : 2, width: w, height: 12, backgroundColor: open ? "#3a2517" : "#a97142", borderWidth: 2, borderColor: "#5c3a1c" }} />
          <View style={{ position: "absolute", left: w / 2 - 4, top: h / 2 - 2, width: 8, height: 10, backgroundColor: "#f4c430" }} />
        </>
      );
    case "photo":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 8, backgroundColor: "#f4c430", borderWidth: 3, borderColor: "#a97b00" }} />
          <View style={{ position: "absolute", left: 6, top: 6, width: w - 12, height: h - 22, backgroundColor: ["#a3d9ff", "#ffd6a5", "#d8bfe8"][variant % 3] }} />
        </>
      );
    case "palm":
      return (
        <>
          <View style={{ position: "absolute", left: w / 2 - 7, top: 24, width: 14, height: h - 30, backgroundColor: "#a97142" }} />
          <View style={{ position: "absolute", left: 0, top: 8, width: 30, height: 12, backgroundColor: "#3d8c40", transform: [{ rotate: "-15deg" }] }} />
          <View style={{ position: "absolute", right: 0, top: 8, width: 30, height: 12, backgroundColor: "#3d8c40", transform: [{ rotate: "15deg" }] }} />
          <View style={{ position: "absolute", left: w / 2 - 14, top: 0, width: 28, height: 12, backgroundColor: "#5cc75f" }} />
        </>
      );
    case "clockDecal":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderRadius: w / 2, backgroundColor: "#f4e04d", borderWidth: 4, borderColor: "#a97b00" }} />
          <View style={{ position: "absolute", left: w / 2 - 2, top: 8, width: 4, height: h / 2 - 6, backgroundColor: "#1a1128" }} />
          <View style={{ position: "absolute", left: w / 2 - 2, top: h / 2 - 2, width: w / 3, height: 4, backgroundColor: "#1a1128" }} />
        </>
      );
    case "braai":
      return (
        <>
          {/* smoke puffs */}
          <View style={{ position: "absolute", left: w / 2 - 6, top: -14, width: 10, height: 8, backgroundColor: "rgba(200,200,210,0.55)", borderRadius: 4 }} />
          <View style={{ position: "absolute", left: w / 2 + 4, top: -24, width: 8, height: 7, backgroundColor: "rgba(200,200,210,0.4)", borderRadius: 4 }} />
          {/* drum body */}
          <View style={{ position: "absolute", left: 2, top: 8, width: w - 4, height: 24, backgroundColor: "#2b2b30", borderWidth: 3, borderColor: "#151518", borderRadius: 6 }} />
          {/* fire glow + coals */}
          <View style={{ position: "absolute", left: 8, top: 12, width: w - 16, height: 8, backgroundColor: "#e0662e" }} />
          <View style={{ position: "absolute", left: 12, top: 13, width: 8, height: 5, backgroundColor: "#ffb03a" }} />
          <View style={{ position: "absolute", left: w - 24, top: 13, width: 8, height: 5, backgroundColor: "#ffb03a" }} />
          {/* grill lines */}
          <View style={{ position: "absolute", left: 8, top: 16, width: w - 16, height: 2, backgroundColor: "#151518" }} />
          <View style={{ position: "absolute", left: 8, top: 20, width: w - 16, height: 2, backgroundColor: "#151518" }} />
          {/* legs */}
          <View style={{ position: "absolute", left: 10, top: 32, width: 5, height: h - 38, backgroundColor: "#151518" }} />
          <View style={{ position: "absolute", right: 10, top: 32, width: 5, height: h - 38, backgroundColor: "#151518" }} />
        </>
      );
    case "stump":
      return (
        <>
          {/* hollow tree stump */}
          <View style={{ position: "absolute", left: 0, top: 6, width: w, height: h - 12, backgroundColor: "#6b3f2a", borderRadius: 12, borderWidth: 3, borderColor: "#4a2c1a" }} />
          <View style={{ position: "absolute", left: 8, top: 12, width: w - 16, height: h - 26, backgroundColor: "#8b5a2b", borderRadius: 10 }} />
          <View style={{ position: "absolute", left: 16, top: 18, width: w - 32, height: h - 38, backgroundColor: "#1a1128", borderRadius: 8 }} />
          {/* mushroom */}
          <View style={{ position: "absolute", left: 6, top: 0, width: 12, height: 8, backgroundColor: "#c1272d", borderRadius: 4 }} />
          <View style={{ position: "absolute", left: 10, top: 7, width: 4, height: 6, backgroundColor: "#fef9ef" }} />
        </>
      );
    case "gate":
      return (
        <>
          {/* posts */}
          <View style={{ position: "absolute", left: 0, top: 0, width: 10, height: h, backgroundColor: "#6b3f2a", borderWidth: 2, borderColor: "#4a2c1a" }} />
          <View style={{ position: "absolute", right: 0, top: 0, width: 10, height: h, backgroundColor: "#6b3f2a", borderWidth: 2, borderColor: "#4a2c1a" }} />
          {/* planks slightly ajar */}
          {[0, 1, 2].map((p) => (
            <View key={p} style={{ position: "absolute", left: 8, top: 8 + p * 16, width: w - 20, height: 10, backgroundColor: "#8b5a2b", borderWidth: 2, borderColor: "#5c3a1c", transform: [{ rotate: "-2deg" }] }} />
          ))}
          <View style={{ position: "absolute", left: w / 2 - 3, top: 6, width: 6, height: h - 12, backgroundColor: "#4a2c1a" }} />
        </>
      );
    case "arch":
      return (
        <>
          {/* stone archway */}
          <View style={{ position: "absolute", left: 0, top: 10, width: 14, height: h - 10, backgroundColor: "#8a8494", borderWidth: 2, borderColor: "#5c5766" }} />
          <View style={{ position: "absolute", right: 0, top: 10, width: 14, height: h - 10, backgroundColor: "#8a8494", borderWidth: 2, borderColor: "#5c5766" }} />
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: 14, backgroundColor: "#9a94a6", borderWidth: 2, borderColor: "#5c5766" }} />
          <View style={{ position: "absolute", left: 14, top: 14, width: w - 28, height: h - 14, backgroundColor: "#241c3f" }} />
          <View style={{ position: "absolute", left: 3, top: 20, width: 8, height: 6, backgroundColor: "#6d6875" }} />
          <View style={{ position: "absolute", right: 3, top: 34, width: 8, height: 6, backgroundColor: "#6d6875" }} />
        </>
      );
    case "piano":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 6, backgroundColor: "#1f1a24", borderWidth: 3, borderColor: "#0d0a10" }} />
          <View style={{ position: "absolute", left: 5, top: 5, width: w - 10, height: 6, backgroundColor: "#3a3242" }} />
          {/* keys */}
          <View style={{ position: "absolute", left: 6, top: h - 26, width: w - 12, height: 16, backgroundColor: "#fef9ef" }} />
          {Array.from({ length: 8 }).map((_, k) => (
            <View key={k} style={{ position: "absolute", left: 10 + k * 10, top: h - 26, width: 4, height: 9, backgroundColor: "#1a1128" }} />
          ))}
        </>
      );
    case "guitar":
      return (
        <>
          {/* body */}
          <View style={{ position: "absolute", left: 2, top: h - 32, width: w - 4, height: 26, backgroundColor: "#a9611f", borderRadius: 12, borderWidth: 3, borderColor: "#6b3f14" }} />
          <View style={{ position: "absolute", left: w / 2 - 5, top: h - 24, width: 10, height: 10, backgroundColor: "#3a2517", borderRadius: 5 }} />
          {/* neck */}
          <View style={{ position: "absolute", left: w / 2 - 3, top: 4, width: 6, height: h - 32, backgroundColor: "#5c3a1c" }} />
          <View style={{ position: "absolute", left: w / 2 - 5, top: 0, width: 10, height: 8, backgroundColor: "#3a2517" }} />
          {/* strings */}
          <View style={{ position: "absolute", left: w / 2 - 1, top: 6, width: 2, height: h - 18, backgroundColor: "#d8dde3" }} />
        </>
      );
    case "amp":
      return (
        <>
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 4, backgroundColor: "#2b2b30", borderWidth: 3, borderColor: "#151518" }} />
          {/* speaker grill */}
          <View style={{ position: "absolute", left: 8, top: 14, width: w - 16, height: h - 26, backgroundColor: "#1a1128" }}>
            {Array.from({ length: 3 }).map((_, r) => (
              <View key={r} style={{ position: "absolute", left: 3, top: 3 + r * 8, width: w - 22, height: 3, backgroundColor: "#3a3242" }} />
            ))}
          </View>
          {/* knobs */}
          <View style={{ position: "absolute", left: 8, top: 5, width: 6, height: 6, borderRadius: 3, backgroundColor: "#f4c430" }} />
          <View style={{ position: "absolute", left: 20, top: 5, width: 6, height: 6, borderRadius: 3, backgroundColor: "#9aa3ad" }} />
        </>
      );
    case "sign":
      return (
        <>
          <View style={{ position: "absolute", left: w / 2 - 4, top: 20, width: 8, height: h - 24, backgroundColor: "#6b3f2a" }} />
          <View style={{ position: "absolute", left: 0, top: 0, width: w, height: 26, backgroundColor: "#a97142", borderWidth: 3, borderColor: "#5c3a1c" }} />
          <View style={{ position: "absolute", left: 6, top: 7, width: w - 12, height: 3, backgroundColor: "#5c3a1c" }} />
          <View style={{ position: "absolute", left: 6, top: 14, width: w - 18, height: 3, backgroundColor: "#5c3a1c" }} />
        </>
      );
    default:
      return null;
  }
}
