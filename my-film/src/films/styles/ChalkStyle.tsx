import React from "react";
import { loadFont as loadSketch } from "@remotion/google-fonts/CabinSketch";
import { loadFont as loadHand } from "@remotion/google-fonts/GochiHand";
import { AbsoluteFill } from "remotion";
import { Body } from "../../components/Body";
import { FLOOR_Y, H, W } from "../../components/theme";
import { CHAR_X, JUMPS, LAMP_X, SHADOW_X, TITLE, titleState } from "./story";
import { VStyle, VectorFilm, closeUpShapes, hash, lampShapes, roughPoly } from "./VectorFilm";

// CHALKBOARD: everything drawn in chalk on a dusty green board. Grainy, broken
// strokes that boil, eraser smudges, a lamp drawn with rays, tally marks for reps.

const { fontFamily: sketch } = loadSketch("normal", { weights: ["400", "700"] });
const { fontFamily: hand } = loadHand();
const K = {
  board: "#1D2A24",
  chalk: "#F2F0E6",
  orange: "#F6A46A",
  accent: "#B79CFF",
  warm: "#FFE08A",
};

// The chalk filter: roughens edges and eats holes in the strokes. Seed changes
// every 3 frames so the chalk "boils" like a redrawn animation.
const ChalkDefs: React.FC<{ f: number }> = ({ f }) => {
  const seed = Math.floor(f / 3) % 7;
  return (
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
  );
};

const Board: React.FC = () => <rect width={W} height={H} filter="url(#dust)" opacity={0.22} />;

