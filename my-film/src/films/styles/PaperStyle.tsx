import React from "react";
import { loadFont } from "@remotion/google-fonts/PatrickHand";
import { AbsoluteFill } from "remotion";
import { Body } from "../../components/Body";
import { FLOOR_Y, H, W } from "../../components/theme";
import { CHAR_X, LAMP_X, SHADOW_X, TITLE, titleState } from "./story";
import { VStyle, VectorFilm, closeUpShapes, hash, lampShapes, roughCircle, roughPoly } from "./VectorFilm";

// PAPER CUT-OUT: construction paper pieces with drop shadows, torn edges,
// stop motion on twos with a little jitter, light as layers of translucent paper.

const { fontFamily } = loadFont();
const P = {
  bg: "#22253A",
  floor: "#15172A",
  body: "#F28A3E",
  face: "#2A170C",
  accent: "#A07BFF",
  warm: "#FFD27A",
  wood: "#7A5236",
  wood2: "#5E3E29",
  white: "#FBF5E9",
};
const lift = (px = 5) => ({ filter: `drop-shadow(${px * 0.6}px ${px}px 0 rgba(0,0,0,0.45))` });

const Texture: React.FC = () => (
  <>
    <defs>
      <filter id="paperGrain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4" />
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.9 0 0 0 -0.35" />
      </filter>
    </defs>
    <rect width={W} height={H} filter="url(#paperGrain)" opacity={0.12} />
  </>
);

// The jitter of a hand-moved paper piece, fixed per held frame.
const nudge = (f: number, k: number) => `translate(${hash(f, k) * 2} ${hash(f, k + 9) * 2}) rotate(${hash(f, k + 17) * 0.5})`;

const Light: React.FC<{ x: number; y: number; on: number; f: number }> = ({ x, y, on, f }) => (
  <g opacity={on}>
    {[620, 430, 260].map((r, i) => (
      <path key={i} d={roughCircle(x, y, r, 30 + i + Math.floor(f / 8), 0.04)} fill={P.warm} opacity={[0.06, 0.08, 0.12][i]} />
    ))}
  </g>
);

