import React from "react";
import { Audio } from "@remotion/media";
import { loadFont as loadSketch } from "@remotion/google-fonts/CabinSketch";
import { loadFont as loadHand } from "@remotion/google-fonts/GochiHand";
import { AbsoluteFill, Sequence, interpolate, staticFile } from "remotion";
import { Body, Pose } from "../Body";

// The channel's chalk kit. Every film draws with these pieces (see CLAUDE.md).

export const { fontFamily: sketch } = loadSketch("normal", { weights: ["400", "700"] });
export const { fontFamily: hand } = loadHand();

export const K = {
  board: "#1D2A24",
  chalk: "#F2F0E6",
  orange: "#F6A46A",
  accent: "#B79CFF",
  warm: "#FFE08A",
  cold: "#BFD9FF",
  shadowFill: "#0B100D",
};

export const FLOOR = Math.round(1080 * 0.78);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Deterministic pseudo-random number in [-1, 1].
export const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

// Seed for hand-redrawn "boiling": changes every 3 frames.
export const boil = (f: number) => Math.floor(f / 3);

// Filters: `chalk` roughens edges and eats holes in strokes; `dust` is the board's old chalk.
// Render once per frame, anywhere in the page. Everything references them by id.
export const ChalkDefs: React.FC<{ f: number }> = ({ f }) => {
  const seed = boil(f) % 7;
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <defs>
        <filter id="chalk" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed={seed + 10} result="n2" />
          <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.4 0 0 0 1.75" result="mask" />
          <feComposite in="d" in2="mask" operator="in" />
        </filter>
        <filter id="dust" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves="3" seed="3" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.6 0 0 0 -0.2" />
        </filter>
      </defs>
    </svg>
  );
};

export const Board: React.FC<{ w?: number; h?: number }> = ({ w = 1920, h = 1080 }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <rect width={w} height={h} fill={K.board} />
    <rect width={w} height={h} filter="url(#dust)" opacity={0.22} />
  </svg>
);

export const Letterbox: React.FC = () => (
  <>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 60, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 60, background: "#000" }} />
  </>
);

// Hand-drawn polygon/rect/line paths that wobble with the seed.
export const poly = (pts: [number, number][], seed: number, amt = 2, closed = true) =>
  `M ${pts.map(([x, y], i) => `${(x + amt * hash(seed, i)).toFixed(1)} ${(y + amt * hash(seed, i + 50)).toFixed(1)}`).join(" L ")}${closed ? " Z" : ""}`;
export const rect = (x: number, y: number, w: number, h: number, seed: number, amt = 2) =>
  poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], seed, amt);
export const line = (x1: number, y1: number, x2: number, y2: number, seed: number, amt = 2, steps = 6) =>
  poly(Array.from({ length: steps + 1 }, (_, i) => [x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps] as [number, number]), seed, amt, false);

