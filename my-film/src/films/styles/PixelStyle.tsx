import React, { useLayoutEffect, useRef } from "react";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pose } from "../../components/Body";
import { Letterbox } from "../../components/Scene";
import { SoundTrack } from "./SoundTrack";
import { CHAR_X, JUMPS, LAMP_X, SHADOW_LINE, SHADOW_X, StoryFrame, TITLE, TITLE_AT, story, titleState } from "./story";

// PIXEL ART: the whole film is drawn on a 320x180 grid and enlarged 6x with sharp
// pixels. Limited palette, dithered light, 8-bit sounds, a pixel font.

const { fontFamily } = loadFont();
const PW = 320;
const PH = 180;
const S = 6; // 1920 / 320
const FLOOR = Math.round(PH * 0.78);
const P = {
  bg: "#0B0B14",
  floor: "#4A4A5E",
  body: "#FF8A3D",
  face: "#1A0E08",
  shadow: "#000000",
  accent: "#9B6BFF",
  white: "#FFFFFF",
  shade: "#FFC877",
  wood: "#3A3046",
  wood2: "#2A2436",
  glow: ["#1A1520", "#2E2224", "#4A3428", "#6E4E30"],
};
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

type Ctx = CanvasRenderingContext2D;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
};
const disc = (c: Ctx, cx: number, cy: number, r: number, col: string) => {
  const R = Math.round(r);
  for (let y = -R; y <= R; y++) {
    const w = Math.floor(Math.sqrt(Math.max(0, R * R - y * y) + 0.5));
    px(c, cx - w, cy + y, w * 2 + 1, 1, col);
  }
};
const oval = (c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) => {
  const RY = Math.round(ry);
  for (let y = -RY; y <= RY; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    px(c, cx - w, cy + y, w * 2 + 1, 1, col);
  }
};
// Thick pixel curve (quadratic), sampled point by point.
const curve = (c: Ctx, x1: number, y1: number, mx: number, my: number, x2: number, y2: number, t: number, col: string) => {
  const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) * 2 + 2;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
    px(c, x - t / 2, y - t / 2, t, t, col);
  }
};
const trapezoid = (c: Ctx, cx: number, top: number, wTop: number, wBot: number, h: number, col: string) => {
  for (let y = 0; y < h; y++) {
    const w = wTop + ((wBot - wTop) * y) / h;
    px(c, cx - w / 2, top + y, w, 1, col);
  }
};

// Dithered light pool: 4 levels of colour mixed with an ordered Bayer pattern.
const lightPool = (c: Ctx, lx: number, ly: number, r: number, on: number) => {
  if (on <= 0) return;
  for (let y = Math.max(0, Math.floor(ly - r)); y < Math.min(PH, ly + r); y++) {
    for (let x = Math.max(0, Math.floor(lx - r)); x < Math.min(PW, lx + r); x++) {
      const d = Math.hypot(x - lx, y - ly) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 4.2 * on + BAYER[y % 4][x % 4] / 16 - 0.5;
      const lvl = Math.min(4, Math.floor(v));
      if (lvl >= 1) px(c, x, y, 1, 1, P.glow[lvl - 1]);
    }
  }
};