const Rays: React.FC<{ x: number; y: number; on: number; f: number }> = ({ x, y, on, f }) => (
  <g opacity={on} filter="url(#chalk)">
    <defs>
      <radialGradient id="chalkGlow">
        <stop offset="0%" stopColor={K.warm} stopOpacity={0.35} />
        <stop offset="100%" stopColor={K.warm} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={520} fill="url(#chalkGlow)" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      const r1 = 120 + hash(Math.floor(f / 6), i) * 10;
      return (
        <line
          key={i}
          x1={x + Math.cos(a) * r1}
          y1={y + Math.sin(a) * r1}
          x2={x + Math.cos(a) * (r1 + 70)}
          y2={y + Math.sin(a) * (r1 + 70)}
          stroke={K.warm}
          strokeWidth={6}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);

const chalkStroke = { fill: "none", stroke: K.chalk, strokeWidth: 5, strokeLinejoin: "round" as const };

const chalkStyle: VStyle = {
  kit: "default",
  bg: K.board,
  defs: (s) => <ChalkDefs f={s.f} />,
  background: () => <Board />,
  lamp: (s) => {
    const l = lampShapes(LAMP_X);
    const k = Math.floor(s.f / 3);
    return (
      <g>
        <Rays x={l.bulb.x} y={l.bulb.y} on={s.lampOn} f={s.f} />
        <g filter="url(#chalk)">
          {[l.tableTop, l.legL, l.legR, l.base, l.stem].map((p, i) => (
            <path key={i} d={roughPoly(p, k + i, 2)} {...chalkStroke} />
          ))}
          <path d={roughPoly(l.shade, k + 9, 2)} {...chalkStroke} fill={K.warm} fillOpacity={0.55} />
        </g>
      </g>
    );
  },
  floor: (s) => (
    <path
      d={`M 0 ${FLOOR_Y} ${Array.from({ length: 13 }, (_, i) => `L ${(W / 12) * i} ${FLOOR_Y + hash(Math.floor(s.f / 3), i) * 3}`).join(" ")}`}
      {...chalkStroke}
      filter="url(#chalk)"
    />
  ),
  closeUp: (s) => {
    const c = closeUpShapes(s.buttonPressed);
    const k = Math.floor(s.f / 3);
    return (
      <>
        <Board />
        <Rays x={960} y={60} on={s.lampOn} f={s.f} />
        <g filter="url(#chalk)">
          <path d={roughPoly(c.stem, k, 3)} {...chalkStroke} strokeWidth={8} />
          <path d={roughPoly(c.base, k + 1, 3)} {...chalkStroke} strokeWidth={8} />
          <path d={roughPoly(c.button, k + 2, 3)} {...chalkStroke} strokeWidth={8} fill={s.lampOn > 0.5 ? K.warm : "none"} />
        </g>
      </>
    );
  },
  character: (s) => (
    <g transform={`translate(${CHAR_X} ${FLOOR_Y + s.charY})`} filter="url(#chalk)">
      <Body pose={s.pose} fill={K.orange} stroke={K.chalk} strokeWidth={4} face="character" faceColor={K.board} />
    </g>
  ),
  shadow: (s) => (
    <g transform={`translate(${SHADOW_X} ${FLOOR_Y}) scale(${s.shadowScale})`} opacity={s.shadowIn} filter="url(#chalk)">
      <Body pose={{ squashY: 1.08 + s.shadowBreathe }} fill="#0B100D" stroke={K.accent} strokeWidth={4} face="shadow" faceColor={K.accent} />
    </g>
  ),
  speedLine: (x1, y1, x2, y2, i) => (
    <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={K.chalk} strokeWidth={6} strokeLinecap="round" filter="url(#chalk)" />
  ),
  flashColor: K.chalk,
  narrator: { fontFamily: hand, fontSize: 42, color: K.chalk, filter: "url(#chalk)" },
  shadowLine: { fontFamily: hand, fontSize: 56, color: K.accent, filter: "url(#chalk)" },
  rep: (text, big) => (
    <div style={{ fontFamily: sketch, fontWeight: 700, fontSize: big ? 130 : 90, color: big ? K.warm : K.chalk, filter: "url(#chalk)" }}>
      {text}
    </div>
  ),
  day: (s) => {
    // DAY 1 in a chalk box, with tally marks for every rep landed.
    const landed = JUMPS.filter((j) => s.f >= j.at + j.air).length;
    return (
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 78,
          opacity: Math.min(1, s.day * 1.5),
          transform: `scale(${0.6 + Math.min(1.1, s.day) * 0.4})`,
          transformOrigin: "left center",
          filter: "url(#chalk)",
        }}
      >
        <div style={{ fontFamily: sketch, fontWeight: 700, fontSize: 34, color: K.chalk, border: `4px solid ${K.chalk}`, padding: "0 14px" }}>
          DAY 1
        </div>
        <svg width={160} height={60} style={{ marginTop: 8 }}>
          {Array.from({ length: landed }, (_, i) =>
            i < 4 ? (
              <line key={i} x1={12 + i * 18} y1={8} x2={10 + i * 18} y2={52} stroke={K.chalk} strokeWidth={5} strokeLinecap="round" />
            ) : null,
          )}
        </svg>
      </div>
    );
  },
  title: (t) => {
    const ts = titleState(t);
    return (
      <AbsoluteFill style={{ background: K.board, alignItems: "center", justifyContent: "center", opacity: ts.out }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <ChalkDefs f={t} />
          <Board />
        </svg>
        <div style={{ fontFamily: sketch, fontWeight: 700, fontSize: 220, color: K.chalk, letterSpacing: 12, height: 250, marginTop: -60, filter: "url(#chalk)" }}>
          {TITLE.word.slice(0, ts.typed)}
        </div>
        <svg width={620} height={50} style={{ overflow: "visible" }}>
          <path
            d={`M 0 25 ${Array.from({ length: 10 }, (_, i) => `Q ${i * 62 + 31} ${i % 2 ? 50 : 0} ${(i + 1) * 62} 25`).join(" ")}`}
            stroke={K.accent}
            strokeWidth={10}
            strokeLinecap="round"
            fill="none"
            filter="url(#chalk)"
            style={{ clipPath: `inset(-20px ${(1 - ts.underline) * 100}% -20px 0)` }}
          />
        </svg>
        <div style={{ fontFamily: hand, fontSize: 52, color: K.chalk, marginTop: 50, opacity: ts.line, filter: "url(#chalk)" }}>{TITLE.line}</div>
        <div style={{ fontFamily: hand, fontSize: 44, color: K.accent, marginTop: 10, opacity: ts.accent, filter: "url(#chalk)" }}>{TITLE.accent}</div>
      </AbsoluteFill>
    );
  },
};

export const ChalkFilm: React.FC = () => <VectorFilm style={chalkStyle} />;