export const stroke = (w = 5, c = K.chalk) => ({ fill: "none", stroke: c, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

// A light source: boiling chalk rays plus a soft smudge of coloured chalk dust.
export const Light: React.FC<{ id: string; x: number; y: number; on: number; f: number; color?: string; r?: number; rays?: number; rayLen?: number; inner?: number }> = ({
  id,
  x,
  y,
  on,
  f,
  color = K.warm,
  r = 520,
  rays = 12,
  rayLen = 70,
  inner = 120,
}) => {
  if (on <= 0) return null;
  return (
    <g opacity={on} filter="url(#chalk)">
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.2;
        const r1 = inner + hash(boil(f) * 0.5, i) * 10;
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * r1}
            y1={y + Math.sin(a) * r1}
            x2={x + Math.cos(a) * (r1 + rayLen)}
            y2={y + Math.sin(a) * (r1 + rayLen)}
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

// What the hero holds in his hands (drawn in his local coordinates).
export type Holding = "phone" | "book" | "dumbbell" | "guitar" | null;

const handPos = (pose: Pose) => {
  const knee = pose.knee ?? 0;
  const raise = pose.armRaise ?? 0;
  return { x: 62 + raise * 10, y: -95 + knee * 40 - raise * 190 };
};

const HeldThing: React.FC<{ what: Holding; pose: Pose; f: number; phoneLit?: number }> = ({ what, pose, f, phoneLit = 0 }) => {
  const h = handPos(pose);
  const k = boil(f);
  if (what === "phone")
    return (
      <g>
        <path d={rect(h.x - 4, h.y - 58, 36, 62, k + 1, 1)} {...stroke(4)} fill={phoneLit > 0 ? K.cold : "none"} fillOpacity={0.7 * phoneLit} />
      </g>
    );
  if (what === "book") {
    const flip = (f % 40) / 40;
    return (
      <g>
        <path d={poly([[h.x - 70, h.y - 30], [h.x - 15, h.y - 40], [h.x - 15, h.y + 20], [h.x - 70, h.y + 30]], k + 2, 1.5)} {...stroke(4)} fill={K.board} />
        <path d={poly([[h.x - 15, h.y - 40], [h.x + 40, h.y - 30], [h.x + 40, h.y + 30], [h.x - 15, h.y + 20]], k + 3, 1.5)} {...stroke(4)} fill={K.board} />
        <line x1={h.x - 15} y1={h.y - 40} x2={h.x - 15 + Math.cos(flip * Math.PI) * 50} y2={h.y - 32} {...stroke(3)} />
      </g>
    );
  }
  if (what === "dumbbell")
    return (
      <g>
        <path d={line(-h.x - 40, h.y, h.x + 40, h.y, k + 4, 1.5)} {...stroke(7)} />
        {[-h.x - 40, h.x + 40].map((x, i) => (
          <path key={i} d={rect(x - 12, h.y - 30, 24, 60, k + 5 + i, 1.5)} {...stroke(5)} fill={K.chalk} fillOpacity={0.5} />
        ))}
      </g>
    );
  if (what === "guitar")
    return (
      <g transform="rotate(-28 40 -130)">
        <ellipse cx={30} cy={-125} rx={58} ry={42} {...stroke(5)} fill={K.warm} fillOpacity={0.35} />
        <circle cx={30} cy={-125} r={12} {...stroke(3)} />
        <path d={line(80, -128, 210, -128, k + 6, 1)} {...stroke(8)} />
      </g>
    );
  return null;
};

// The hero: orange chalk with a white chalk outline. Optional headlamp and held object.
export const Hero: React.FC<{
  x: number;
  y: number;
  pose: Pose;
  f: number;
  scale?: number;
  rotate?: number;
  dim?: number;
  headlamp?: "off" | "on" | null;
  holding?: Holding;
  phoneLit?: number;
}> = ({ x, y, pose, f, scale = 1, rotate = 0, dim = 1, headlamp = null, holding = null, phoneLit }) => {
  const headY = -252 + (pose.knee ?? 0) * 40;
  const lamp =
    headlamp !== null ? (
      <g>
        <path d={`M -70 ${headY - 22} Q 0 ${headY - 52} 72 ${headY - 26}`} {...stroke(6)} />
        <path d={rect(56, headY - 46, 26, 22, boil(f) + 8, 1)} {...stroke(4)} fill={headlamp === "on" ? K.warm : K.board} />
      </g>
    ) : null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={dim} filter="url(#chalk)">
      {headlamp === "on" ? (
        <Light id={`hl${Math.round(x)}`} x={95} y={headY - 35} on={1} f={f} r={260} rays={7} rayLen={34} inner={34} />
      ) : null}
      <Body pose={pose} fill={K.orange} stroke={K.chalk} strokeWidth={4} face="character" faceColor={K.board} item={lamp} />
      <HeldThing what={holding} pose={pose} f={f} phoneLit={phoneLit} />
    </g>
  );
};

// The shadow: taller, almost black, violet chalk outline, violet slit eyes.
// `melt` 0..1 squashes him into the floor as he disappears.
export const ChalkShadow: React.FC<{ x: number; y: number; scale: number; opacity: number; f: number; melt?: number }> = ({
  x,
  y,
  scale,
  opacity,
  f,
  melt = 0,
}) => {
  if (opacity <= 0) return null;
  const breathe = Math.sin((f + 33) / 14) * 0.018;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale} ${scale * (1 - melt * 0.9)})`} opacity={opacity} filter="url(#chalk)">
      <Body pose={{ squashY: 1.08 + breathe }} fill={K.shadowFill} stroke={K.accent} strokeWidth={4} face="shadow" faceColor={K.accent} />
    </g>
  );
};

// Text: narrator (white chalk, top centre) and the shadow's lines (violet chalk).
export const Narrator: React.FC<{ text: string; opacity: number }> = ({ text, opacity }) =>
  opacity > 0 ? (
    <div style={{ position: "absolute", top: 94, width: "100%", textAlign: "center", fontFamily: hand, fontSize: 42, color: K.chalk, opacity, filter: "url(#chalk)" }}>
      {text}
    </div>
  ) : null;

export const ShadowSays: React.FC<{ text: string; opacity: number; x: number; y: number }> = ({ text, opacity, x, y }) =>
  opacity > 0 ? (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        whiteSpace: "nowrap",
        fontFamily: hand,
        fontSize: 56,
        color: K.accent,
        opacity,
        transform: `translateY(${(1 - opacity) * 8}px)`,
        filter: "url(#chalk)",
      }}
    >
      {text}
    </div>
  ) : null;

export const fade = (f: number, from: number, to: number, len = 8) =>
  interpolate(f, [from, from + len, to - len, to], [0, 1, 1, 0], clamp);

const springPop = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t * 7) * Math.cos(t * 14));

// Counter in a chalk box (top left) with tally marks under it.
export const Counter: React.FC<{ label: string; value: number; changedAt: number; tallies: number[]; f: number }> = ({
  label,
  value,
  changedAt,
  tallies,
  f,
}) => {
  const pop = springPop((f - changedAt) / 30);
  const shown = tallies.filter((t) => t <= f);
  return (
    <div style={{ position: "absolute", left: 44, top: 78, filter: "url(#chalk)" }}>
      <div
        style={{
          fontFamily: sketch,
          fontWeight: 700,
          fontSize: 36,
          color: K.chalk,
          border: `4px solid ${K.chalk}`,
          padding: "0 14px",
          display: "inline-block",
          transform: `scale(${0.75 + Math.min(1.15, pop) * 0.25})`,
          transformOrigin: "left center",
        }}
      >
        {label} {value}
      </div>
      <svg width={420} height={130} style={{ display: "block", marginTop: 10 }}>
        {shown.map((t, i) => {
          const g = Math.floor(i / 5);
          const gx = (g % 4) * 96 + 8;
          const gy = Math.floor(g / 4) * 62 + 6;
          const reveal = interpolate(f, [t, t + 6], [0, 1], clamp);
          const inGroup = i % 5;
          if (inGroup === 4) {
            // the diagonal strike through each group of five
            return <line key={i} x1={gx - 6} y1={gy + 40} x2={gx - 6 + 80 * reveal} y2={gy + 40 - 32 * reveal} {...stroke(5)} />;
          }
          const x = gx + inGroup * 18;
          return <line key={i} x1={x + 2} y1={gy} x2={x + 2 - 2 * reveal} y2={gy + 48 * reveal} {...stroke(5)} />;
        })}
      </svg>
    </div>
  );
};

// A "+1" (or any short count) that pops up with squash and stretch, floats and fades.
export const PopUp: React.FC<{ text: string; at: number; f: number; x: number; y: number }> = ({ text, at, f, x, y }) => {
  const t = (f - at) / 30;
  if (t < 0 || t > 1) return null;
  const sp = 1 - Math.exp(-t * 9) * Math.cos(t * 22);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - t * 50,
        fontFamily: sketch,
        fontWeight: 700,
        fontSize: 80,
        color: K.warm,
        opacity: t > 0.66 ? (1 - t) / 0.34 : 1,
        transform: `translate(-50%, -50%) scale(${0.4 + sp * 0.6 + (1 - sp) * 0.5}, ${0.4 + sp * 0.6 - (1 - sp) * 0.2})`,
        filter: "url(#chalk)",
      }}
    >
      {text}
    </div>
  );
};

// The title card (last 12 s): word chalked on, violet wavy underline, two lines, fade out.
export const titleCues = (word: string, duration = 360) => {
  const u = duration / 360;
  const typeStart = 20 * u;
  const perLetter = Math.max(3, 9 * u);
  const typeEnd = typeStart + perLetter * word.length;
  return {
    typeStart,
    perLetter,
    typeEnd,
    ticks: Array.from({ length: word.length }, (_, i) => Math.round(typeStart + perLetter * i)),
    underlineAt: Math.round(typeEnd + 4),
    lineAt: typeEnd + 60 * u,
    accentAt: typeEnd + 110 * u,
  };
};

export const ChalkTitle: React.FC<{ word: string; line: string; accent: string; t: number; duration?: number }> = ({
  word,
  line: text,
  accent,
  t,
  duration = 360,
}) => {
  const c = titleCues(word, duration);
  const typed = Math.max(0, Math.min(word.length, Math.floor((t - c.typeStart) / c.perLetter) + 1));
  const underline = interpolate(t, [c.underlineAt, c.underlineAt + 40 * (duration / 360)], [0, 1], clamp);
  const out = interpolate(t, [duration - 50, duration - 6], [1, 0], clamp);
  const appear = (at: number) => interpolate(t, [at, at + 12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <Board />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", marginTop: -40 }}>
        <div style={{ fontFamily: sketch, fontWeight: 700, fontSize: 230, color: K.chalk, letterSpacing: 14, height: 260, filter: "url(#chalk)" }}>
          {word.slice(0, typed)}
        </div>
        <svg width={620} height={50} style={{ overflow: "visible" }}>
          <path
            d={`M 0 25 ${Array.from({ length: 10 }, (_, i) => `Q ${i * 62 + 31} ${i % 2 ? 50 : 0} ${(i + 1) * 62} 25`).join(" ")}`}
            stroke={K.accent}
            strokeWidth={10}
            strokeLinecap="round"
            fill="none"
            filter="url(#chalk)"
            style={{ clipPath: `inset(-20px ${(1 - underline) * 100}% -20px 0)` }}
          />
        </svg>
        <div style={{ fontFamily: hand, fontSize: 54, color: K.chalk, marginTop: 50, opacity: appear(c.lineAt), filter: "url(#chalk)" }}>{text}</div>
        <div style={{ fontFamily: hand, fontSize: 46, color: K.accent, marginTop: 10, opacity: appear(c.accentAt), filter: "url(#chalk)" }}>{accent}</div>
      </div>
    </AbsoluteFill>
  );
};

// Sound helpers. Every file in public/sfx/ is generated by scripts/make-sfx.mjs.
// Sound effects sit a little under the voiceover, so the voice always reads clearly.
export const SFX_GAIN = 0.7;
export const VOICE_GAIN = 0.85;

export const Sfx: React.FC<{ name: string; at: number; volume?: number; len?: number }> = ({ name, at, volume = 1, len = 60 }) => (
  <Sequence from={at} durationInFrames={len} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume * SFX_GAIN} />
  </Sequence>
);

// A looping background sound with a volume curve (frames relative to `from`).
export const Bed: React.FC<{ name: string; from: number; to: number; volume: (f: number) => number }> = ({ name, from, to, volume }) => (
  <Sequence from={from} durationInFrames={to - from} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} loop volume={(f) => volume(f) * SFX_GAIN} />
  </Sequence>
);
