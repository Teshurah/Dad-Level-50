// Retro 16-bit color palette for Dad's Level 50
export const COLORS = {
  // Background layers
  skyDay: "#5aa9e6",
  skyDusk: "#f4a261",
  skyNight: "#1a1128",
  ground: "#6b3f2a",
  groundTop: "#8b5a2b",
  grass: "#3d8c40",
  grassTop: "#5cc75f",
  stone: "#6d6875",
  stoneTop: "#9a8f96",

  // Player (Dad)
  dadSkin: "#f5c6a5",
  dadHair: "#3a2517",
  dadShirt: "#c1272d",
  dadPants: "#264653",
  dadShoes: "#2a1a0a",

  // Mum
  mumSkin: "#f5c6a5",
  mumHair: "#7a3b1a",
  mumShirt: "#8a4fbe",
  mumPants: "#2b2b57",

  // Teshurah (Tesh)
  teshSkin: "#e8b48d",
  teshHair: "#1a0f0a",
  teshShirt: "#e76f51",
  teshPants: "#264653",

  // Brother (JD)
  jdSkin: "#f5c6a5",
  jdHair: "#2a1a0a",
  jdShirt: "#2a9d8f",
  jdPants: "#1d3557",

  // Grasshopper / Time Keeper
  grassHopper: "#7cb518",
  grassHopperDark: "#3f6b0a",
  clockFace: "#f4e04d",
  clockHand: "#1a1128",

  // Items
  coinOuter: "#f4c430",
  coinInner: "#ffe066",
  coinShadow: "#a97b00",
  heart: "#e63946",
  heartDark: "#8b1e2b",

  // UI
  uiBg: "#0f0a1e",
  uiPanel: "#1a1128",
  uiBorder: "#f4c430",
  uiText: "#fef9ef",
  uiTextDim: "#8b7ea6",
  uiAccent: "#e76f51",
  uiSuccess: "#5cc75f",
  uiDanger: "#e63946",

  // Enemies
  enemyBody: "#8b1e2b",
  enemyDark: "#4a0a12",
  enemyEye: "#fef9ef",

  // Effects
  portal: "#c77dff",
  portalCore: "#f0aaff",
  particle: "#f4e04d",
  transparent: "transparent",
} as const;

export type ColorKey = keyof typeof COLORS;
