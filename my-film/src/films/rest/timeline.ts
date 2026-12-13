import { interpolate } from "remotion";

// REST: "What if you never needed to sleep again?"  4800 frames = 2 min 40 s at 30 fps.
// Every timing in the film lives here.

export const DURATION = 4800;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const T = {
  lampOff1: 75,
  clock: [120, 200] as const,
  sitUp: 300,
  stand: 345,
  lampOn1: 380,
  night1: 400,
  friendOn1: 570,
  buzz1: 630,
  montage: 900, // 12 shots of 36 frames
  headlampAt: 1450,
  friendOn2: 1600,
  buzz2: 1640,
  phoneCU: [1660, 1760] as const,
  friendOff2: 1900,
  shadowIn: 2010,
  beats: 2382, // 8 beats of 90 frames
  night100: 3102,
  look: 3582,
  windowCU: [3700, 3760] as const,
  switchCU: [3760, 3895] as const,
  press: 3860,
  headlampOff: 3935,
  shadowMelt: [3945, 4000] as const,
  friendOn3: 4140,
  buzz3: 4200,
  pick: 4230,
  wave3: [4280, 4420] as const,
  title: 4440,
};

export type Activity = "book" | "paint" | "dumbbell" | "guitar";
const ACTS: Activity[] = ["book", "paint", "dumbbell", "guitar"];

export type Shot =
  | { kind: "wide"; from: number; to: number }
  | { kind: "clock"; from: number; to: number }
  | { kind: "phone"; from: number; to: number; text: string; lit: number }
  | { kind: "activity"; from: number; to: number; act: Activity; cold: boolean }
  | { kind: "window"; from: number; to: number }
  | { kind: "switch"; from: number; to: number }
  | { kind: "title"; from: number; to: number };

