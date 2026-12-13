import React from "react";
import { loadFont as loadMonoton } from "@remotion/google-fonts/Monoton";
import { loadFont as loadOrbitron } from "@remotion/google-fonts/Orbitron";
import { AbsoluteFill } from "remotion";
import { Body } from "../../components/Body";
import { FLOOR_Y, H, W } from "../../components/theme";
import { CHAR_X, LAMP_X, SHADOW_AT, SHADOW_X, TITLE, titleState } from "./story";
import { VStyle, VectorFilm, closeUpShapes, hash, lampShapes } from "./VectorFilm";

// NEON: glowing tube outlines on black, a synthwave perspective grid for the
// floor, tubes that flicker on, faint scanlines.

const { fontFamily: monoton } = loadMonoton();
const { fontFamily: orbitron } = loadOrbitron("normal", { weights: ["500", "800"] });
const N = {
  bg: "#05020C",
  orange: "#FF9A3D",
  cyan: "#25F4FF",
  pink: "#FF2BD6",
  accent: "#C04BFF",
  warm: "#FFCF5A",
};
const glow = (c: string, k = 1) => `drop-shadow(0 0 ${4 * k}px ${c}) drop-shadow(0 0 ${14 * k}px ${c})`;
const pts = (p: [number, number][]) => `M ${p.map(([x, y]) => `${x} ${y}`).join(" L ")} Z`;
const tube = (c: string, w = 4) => ({ fill: "none", stroke: c, strokeWidth: w, strokeLinejoin: "round" as const, style: { filter: glow(c) } });

// A neon tube switching on: a few hard flickers, then steady.
const flickerOn = (f: number, at: number) => {
  const t = f - at;
  if (t < 0) return 0;
  if (t > 12) return 1;
  return [1, 0, 0, 1, 1, 0, 1, 0.3, 1, 1, 0, 1, 1][t];
};

const Grid: React.FC<{ f: number }> = ({ f }) => {
  const vx = 960;
  const pulse = 0.5 + 0.12 * Math.sin(f / 10);
  return (
    <g stroke={N.pink} strokeWidth={2} opacity={pulse} style={{ filter: glow(N.pink, 0.6) }}>
      {Array.from({ length: 9 }, (_, i) => {
        const y = FLOOR_Y + Math.pow(i / 8, 1.8) * (H - FLOOR_Y);
        return <line key={`h${i}`} x1={0} y1={y} x2={W} y2={y} />;
      })}
      {Array.from({ length: 25 }, (_, i) => {
        const x = (i - 12) * 170;
        return <line key={`v${i}`} x1={vx + x * 0.25} y1={FLOOR_Y} x2={vx + x * 1.6} y2={H} />;
      })}
    </g>
  );
};