// The shared body design, rebuilt in pixels. Same proportions as Body.tsx.
const pixelBody = (
  c: Ctx,
  x: number,
  y: number,
  pose: Pose,
  scale: number,
  fill: string,
  kind: "character" | "shadow",
  outline?: string,
) => {
  const { squashX = 1, squashY = 1, knee = 0, armRaise = 0, browAngle = 0, browLift = 0, mouth = 0, mouthOpen = 0, blink = 0, lookX = 10 } = pose;
  const k = scale / S;
  const T = (lx: number, ly: number): [number, number] => [x + lx * squashX * k, y + ly * squashY * k];
  const hipY = -110 + knee * 40;
  const shift = knee * 40;
  const sh = -180 + shift;
  const hand = -95 + shift - armRaise * 190;
  const limbs: number[][] = [
    [-14, hipY, -24, 0, 18 + knee * 40],
    [14, hipY, 26, 0, 18 + knee * 40],
    [-30, sh, -58 - armRaise * 10, hand, -18 + armRaise * 30],
    [30, sh, 62 + armRaise * 10, hand, 18 - armRaise * 30],
  ];
  const headY = -252 + shift;
  const draw = (col: string, grow: number) => {
    for (const [x1, y1, x2, y2, bend] of limbs) {
      const a = T(x1, y1);
      const b = T(x2, y2);
      const m = T((x1 + x2) / 2 + bend, (y1 + y2) / 2);
      curve(c, a[0], a[1], m[0], m[1], b[0], b[1], 3 + grow * 2, col);
    }
    const body = T(0, -150 + shift);
    oval(c, body[0], body[1], 38 * k * squashX + grow, 52 * k * squashY + grow, col);
    const head = T(0, headY);
    disc(c, head[0], head[1], 74 * k * Math.sqrt(squashX * squashY) + grow, col);
  };
  if (outline) draw(outline, 1);
  draw(fill, 0);

  const eyeY = headY - 4;
  if (kind === "character") {
    const eyeH = blink > 0.6 ? 1 : 2;
    for (const ex of [lookX - 22, lookX + 24]) {
      const e = T(ex, eyeY);
      px(c, e[0] - 1, e[1] - eyeH / 2, 2, eyeH, P.face);
    }
    // Eyebrows: 4-pixel lines whose inner ends move with browAngle.
    const b = browAngle * 7;
    const browL = [T(lookX - 38, eyeY - 24 - browLift - b * 0.3), T(lookX - 10, eyeY - 24 - browLift + b)];
    const browR = [T(lookX + 12, eyeY - 24 - browLift + b), T(lookX + 40, eyeY - 24 - browLift - b * 0.3)];
    for (const [p1, p2] of [browL, browR]) curve(c, p1[0], p1[1], (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, p2[0], p2[1], 1, P.face);
    const m1 = T(lookX - 14, headY + 38);
    const m2 = T(lookX + 18, headY + 38);
    if (mouthOpen > 0.05) {
      const mc = T(lookX + 2, headY + 40);
      px(c, mc[0] - 1, mc[1] - 1, 3, 3, P.face);
    } else {
      curve(c, m1[0], m1[1], (m1[0] + m2[0]) / 2, m1[1] + mouth * 10 * k * 2, m2[0], m2[1], 1, P.face);
    }
  } else {
    for (const ex of [lookX - 22, lookX + 26]) {
      const e = T(ex, eyeY);
      px(c, e[0] - 3, e[1], 6, 1, P.accent);
    }
  }
};

const drawLamp = (c: Ctx, on: number) => {
  const x = LAMP_X / S;
  const top = FLOOR - 25;
  lightPool(c, x, top - 17, 95, on);
  px(c, x - 18, top, 37, 3, P.wood);
  px(c, x - 16, top + 3, 2, FLOOR - top - 3, P.wood2);
  px(c, x + 14, top + 3, 2, FLOOR - top - 3, P.wood2);
  px(c, x - 6, top - 2, 12, 2, P.wood);
  px(c, x - 1, top - 17, 2, 15, P.wood);
  trapezoid(c, x, top - 27, 12, 21, 11, on > 0.5 ? P.shade : P.wood);
};

const drawScene = (c: Ctx, s: StoryFrame) => {
  c.fillStyle = P.bg;
  c.fillRect(0, 0, PW, PH);
  if (s.scene === "closeup") {
    lightPool(c, 160, -10, 200, s.lampOn);
    px(c, 150, 20, 20, 87, "#3A3046");
    px(c, 93, 107, 134, 43, "#2A2436");
    px(c, 137, 98 + (s.buttonPressed ? 2 : 0), 20, 9 - (s.buttonPressed ? 2 : 0), s.lampOn > 0.5 ? P.shade : "#5A4A5E");
    return;
  }
  if (s.scene === "title") {
    c.fillStyle = "#000";
    c.fillRect(0, 0, PW, PH);
    const ts = titleState(s.f - TITLE_AT);
    // Stepped (pixel) wavy underline, revealed left to right.
    const w = 110;
    for (let i = 0; i < w * ts.underline; i += 2) {
      const y = 98 + Math.round(Math.sin(i * 0.25 + s.f * 0.3) * 2);
      px(c, 105 + i, y, 2, 2, P.accent);
    }
    return;
  }
  drawLamp(c, s.lampOn);
  px(c, 0, FLOOR, PW, 1, P.floor);
  if (s.shadowIn > 0 && (s.shadowIn > 0.5 || s.f % 2 === 0)) {
    pixelBody(c, SHADOW_X / S, FLOOR, { squashY: 1.08 + s.shadowBreathe }, s.shadowScale, P.shadow, "shadow", P.accent);
  }
  if (s.speed > 0) {
    const cx = CHAR_X / S;
    const cy = (1080 * 0.78 - 330) / S;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + i * 0.37;
      const t = (s.f * 0.12 + i * 0.29) % 1;
      const r1 = 45 + t * 85;
      curve(c, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * (r1 + 9), cy + Math.sin(a) * (r1 + 9), cx + Math.cos(a) * (r1 + 18), cy + Math.sin(a) * (r1 + 18), 1, P.white);
    }
  }
  pixelBody(c, CHAR_X / S, FLOOR + s.charY / S, s.pose, 1, P.body, "character");
  if (s.flash > 0) {
    c.globalAlpha = s.flash;
    px(c, 0, 0, PW, PH, P.white);
    c.globalAlpha = 1;
  }
};

