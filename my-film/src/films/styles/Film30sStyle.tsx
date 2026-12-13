import React from "react";
import { loadFont as loadLimelight } from "@remotion/google-fonts/Limelight";
import { loadFont as loadRye } from "@remotion/google-fonts/Rye";
import { AbsoluteFill, interpolate } from "remotion";
import { Body } from "../../components/Body";
import { FLOOR_Y, H, W } from "../../components/theme";
import { CHAR_X, DURATION, LAMP_X, SHADOW_X, TITLE, titleState } from "./story";
import { VStyle, VectorFilm, closeUpShapes, hash, lampShapes } from "./VectorFilm";

// 1930s CARTOON: black and white turned sepia, thick black outlines, rubber-hose
// bounce, on twos with gate weave, film grain, scratches, dust, a flickering
// projector, and iris in / iris out.

const { fontFamily: limelight } = loadLimelight();
const { fontFamily: rye } = loadRye();
const F = {
  bg: "#3A3531",
  ink: "#111",
  cream: "#F1EAD8",
  grey: "#8C857A",
  dark: "#24211E",
  light: "#E9DFC4",
};
const pts = (p: [number, number][]) => `M ${p.map(([x, y]) => `${x} ${y}`).join(" L ")} Z`;
const inked = { stroke: F.ink, strokeWidth: 6, strokeLinejoin: "round" as const };

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <filter id={`grain${f}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={f % 50} />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.4 -0.55" />
      </filter>
      <radialGradient id="vignette">
        <stop offset="55%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.75} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} filter={`url(#grain${f})`} opacity={0.35} />
    {/* scratches */}
    {[0, 1].map((k) =>
      hash(f, 40 + k) > 0.2 ? (
        <line
          key={k}
          x1={960 + hash(f, 50 + k) * 900}
          y1={0}
          x2={960 + hash(f, 50 + k) * 900 + hash(f, 60 + k) * 12}
          y2={H}
          stroke={hash(f, 70 + k) > 0 ? "#fff" : "#000"}
          strokeOpacity={0.35}
          strokeWidth={1.5}
        />
      ) : null,
    )}
    {/* dust specks */}
    {Array.from({ length: 5 }, (_, k) => (
      <circle key={k} cx={960 + hash(f, 80 + k) * 960} cy={540 + hash(f, 90 + k) * 540} r={1.5 + Math.abs(hash(f, 99 + k)) * 3} fill={k % 2 ? "#000" : "#fff"} opacity={0.5} />
    ))}
    <rect width={W} height={H} fill="url(#vignette)" />
  </svg>
);

// Iris: a circle that opens at the start and closes at the very end.
const Iris: React.FC<{ f: number }> = ({ f }) => {
  const r = Math.min(
    interpolate(f, [0, 14], [0, 1200], { extrapolateRight: "clamp" }),
    interpolate(f, [DURATION - 26, DURATION - 4], [1200, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <mask id="iris">
          <rect width={W} height={H} fill="#fff" />
          <circle cx={960} cy={540} r={r} fill="#000" />
        </mask>
      </defs>
      <rect width={W} height={H} fill="#000" mask="url(#iris)" />
    </svg>
  );
};

const film30sStyle: VStyle = {
  kit: "film",
  twos: true,
  jitter: 3,
  bg: F.bg,
  filter: (s) => `sepia(0.55) contrast(1.15) brightness(${0.97 + hash(s.f, 5) * 0.05})`,
  lamp: (s) => {
    const l = lampShapes(LAMP_X);
    return (
      <g>
        <defs>
          <radialGradient id="oldLamp">
            <stop offset="0%" stopColor={F.light} stopOpacity={0.55 * s.lampOn} />
            <stop offset="45%" stopColor={F.light} stopOpacity={0.15 * s.lampOn} />
            <stop offset="100%" stopColor={F.light} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={l.bulb.x} cy={l.bulb.y} r={900} fill="url(#oldLamp)" />
        {[l.legL, l.legR, l.tableTop].map((p, i) => (
          <path key={i} d={pts(p)} fill={F.dark} {...inked} />
        ))}
        <path d={pts(l.base)} fill={F.grey} {...inked} />
        <path d={pts(l.stem)} fill={F.grey} {...inked} />
        <path d={pts(l.shade)} fill={F.cream} {...inked} />
      </g>
    );
  },
  floor: () => (
    <g>
      <rect x={0} y={FLOOR_Y} width={W} height={H - FLOOR_Y} fill={F.dark} />
      {Array.from({ length: 4 }, (_, i) => (
        <line key={i} x1={0} y1={FLOOR_Y + 30 + i * 45} x2={W} y2={FLOOR_Y + 30 + i * 45} stroke={F.ink} strokeWidth={3} opacity={0.6} />
      ))}
      <line x1={0} y1={FLOOR_Y} x2={W} y2={FLOOR_Y} stroke={F.ink} strokeWidth={6} />
    </g>
  ),
  closeUp: (s) => {
    const c = closeUpShapes(s.buttonPressed);
    return (
      <>
        <defs>
          <radialGradient id="oldCu">
            <stop offset="0%" stopColor={F.light} stopOpacity={0.6 * s.lampOn} />
            <stop offset="100%" stopColor={F.light} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={960} cy={0} r={1000} fill="url(#oldCu)" />
        <path d={pts(c.stem)} fill={F.grey} {...inked} strokeWidth={10} />
        <path d={pts(c.base)} fill={F.dark} {...inked} strokeWidth={10} />
        <path d={pts(c.button)} fill={s.lampOn > 0.5 ? F.cream : F.grey} {...inked} strokeWidth={10} />
      </>
    );
  },
  character: (s) => {
    // Rubber-hose bounce: a constant springy bob in time with the projector.
    const bob = s.charY === 0 ? Math.abs(Math.sin(s.f / 5)) : 0;
    return (
      <g transform={`translate(${CHAR_X} ${FLOOR_Y + s.charY})`}>
        <Body
          pose={{ ...s.pose, knee: (s.pose.knee ?? 0) + bob * 0.18, armRaise: (s.pose.armRaise ?? 0) + bob * 0.08 }}
          fill={F.cream}
          stroke={F.ink}
          strokeWidth={5}
          face="character"
          faceColor={F.ink}
        />
      </g>
    );
  },
  shadow: (s) => (
    <g transform={`translate(${SHADOW_X} ${FLOOR_Y}) scale(${s.shadowScale})`} opacity={s.shadowIn}>
      <Body pose={{ squashY: 1.08 + s.shadowBreathe }} fill={F.ink} stroke={F.cream} strokeWidth={3} face="shadow" faceColor={F.cream} />
    </g>
  ),
  speedLine: (x1, y1, x2, y2, i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={F.ink} strokeWidth={5} strokeLinecap="round" />,
  flashColor: "#FFF8E8",
  narrator: { fontFamily: limelight, fontSize: 40, color: F.cream, textShadow: "0 0 2px #000, 2px 2px 0 #000" },
  shadowLine: { fontFamily: rye, fontSize: 48, color: F.cream, textShadow: "3px 3px 0 #000" },
  rep: (text, big) => (
    <div style={{ fontFamily: rye, fontSize: big ? 130 : 90, color: F.cream, WebkitTextStroke: "3px #111", textShadow: "5px 5px 0 #111" }}>{text}</div>
  ),
  day: (s) => (
    <div
      style={{
        position: "absolute",
        left: 44,
        top: 82,
        fontFamily: rye,
        fontSize: 32,
        color: F.ink,
        background: F.cream,
        border: `4px double ${F.ink}`,
        padding: "2px 16px",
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
      <AbsoluteFill style={{ background: "#141210", alignItems: "center", justifyContent: "center" }}>
        {/* ornate double frame, like an old title card */}
        <div style={{ position: "absolute", inset: 130, border: `6px double ${F.cream}`, borderRadius: 30 }} />
        <div style={{ fontFamily: rye, fontSize: 220, color: F.cream, letterSpacing: 14, height: 250, marginTop: -60 }}>
          {TITLE.word.slice(0, ts.typed)}
        </div>
        <svg width={620} height={40} style={{ overflow: "visible" }}>
          <path
            d={`M 0 20 ${Array.from({ length: 10 }, (_, i) => `Q ${i * 62 + 31} ${i % 2 ? 40 : 0} ${(i + 1) * 62} 20`).join(" ")}`}
            stroke={F.cream}
            strokeWidth={8}
            strokeLinecap="round"
            fill="none"
            style={{ clipPath: `inset(-20px ${(1 - ts.underline) * 100}% -20px 0)` }}
          />
        </svg>
        <div style={{ fontFamily: limelight, fontSize: 48, color: F.cream, marginTop: 50, opacity: ts.line }}>{TITLE.line}</div>
        <div style={{ fontFamily: limelight, fontSize: 40, color: "#C9B8FF", marginTop: 12, opacity: ts.accent }}>{TITLE.accent}</div>
      </AbsoluteFill>
    );
  },
  overlay: (s) => (
    <>
      <Grain f={s.f} />
      <Iris f={s.f} />
    </>
  ),
};

export const Film30s: React.FC = () => <VectorFilm style={film30sStyle} />;
