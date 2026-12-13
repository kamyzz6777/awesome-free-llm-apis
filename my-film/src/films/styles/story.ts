import { interpolate } from "remotion";
import { Pose } from "../../components/Body";

// The 10-second test story, as pure data. Every style reads the same timeline,
// so all versions are frame-for-frame the same film with a different look.

export const DURATION = 300;
export const CUT_WIDE = 36;
export const TITLE_AT = 195;
export const TITLE_LEN = DURATION - TITLE_AT;
export const SHADOW_AT = 128;
export const IMPACT = 182;
export const BUTTON_AT = 18;

export const LAMP_X = 420;
export const CHAR_X = 1120;
export const SHADOW_X = 870;

export const NARRATOR = { text: "Day one. Just three jumps.", from: CUT_WIDE + 8, to: 108 };
export const SHADOW_LINE = { text: "That's all?", from: 140, to: 186, x: 520, y: 330 };
export const DAY_AT = CUT_WIDE + 4;
export const TITLE = { word: "JUMP", line: "Every story starts with one jump.", accent: "Again tomorrow." };

export type Jump = { at: number; air: number; height: number };
export const JUMPS: Jump[] = [
  { at: 62, air: 14, height: 120 },
  { at: 88, air: 14, height: 120 },
  { at: 114, air: 14, height: 120 },
  { at: 164, air: 18, height: 260 },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const jumpState = (f: number): { y: number; pose: Pose } => {
  for (const j of JUMPS) {
    const land = j.at + j.air;
    if (f >= j.at - 6 && f < j.at) {
      const k = interpolate(f, [j.at - 6, j.at], [0, 1], clamp);
      return { y: 0, pose: { knee: 0.7 * k, squashY: 1 - 0.15 * k, squashX: 1 + 0.12 * k, armRaise: -0.1 } };
    }
    if (f >= j.at && f < land) {
      const p = (f - j.at) / j.air;
      const stretch = interpolate(p, [0, 0.4, 1], [1.18, 1, 1.06]);
      return { y: -j.height * 4 * p * (1 - p), pose: { knee: 0.1, squashY: stretch, squashX: 2 - stretch, armRaise: 0.9 } };
    }
    if (f >= land && f < land + 8) {
      const k = interpolate(f, [land, land + 8], [1, 0], clamp);
      return { y: 0, pose: { knee: 0.5 * k, squashY: 1 - 0.2 * k, squashX: 1 + 0.18 * k } };
    }
  }
  return { y: 0, pose: {} };
};

export const fadeWindow = (f: number, from: number, to: number) =>
  interpolate(f, [from, from + 8, to - 8, to], [0, 1, 1, 0], clamp);

export type StoryFrame = {
  f: number;
  scene: "closeup" | "wide" | "title";
  lampOn: number; // 0..1
  buttonPressed: boolean;
  charY: number; // offset from the floor, negative = up
  pose: Pose; // full pose, including blink and breathing
  shadowIn: number; // 0..1
  shadowScale: number;
  shadowBreathe: number;
  push: number; // camera scale
  flash: number; // 0..1
  speed: number; // 0..1, speed lines strength
  narrator: number; // opacity
  shadowLine: number; // opacity
  day: number; // 0..1+ spring-ish pop progress
  reps: { text: string; t: number; big: boolean }[]; // t = 0..1 through the pop
};

const springish = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t * 7) * Math.cos(t * 14));

export const story = (f: number): StoryFrame => {
  const { y, pose: jp } = jumpState(f);
  const worried = interpolate(f, [SHADOW_AT + 4, SHADOW_AT + 12, 150, 158], [0, 1, 1, 0], clamp);
  const determined = interpolate(f, [152, 160], [0, 1], clamp);
  const cycle = f % 110;
  const blink = cycle < 3 ? [0.5, 1, 0.5][cycle] : 0;
  const breathe = Math.sin(f / 14) * 0.012;
  const pose: Pose = {
    ...jp,
    squashY: (jp.squashY ?? 1) * (1 + breathe),
    squashX: (jp.squashX ?? 1) * (1 - breathe * 0.6),
    blink,
    browAngle: 0.3 - worried * 1.5 + determined * 1.1,
    browLift: worried * 6,
    mouth: 0.4 - worried * 1.0 - determined * 0.4,
    mouthOpen: f >= IMPACT && f < IMPACT + 10 ? 0.6 : 0,
    lookX: 10 - worried * 26,
  };
  const reps = JUMPS.map((j, i) => {
    const at = j.at + j.air;
    return { text: i === 3 ? "4!" : String(i + 1), t: (f - at) / 30, big: i === 3 };
  }).filter((r) => r.t >= 0 && r.t <= 1);

  return {
    f,
    scene: f < CUT_WIDE ? "closeup" : f < TITLE_AT ? "wide" : "title",
    lampOn: interpolate(f, [BUTTON_AT, BUTTON_AT + 8], [0, 1], clamp),
    buttonPressed: f >= BUTTON_AT && f < BUTTON_AT + 6,
    charY: y,
    pose,
    shadowIn: interpolate(f, [SHADOW_AT, SHADOW_AT + 12], [0, 1], clamp),
    shadowScale:
      interpolate(f, [SHADOW_AT, 158], [1.25, 1.45], clamp) - interpolate(f, [IMPACT, IMPACT + 12], [0, 0.25], clamp),
    shadowBreathe: Math.sin((f + 33) / 14) * 0.018,
    push: interpolate(f, [SHADOW_AT, TITLE_AT], [1, 1.1], clamp),
    flash: f < IMPACT ? 0 : interpolate(f, [IMPACT, IMPACT + 1, IMPACT + 5], [0.9, 0.7, 0], clamp),
    speed: f >= 164 && f <= IMPACT ? interpolate(f, [164, 167, IMPACT - 3, IMPACT], [0, 1, 1, 0], clamp) : 0,
    narrator: fadeWindow(f, NARRATOR.from, NARRATOR.to),
    shadowLine: fadeWindow(f, SHADOW_LINE.from, SHADOW_LINE.to),
    day: springish((f - DAY_AT) / 30),
    reps,
  };
};

// Title card timing, shared by all styles (frame numbers relative to TITLE_AT).
export const titleState = (t: number) => {
  const u = TITLE_LEN / 360;
  const typeStart = 20 * u;
  const perLetter = Math.max(3, 9 * u);
  const typed = Math.max(0, Math.min(TITLE.word.length, Math.floor((t - typeStart) / perLetter) + 1));
  const typeEnd = typeStart + perLetter * TITLE.word.length;
  const lineAt = typeEnd + 60 * u;
  const accentAt = lineAt + 50 * u;
  const fade = (at: number) => interpolate(t, [at, at + 12], [0, 1], clamp);
  return {
    typed,
    cursor: t < typeEnd + 20 && Math.floor(t / 8) % 2 === 0,
    underline: interpolate(t, [typeEnd + 4, typeEnd + 4 + 40 * u], [0, 1], clamp),
    line: fade(lineAt),
    accent: fade(accentAt),
    out: interpolate(t, [TITLE_LEN - 40 * u - 8, TITLE_LEN - 4], [1, 0], clamp),
    ticks: Array.from({ length: TITLE.word.length }, (_, i) => Math.round(typeStart + perLetter * i)),
    underlineAt: Math.round(typeEnd + 4),
  };
};