const neonStyle: VStyle = {
  kit: "default",
  bg: N.bg,
  lamp: (s) => {
    const l = lampShapes(LAMP_X);
    return (
      <g>
        <defs>
          <radialGradient id="neonLamp">
            <stop offset="0%" stopColor={N.warm} stopOpacity={0.3 * s.lampOn} />
            <stop offset="100%" stopColor={N.warm} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={l.bulb.x} cy={l.bulb.y} r={700} fill="url(#neonLamp)" />
        {[l.tableTop, l.legL, l.legR, l.base, l.stem].map((p, i) => (
          <path key={i} d={pts(p)} {...tube(N.cyan, 3)} />
        ))}
        <path d={pts(l.shade)} {...tube(N.warm, 5)} fill={N.warm} fillOpacity={0.25 * s.lampOn} />
      </g>
    );
  },
  floor: (s) => (
    <>
      <Grid f={s.f} />
      <line x1={0} y1={FLOOR_Y} x2={W} y2={FLOOR_Y} {...tube(N.pink, 3)} />
    </>
  ),
  closeUp: (s) => {
    const c = closeUpShapes(s.buttonPressed);
    const on = flickerOn(s.f, 18);
    return (
      <>
        <defs>
          <radialGradient id="neonCu">
            <stop offset="0%" stopColor={N.warm} stopOpacity={0.35 * on} />
            <stop offset="100%" stopColor={N.warm} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={960} cy={0} r={1000} fill="url(#neonCu)" />
        <path d={pts(c.stem)} {...tube(N.cyan, 6)} />
        <path d={pts(c.base)} {...tube(N.cyan, 6)} />
        <path d={pts(c.button)} {...tube(on ? N.warm : "#553355", 6)} fill={N.warm} fillOpacity={0.4 * on} />
      </>
    );
  },
  character: (s) => (
    <g transform={`translate(${CHAR_X} ${FLOOR_Y + s.charY})`} style={{ filter: glow(N.orange) }}>
      <Body pose={s.pose} fill={N.bg} stroke={N.orange} strokeWidth={4} face="character" faceColor={N.orange} />
    </g>
  ),
  shadow: (s) => (
    <g
      transform={`translate(${SHADOW_X} ${FLOOR_Y}) scale(${s.shadowScale})`}
      opacity={s.shadowIn * flickerOn(s.f, SHADOW_AT)}
      style={{ filter: glow(N.accent, 1.4) }}
    >
      <Body pose={{ squashY: 1.08 + s.shadowBreathe }} fill="#000" stroke={N.accent} strokeWidth={4} face="shadow" faceColor={N.pink} />
    </g>
  ),
  speedLine: (x1, y1, x2, y2, i) => (
    <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 ? N.cyan : N.pink} strokeWidth={4} strokeLinecap="round" style={{ filter: glow(N.cyan, 0.6) }} />
  ),
  flashColor: "#FFD6F7",
  narrator: { fontFamily: orbitron, fontWeight: 500, fontSize: 30, letterSpacing: 4, color: "#fff", textShadow: `0 0 8px ${N.cyan}, 0 0 20px ${N.cyan}` },
  shadowLine: { fontFamily: orbitron, fontWeight: 800, fontSize: 44, color: N.pink, textShadow: `0 0 8px ${N.pink}, 0 0 24px ${N.accent}` },
  rep: (text, big) => (
    <div style={{ fontFamily: orbitron, fontWeight: 800, fontSize: big ? 120 : 80, color: "#fff", textShadow: `0 0 10px ${big ? N.warm : N.cyan}, 0 0 30px ${big ? N.warm : N.cyan}` }}>
      {text}
    </div>
  ),
  day: (s) => (
    <div
      style={{
        position: "absolute",
        left: 44,
        top: 80,
        fontFamily: orbitron,
        fontWeight: 800,
        fontSize: 26,
        letterSpacing: 4,
        color: N.cyan,
        padding: "4px 14px",
        border: `2px solid ${N.cyan}`,
        boxShadow: `0 0 12px ${N.cyan}, inset 0 0 12px ${N.cyan}`,
        textShadow: `0 0 8px ${N.cyan}`,
        opacity: Math.min(1, s.day * 1.5),
        transform: `scale(${0.6 + Math.min(1.1, s.day) * 0.4})`,
        transformOrigin: "left center",
      }}
    >
      DAY 1
    </div>
  ),
  title: (t) => {
    const ts = titleState(t);
    return (
      <AbsoluteFill style={{ background: N.bg, alignItems: "center", justifyContent: "center", opacity: ts.out }}>
        <div style={{ display: "flex", marginTop: -60, height: 240 }}>
          {TITLE.word.split("").map((ch, i) => {
            const on = i < ts.typed ? flickerOn(t, ts.ticks[i]) : 0;
            return (
              <span key={i} style={{ fontFamily: monoton, fontSize: 210, color: "#fff", opacity: 0.15 + on * 0.85, textShadow: on ? `0 0 10px ${N.pink}, 0 0 40px ${N.pink}, 0 0 80px ${N.accent}` : "none" }}>
                {ch}
              </span>
            );
          })}
        </div>
        <svg width={640} height={50} style={{ overflow: "visible" }}>
          <path
            d={`M 0 25 ${Array.from({ length: 10 }, (_, i) => `Q ${i * 64 + 32} ${i % 2 ? 50 : 0} ${(i + 1) * 64} 25`).join(" ")}`}
            {...tube(N.accent, 6)}
            style={{ filter: glow(N.accent, 1.2), clipPath: `inset(-30px ${(1 - ts.underline) * 100}% -30px 0)` }}
          />
        </svg>
        <div style={{ fontFamily: orbitron, fontWeight: 500, fontSize: 40, color: "#fff", marginTop: 50, opacity: ts.line, textShadow: `0 0 10px ${N.cyan}` }}>{TITLE.line}</div>
        <div style={{ fontFamily: orbitron, fontWeight: 800, fontSize: 34, color: N.pink, marginTop: 14, opacity: ts.accent, textShadow: `0 0 10px ${N.pink}` }}>{TITLE.accent}</div>
      </AbsoluteFill>
    );
  },
  overlay: (s) => (
    <AbsoluteFill
      style={{
        background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 4px)",
        opacity: 0.6 + 0.05 * hash(s.f, 4),
        pointerEvents: "none",
      }}
    />
  ),
};

export const NeonFilm: React.FC = () => <VectorFilm style={neonStyle} />;