const MONTAGE_NIGHTS = [2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const BEAT_NIGHTS = [30, 38, 45, 52, 60, 73, 85, 99];
// Windows across the street (index = row * 4 + col). The friend's window is 5.
export const FRIEND = 5;
export const LIT_AT_START = [0, 2, 3, 4, 6, 7, 9, 10];
const DARK_ORDER = [10, 3, 7, 0, 9, 2, 6, 4];

export const shots: Shot[] = (() => {
  const s: Shot[] = [
    { kind: "wide", from: 0, to: T.clock[0] },
    { kind: "clock", from: T.clock[0], to: T.clock[1] },
    { kind: "wide", from: T.clock[1], to: T.montage },
  ];
  for (let i = 0; i < 12; i++) {
    s.push({ kind: "activity", from: T.montage + i * 36, to: T.montage + (i + 1) * 36, act: ACTS[i % 4], cold: false });
  }
  s.push({ kind: "wide", from: T.montage + 432, to: T.phoneCU[0] });
  s.push({ kind: "phone", from: T.phoneCU[0], to: T.phoneCU[1], text: "movie night?", lit: 1 });
  s.push({ kind: "wide", from: T.phoneCU[1], to: T.beats });
  for (let k = 0; k < 8; k++) {
    const b = T.beats + k * 90;
    if (k === 3) {
      s.push({ kind: "phone", from: b, to: b + 50, text: "3 missed calls", lit: 0.6 });
      s.push({ kind: "wide", from: b + 50, to: b + 90 });
    } else {
      s.push({ kind: "activity", from: b, to: b + 30, act: ACTS[k % 4], cold: true });
      s.push({ kind: "wide", from: b + 30, to: b + 90 });
    }
  }
  s.push({ kind: "wide", from: T.night100, to: T.windowCU[0] });
  s.push({ kind: "window", from: T.windowCU[0], to: T.windowCU[1] });
  s.push({ kind: "switch", from: T.switchCU[0], to: T.switchCU[1] });
  s.push({ kind: "wide", from: T.switchCU[1], to: T.title });
  s.push({ kind: "title", from: T.title, to: DURATION });
  return s;
})();

export const shotAt = (f: number) => shots.find((s) => f >= s.from && f < s.to) ?? shots[shots.length - 1];

// The NIGHT counter: value and the frame it last changed.
export const nightAt = (f: number): { value: number; changedAt: number } => {
  const changes: [number, number][] = [[T.night1, 1]];
  MONTAGE_NIGHTS.forEach((n, i) => changes.push([T.montage + i * 36, n]));
  changes.push([T.montage + 432, 13]);
  BEAT_NIGHTS.forEach((n, k) => changes.push([T.beats + k * 90, n]));
  changes.push([T.night100, 100]);
  let cur: [number, number] = [0, 0];
  let prevVal = -1;
  let changedAt = 0;
  for (const c of changes) {
    if (c[0] <= f) {
      if (c[1] !== prevVal) changedAt = c[0];
      prevVal = c[1];
      cur = c;
    }
  }
  return { value: cur[1], changedAt };
};

// Frames at which a tally mark is drawn (one per thing he finishes).
export const TALLIES = [
  ...Array.from({ length: 12 }, (_, i) => T.montage + i * 36 + 18),
  ...[0, 1, 2, 4, 5, 6, 7].map((k) => T.beats + k * 90 + 15),
];

export const windowDarkAt = (idx: number) => {
  const k = DARK_ORDER.indexOf(idx);
  return k === -1 ? Infinity : T.beats + k * 90 + 30 + 12;
};

export const friendLit = (f: number) =>
  (f >= T.friendOn1 && f < T.montage + 300) || (f >= T.friendOn2 && f < T.friendOff2) || f >= T.friendOn3;

export const friendWave = (f: number) =>
  (f >= T.friendOn1 + 15 && f < 740) || (f >= T.friendOn2 + 10 && f < T.buzz2 + 10) || (f >= T.wave3[0] && f < T.wave3[1]);

export const lampOn = (f: number) => (f < T.lampOff1 || (f >= T.lampOn1 && f < T.press) ? 1 : 0);
export const headlampOn = (f: number): "on" | "off" | null => (f < T.headlampAt ? null : f < T.headlampOff ? "on" : "off");

export const phoneGlow = (f: number) =>
  (f >= T.buzz1 && f < T.buzz1 + 130) || (f >= T.buzz2 && f < T.buzz2 + 140) || f >= T.buzz3 ? 1 : 0;

export const shadowState = (f: number) => {
  const opacity = interpolate(f, [T.shadowIn, T.shadowIn + 30, T.shadowMelt[0], T.shadowMelt[1]], [0, 1, 1, 0], clamp);
  const scale = interpolate(f, [T.shadowIn, T.beats, T.beats + 7 * 90, T.night100, T.look], [1.15, 1.25, 2.0, 2.15, 2.25], clamp);
  const x = interpolate(f, [T.shadowIn, T.beats, T.beats + 4 * 90, T.night100], [760, 780, 1300, 1420], clamp);
  const melt = interpolate(f, [T.shadowMelt[0], T.shadowMelt[1]], [0, 1], clamp);
  return { opacity, scale, x, melt };
};

// On-screen narrator text: short echoes of the spoken narration (voiceover.json).
export const NARRATOR = [
  { text: "Sleep never came.", from: 150, to: 218 },
  { text: "He wasn't even tired.", from: 362, to: 440 },
  { text: "Every night, a little more.", from: 1140, to: 1245 },
  { text: "No one left to show.", from: 3385, to: 3470 },
];

export const SHADOW_LINES = [
  { text: "Who needs them?", from: T.shadowIn + 70, to: T.shadowIn + 200, x: 380, y: 300 },
  { text: "More hours. More wins.", from: T.beats + 90 + 30, to: T.beats + 90 + 90, x: 620, y: 300 },
  { text: "More hours. More wins.", from: T.beats + 180 + 30, to: T.beats + 180 + 90, x: 620, y: 300 },
  { text: "Don't stop now.", from: T.look + 20, to: T.look + 118, x: 860, y: 250 },
];

export const TITLE = { word: "REST", line: "Some things only happen when you stop.", accent: "Good night." };