const text = (size: number, color: string): React.CSSProperties => ({
  fontFamily,
  fontSize: size,
  color,
  position: "absolute",
  whiteSpace: "nowrap",
  // Hard, pixel-step shadow.
  textShadow: `${size / 8}px ${size / 8}px 0 #000`,
});

export const PixelFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const s = story(frame);
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (c) drawScene(c, s);
  }, [s]);

  const ts = titleState(frame - TITLE_AT);
  const step = (v: number) => Math.round(v * 4) / 4; // pops grow in steps, like sprites

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${s.scene === "wide" ? step(s.push * 10) / 10 : 1})`, transformOrigin: `${CHAR_X}px 660px` }}>
        <canvas ref={ref} width={PW} height={PH} style={{ width: 1920, height: 1080, imageRendering: "pixelated" }} />
        {s.scene === "wide" ? (
          <>
            {s.reps.map((r) => (
              <div
                key={r.text}
                style={{
                  ...text(r.big ? 84 : 54, r.big ? P.shade : P.white),
                  left: CHAR_X + 150,
                  top: 1080 * 0.78 - 400 - Math.floor(r.t * 8) * 6,
                  transform: `scale(${step(Math.min(1, r.t * 6) * 1.2)})`,
                  opacity: r.t > 0.7 ? 0 : 1,
                }}
              >
                {r.text}
              </div>
            ))}
            <div style={{ ...text(30, P.accent), left: SHADOW_LINE.x, top: SHADOW_LINE.y + 20, opacity: s.shadowLine > 0.5 ? 1 : 0 }}>
              {SHADOW_LINE.text.slice(0, Math.floor(Math.min(1, (frame - SHADOW_LINE.from) / 12) * SHADOW_LINE.text.length))}
            </div>
          </>
        ) : null}
      </AbsoluteFill>
      {s.scene === "wide" ? (
        <>
          <div style={{ ...text(24, P.white), left: 42, top: 84, opacity: s.day > 0 ? 1 : 0 }}>
            DAY 1{" "}
            <span style={{ color: P.shade }}>
              {"♥".repeat(Math.max(0, JUMPS.filter((j) => frame >= j.at + j.air).length))}
            </span>
          </div>
          <div style={{ ...text(24, P.white), top: 96, width: "100%", textAlign: "center", opacity: s.narrator > 0.5 ? 1 : 0 }}>
            Day one. Just three jumps.
          </div>
        </>
      ) : null}
      {s.scene === "title" ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: Math.round(ts.out * 4) / 4 }}>
          <div style={{ fontFamily, fontSize: 150, color: P.white, marginTop: -130, textShadow: "12px 12px 0 #333" }}>
            {TITLE.word.slice(0, ts.typed)}
            <span style={{ opacity: ts.cursor ? 1 : 0 }}>_</span>
          </div>
          <div style={{ fontFamily, fontSize: 30, color: P.white, position: "absolute", top: 720, opacity: ts.line > 0.5 ? 1 : 0 }}>
            {TITLE.line}
          </div>
          <div style={{ fontFamily, fontSize: 26, color: P.accent, position: "absolute", top: 780, opacity: ts.accent > 0.5 ? 1 : 0 }}>
            {TITLE.accent}
          </div>
        </AbsoluteFill>
      ) : null}
      <Letterbox />
      <SoundTrack kit="8bit" />
    </AbsoluteFill>
  );
};