const paperStyle: VStyle = {
  kit: "default",
  twos: true,
  jitter: 1.5,
  bg: P.bg,
  background: () => <Texture />,
  lamp: (s) => {
    const l = lampShapes(LAMP_X);
    return (
      <g transform={nudge(s.f, 3)}>
        <Light x={l.bulb.x} y={l.bulb.y} on={s.lampOn} f={s.f} />
        <g style={lift()}>
          <path d={roughPoly(l.legL, 1)} fill={P.wood2} />
          <path d={roughPoly(l.legR, 2)} fill={P.wood2} />
          <path d={roughPoly(l.tableTop, 3)} fill={P.wood} />
          <path d={roughPoly(l.base, 4)} fill="#3B3F5C" />
          <path d={roughPoly(l.stem, 5)} fill="#3B3F5C" />
          <path d={roughPoly(l.shade, 6, 3)} fill={P.warm} />
        </g>
      </g>
    );
  },
  floor: () => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) pts.push([(W / 40) * i, FLOOR_Y + hash(7, i) * 4]);
    pts.push([W, H], [0, H]);
    return <path d={roughPoly(pts, 8, 0)} fill={P.floor} style={{ filter: "drop-shadow(0 -4px 0 rgba(0,0,0,0.4))" }} />;
  },
  closeUp: (s) => {
    const c = closeUpShapes(s.buttonPressed);
    return (
      <g transform={nudge(s.f, 5)}>
        <Texture />
        <Light x={960} y={-60} on={s.lampOn} f={s.f} />
        <g style={lift(10)}>
          <path d={roughPoly(c.stem, 11, 4)} fill="#3B3F5C" />
          <path d={roughPoly(c.base, 12, 4)} fill="#2E3150" />
          <path d={roughPoly(c.button, 13, 3)} fill={s.lampOn > 0.5 ? P.warm : "#8C6A4A"} />
        </g>
      </g>
    );
  },
  character: (s) => (
    <g transform={`translate(${CHAR_X} ${FLOOR_Y + s.charY}) ${nudge(s.f, 20)}`} style={lift(6)}>
      <Body pose={s.pose} fill={P.body} face="character" faceColor={P.face} />
    </g>
  ),
  shadow: (s) => (
    <g
      transform={`translate(${SHADOW_X} ${FLOOR_Y}) ${nudge(s.f, 30)} scale(${s.shadowScale})`}
      opacity={s.shadowIn}
      style={lift(6)}
    >
      <Body pose={{ squashY: 1.08 + s.shadowBreathe }} fill="#0B0B10" stroke={P.accent} strokeWidth={4} face="shadow" faceColor={P.accent} />
    </g>
  ),
  speedLine: (x1, y1, x2, y2, i) => {
    const dx = (y2 - y1) * 0.04;
    const dy = -(x2 - x1) * 0.04;
    return <path key={i} d={`M ${x1 - dx} ${y1 - dy} L ${x2} ${y2} L ${x1 + dx} ${y1 + dy} Z`} fill={P.white} opacity={0.8} />;
  },
  flashColor: P.white,
  narrator: { fontFamily, fontSize: 40, color: P.white, textShadow: "2px 3px 0 rgba(0,0,0,0.5)" },
  shadowLine: { fontFamily, fontSize: 52, color: P.accent, textShadow: "2px 3px 0 rgba(0,0,0,0.6)" },
  rep: (text, big) => (
    <div
      style={{
        width: big ? 170 : 120,
        height: big ? 170 : 120,
        borderRadius: "50%",
        background: P.white,
        color: P.body,
        fontFamily,
        fontSize: big ? 96 : 70,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "4px 7px 0 rgba(0,0,0,0.45)",
      }}
    >
      {text}
    </div>
  ),
  day: (s) => (
    // A strip of masking tape with DAY 1 written on it.
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 80,
        padding: "4px 22px",
        background: "rgba(236, 222, 186, 0.92)",
        color: "#3A2A1A",
        fontFamily,
        fontSize: 32,
        transform: `rotate(-3deg) scale(${0.6 + Math.min(1.1, s.day) * 0.4})`,
        transformOrigin: "left center",
        opacity: Math.min(1, s.day * 1.5),
        boxShadow: "2px 3px 0 rgba(0,0,0,0.35)",
      }}
    >
      DAY 1
    </div>
  ),
  title: (t) => {
    const ts = titleState(t);
    const f = Math.floor(t / 2) * 2;
    return (
      <AbsoluteFill style={{ background: P.bg, alignItems: "center", justifyContent: "center", opacity: ts.out }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Texture />
        </svg>
        <div style={{ display: "flex", gap: 18, marginTop: -60 }}>
          {TITLE.word.split("").map((ch, i) => (
            <div
              key={i}
              style={{
                fontFamily,
                fontSize: 200,
                color: P.white,
                background: ["#F28A3E", "#A07BFF", "#F28A3E", "#A07BFF"][i],
                padding: "0 26px",
                lineHeight: "230px",
                transform: `rotate(${hash(f, i) * 4}deg) translateY(${i < ts.typed ? 0 : -40}px)`,
                opacity: i < ts.typed ? 1 : 0,
                boxShadow: "6px 10px 0 rgba(0,0,0,0.45)",
              }}
            >
              {ch}
            </div>
          ))}
        </div>
        <svg width={600} height={40} style={{ marginTop: 40, overflow: "visible" }}>
          <path
            d={`M 0 20 ${Array.from({ length: 12 }, (_, i) => `Q ${i * 50 + 25} ${i % 2 ? 40 : 0} ${(i + 1) * 50} 20`).join(" ")} L 600 34 L 0 34 Z`}
            fill={P.accent}
            style={{ clipPath: `inset(0 ${(1 - ts.underline) * 100}% 0 0)`, ...lift(5) }}
          />
        </svg>
        <div style={{ fontFamily, fontSize: 50, color: P.white, marginTop: 50, opacity: ts.line }}>{TITLE.line}</div>
        <div style={{ fontFamily, fontSize: 42, color: P.accent, marginTop: 12, opacity: ts.accent }}>{TITLE.accent}</div>
      </AbsoluteFill>
    );
  },
};

export const PaperFilm: React.FC = () => <VectorFilm style={paperStyle} />;
