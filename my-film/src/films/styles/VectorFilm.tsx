import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Letterbox } from "../../components/Scene";
import { FLOOR_Y, H, W } from "../../components/theme";
import { Kit, SoundTrack } from "./SoundTrack";
import { CHAR_X, SHADOW_LINE, StoryFrame, TITLE_AT, story } from "./story";

// Deterministic pseudo-random number in [-1, 1] for frame f and key k.
export const hash = (f: number, k: number) => {
  const x = Math.sin(f * 127.1 + k * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

export type VStyle = {
  kit: Kit;
  twos?: boolean; // hold each drawing for 2 frames (stop motion, old cartoons)
  jitter?: number; // px of whole-frame shake per held frame
  bg: string;
  defs?: (s: StoryFrame) => React.ReactNode;
  background?: (s: StoryFrame) => React.ReactNode;
  lamp: (s: StoryFrame) => React.ReactNode;
  floor: (s: StoryFrame) => React.ReactNode;
  closeUp: (s: StoryFrame) => React.ReactNode;
  character: (s: StoryFrame) => React.ReactNode;
  shadow: (s: StoryFrame) => React.ReactNode;
  speedLine: (x1: number, y1: number, x2: number, y2: number, i: number) => React.ReactNode;
  flashColor: string;
  narrator: React.CSSProperties;
  shadowLine: React.CSSProperties;
  rep: (text: string, big: boolean) => React.ReactNode;
  day: (s: StoryFrame) => React.ReactNode;
  title: (t: number) => React.ReactNode;
  filter?: (s: StoryFrame) => string;
  overlay?: (s: StoryFrame) => React.ReactNode;
};

const SpeedLines: React.FC<{ s: StoryFrame; style: VStyle }> = ({ s, style }) => {
  if (s.speed <= 0) return null;
  const cx = CHAR_X;
  const cy = FLOOR_Y - 330;
  return (
    <g opacity={s.speed}>
      {Array.from({ length: 22 }, (_, i) => {
        const ang = (i / 22) * Math.PI * 2 + i * 0.37;
        const t = (s.f * 0.12 + i * 0.29) % 1;
        const r1 = 260 + t * 520;
        const r2 = r1 + 90 + (i % 3) * 40;
        return (
          <React.Fragment key={i}>
            {style.speedLine(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1, cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2, i)}
          </React.Fragment>
        );
      })}
    </g>
  );
};

export const VectorFilm: React.FC<{ style: VStyle }> = ({ style }) => {
  const frame = useCurrentFrame();
  const f = style.twos ? Math.floor(frame / 2) * 2 : frame;
  const s = story(f);
  const jx = (style.jitter ?? 0) * hash(f, 1);
  const jy = (style.jitter ?? 0) * hash(f, 2);

  let content: React.ReactNode;
  if (s.scene === "closeup") {
    content = (
      <svg width={W} height={H}>
        {style.defs?.(s)}
        {style.closeUp(s)}
      </svg>
    );
  } else if (s.scene === "wide") {
    content = (
      <>
        <AbsoluteFill style={{ transform: `scale(${s.push})`, transformOrigin: `${CHAR_X}px ${FLOOR_Y - 200}px` }}>
          <svg width={W} height={H}>
            {style.defs?.(s)}
            {style.background?.(s)}
            {style.lamp(s)}
            {style.floor(s)}
            {s.shadowIn > 0 ? style.shadow(s) : null}
            <SpeedLines s={s} style={style} />
            {style.character(s)}
          </svg>
          {s.reps.map((r) => {
            const sp = 1 - Math.exp(-r.t * 9) * Math.cos(r.t * 22);
            const sx = 0.4 + sp * 0.6 + (1 - sp) * 0.5;
            const sy = 0.4 + sp * 0.6 - (1 - sp) * 0.2;
            return (
              <div
                key={r.text}
                style={{
                  position: "absolute",
                  left: CHAR_X + 190,
                  top: FLOOR_Y - 380 - r.t * 45,
                  opacity: r.t > 0.66 ? (1 - r.t) / 0.34 : 1,
                  transform: `translate(-50%, -50%) scale(${sx}, ${sy})`,
                }}
              >
                {style.rep(r.text, r.big)}
              </div>
            );
          })}
          <div
            style={{
              position: "absolute",
              left: SHADOW_LINE.x,
              top: SHADOW_LINE.y,
              whiteSpace: "nowrap",
              opacity: s.shadowLine,
              transform: `translateY(${(1 - s.shadowLine) * 8}px)`,
              ...style.shadowLine,
            }}
          >
            {SHADOW_LINE.text}
          </div>
        </AbsoluteFill>
        {s.flash > 0 ? <AbsoluteFill style={{ background: style.flashColor, opacity: s.flash }} /> : null}
        {style.day(s)}
        <div style={{ position: "absolute", top: 94, width: "100%", textAlign: "center", opacity: s.narrator, ...style.narrator }}>
          Day one. Just three jumps.
        </div>
      </>
    );
  } else {
    content = style.title(f - TITLE_AT);
  }

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ background: style.bg, filter: style.filter?.(s), transform: `translate(${jx}px, ${jy}px)` }}>
        {content}
        {style.overlay?.(s)}
      </AbsoluteFill>
      <Letterbox />
      <SoundTrack kit={style.kit} />
    </AbsoluteFill>
  );
};

// Wobbly circle as a path (torn paper, chalk, hand-drawn rings).
export const roughCircle = (cx: number, cy: number, r: number, seed: number, amount = 0.06, n = 28) => {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + amount * hash(seed, i));
    return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  });
  return `M ${pts.join(" L ")} Z`;
};

// Polygon from points with a per-point jitter.
export const roughPoly = (pts: [number, number][], seed: number, amount = 2) =>
  `M ${pts.map(([x, y], i) => `${(x + amount * hash(seed, i)).toFixed(1)} ${(y + amount * hash(seed, i + 50)).toFixed(1)}`).join(" L ")} Z`;

// The lamp's shapes, shared by every style: table top, legs, base, stem, shade.
export const lampShapes = (x: number) => {
  const top = FLOOR_Y - 150;
  return {
    top,
    tableTop: [[x - 110, top], [x + 110, top], [x + 110, top + 16], [x - 110, top + 16]] as [number, number][],
    legL: [[x - 96, top + 16], [x - 84, top + 16], [x - 84, FLOOR_Y], [x - 96, FLOOR_Y]] as [number, number][],
    legR: [[x + 84, top + 16], [x + 96, top + 16], [x + 96, FLOOR_Y], [x + 84, FLOOR_Y]] as [number, number][],
    base: [[x - 34, top - 12], [x + 34, top - 12], [x + 34, top], [x - 34, top]] as [number, number][],
    stem: [[x - 4, top - 100], [x + 4, top - 100], [x + 4, top - 12], [x - 4, top - 12]] as [number, number][],
    shade: [[x - 34, top - 160], [x + 34, top - 160], [x + 62, top - 96], [x - 62, top - 96]] as [number, number][],
    bulb: { x, y: top - 100 },
  };
};

// Close-up shapes (the lamp's base with its button), shared by every style.
export const closeUpShapes = (pressed: boolean) => ({
  base: [[560, 640], [1360, 640], [1360, 900], [560, 900]] as [number, number][],
  stem: [[900, 120], [1020, 120], [1020, 640], [900, 640]] as [number, number][],
  button: [[820, 590 + (pressed ? 12 : 0)], [940, 590 + (pressed ? 12 : 0)], [940, 640], [820, 640]] as [number, number][],
});
