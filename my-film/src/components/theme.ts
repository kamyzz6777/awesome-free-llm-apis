import { loadFont } from "@remotion/google-fonts/ComicNeue";

export const { fontFamily } = loadFont("normal", { weights: ["400", "700"] });

export const W = 1920;
export const H = 1080;
export const BAR = 60;
export const FLOOR_Y = Math.round(H * 0.78);

export const C = {
  bg: "#07070B",
  bgLift: "#12121A",
  line: "#5A5A66",
  propFill: "#1C1C26",
  propFill2: "#2A2A36",
  body: "#FF8A3D",
  face: "#1A0E08",
  shadow: "#000000",
  accent: "#9B6BFF",
  white: "#FFFFFF",
  warm: "#FFC877",
  cold: "#BFD9FF",
};

// Smooth deterministic wobble, used to make outlines "boil" gently.
export const wobble = (frame: number, seed: number, amp = 1.6) =>
  amp *
  (Math.sin(frame * 0.21 + seed * 12.9898) * 0.6 +
    Math.sin(frame * 0.13 + seed * 78.233) * 0.4);

// Path through points with a wobble on each, closed.
export const wobblyPath = (pts: [number, number][], frame: number, seed: number, amp = 1.6) => {
  const p = pts.map(([x, y], i) => [
    x + wobble(Math.floor(frame / 3), seed + i * 1.7, amp),
    y + wobble(Math.floor(frame / 3), seed + i * 3.1 + 40, amp),
  ]);
  return `M ${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z`;
};

// Rectangle outline with extra points along each edge, so it can wobble.
export const rectPts = (x: number, y: number, w: number, h: number, steps = 4): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i < steps; i++) pts.push([x + (w * i) / steps, y]);
  for (let i = 0; i < steps; i++) pts.push([x + w, y + (h * i) / steps]);
  for (let i = 0; i < steps; i++) pts.push([x + w - (w * i) / steps, y + h]);
  for (let i = 0; i < steps; i++) pts.push([x, y + h - (h * i) / steps]);
  return pts;
};
