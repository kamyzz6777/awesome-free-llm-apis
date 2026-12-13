import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BAR, C, FLOOR_Y, W, fontFamily, rectPts, wobble, wobblyPath } from "./theme";

// Black letterbox bars, always on top.
export const Letterbox: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: BAR, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: BAR, background: "#000" }} />
  </AbsoluteFill>
);

// Big soft glow from a light source. Use inside an <svg>.
export const Glow: React.FC<{
  id: string;
  x: number;
  y: number;
  r: number;
  color: string;
  intensity: number;
}> = ({ id, x, y, r, color, intensity }) => {
  const frame = useCurrentFrame();
  const flicker = 1 + Math.sin(frame * 0.9) * 0.015 + Math.sin(frame * 2.3) * 0.01;
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={0.55 * intensity * flicker} />
          <stop offset="25%" stopColor={color} stopOpacity={0.22 * intensity * flicker} />
          <stop offset="60%" stopColor={color} stopOpacity={0.06 * intensity} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </>
  );
};

export const Floor: React.FC = () => {
  const frame = useCurrentFrame();
  const pts = Array.from({ length: 13 }, (_, i) => {
    const x = (W / 12) * i;
    return `${x} ${FLOOR_Y + wobble(Math.floor(frame / 3), i + 5, 0.8)}`;
  });
  return <path d={`M ${pts.join(" L ")}`} stroke={C.line} strokeWidth={2} fill="none" />;
};

// A small side table with a lamp. (x, FLOOR_Y) is the bottom-centre of the table.
export const TableLamp: React.FC<{ x: number; on: number }> = ({ x, on }) => {
  const frame = useCurrentFrame();
  const top = FLOOR_Y - 150;
  const o = { stroke: C.line, strokeWidth: 2, strokeLinejoin: "round" as const };
  return (
    <g>
      {/* table */}
      <path d={wobblyPath(rectPts(x - 110, top, 220, 16), frame, 1)} fill={C.propFill2} {...o} />
      <path d={wobblyPath(rectPts(x - 96, top + 16, 12, 134, 2), frame, 2)} fill={C.propFill} {...o} />
      <path d={wobblyPath(rectPts(x + 84, top + 16, 12, 134, 2), frame, 3)} fill={C.propFill} {...o} />
      {/* lamp base and stem */}
      <path d={wobblyPath(rectPts(x - 34, top - 12, 68, 12, 2), frame, 4)} fill={C.propFill} {...o} />
      <path d={wobblyPath(rectPts(x - 4, top - 100, 8, 88, 2), frame, 5)} fill={C.propFill} {...o} />
      {/* shade */}
      <path
        d={wobblyPath([[x - 34, top - 160], [x + 34, top - 160], [x + 62, top - 96], [x - 62, top - 96]], frame, 6)}
        fill={on > 0.5 ? C.warm : C.propFill2}
        fillOpacity={on > 0.5 ? 0.9 : 1}
        {...o}
      />
    </g>
  );
};

export const lampBulb = (x: number) => ({ x, y: FLOOR_Y - 150 - 100 });

// Small white narrator line, top centre, with fade in and out.
export const Narrator: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [from, from + 8, to - 8, to], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: BAR + 34,
        width: "100%",
        textAlign: "center",
        fontFamily,
        fontSize: 34,
        color: C.white,
        opacity,
      }}
    >
      {text}
    </div>
  );
};

// The shadow's line, in the accent colour, beside the shadow.
export const ShadowLine: React.FC<{ text: string; from: number; to: number; x: number; y: number }> = ({
  text,
  from,
  to,
  x,
  y,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [from, from + 8, to - 8, to], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily,
        fontWeight: 700,
        fontSize: 44,
        color: C.accent,
        textShadow: `0 0 18px ${C.accent}`,
        opacity,
        transform: `translateY(${(1 - opacity) * 8}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

export const DayCounter: React.FC<{ day: number; from: number }> = ({ day, from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - from, fps, config: { damping: 9, stiffness: 180 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        top: BAR + 26,
        fontFamily,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: 3,
        color: C.white,
        opacity: Math.min(1, s * 1.5) * 0.85,
        transform: `scale(${0.6 + s * 0.4})`,
        transformOrigin: "left center",
      }}
    >
      DAY {day}
    </div>
  );
};

// A rep count that pops with squash and stretch, floats up and fades.
export const RepPop: React.FC<{ text: string; at: number; x: number; y: number; big?: boolean }> = ({
  text,
  at,
  x,
  y,
  big,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || frame > at + 30) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 7, stiffness: 260 } });
  const sx = 0.4 + s * 0.6 + (1 - s) * 0.5;
  const sy = 0.4 + s * 0.6 - (1 - s) * 0.2;
  const opacity = interpolate(frame, [at + 20, at + 30], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - (frame - at) * 1.5,
        fontFamily,
        fontWeight: 700,
        fontSize: big ? 110 : 72,
        color: C.white,
        opacity,
        transform: `translate(-50%, -50%) scale(${sx}, ${sy})`,
        textShadow: big ? `0 0 24px ${C.warm}` : undefined,
      }}
    >
      {text}
    </div>
  );
};

// Speed lines streaming past, for big moves.
export const SpeedLines: React.FC<{ from: number; to: number; cx: number; cy: number }> = ({ from, to, cx, cy }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  const fade = interpolate(frame, [from, from + 3, to - 3, to], [0, 1, 1, 0]);
  return (
    <g opacity={fade * 0.8}>
      {Array.from({ length: 22 }, (_, i) => {
        const ang = (i / 22) * Math.PI * 2 + i * 0.37;
        const t = ((frame * 0.12 + i * 0.29) % 1);
        const r1 = 260 + t * 520;
        const r2 = r1 + 90 + (i % 3) * 40;
        return (
          <line
            key={i}
            x1={cx + Math.cos(ang) * r1}
            y1={cy + Math.sin(ang) * r1}
            x2={cx + Math.cos(ang) * r2}
            y2={cy + Math.sin(ang) * r2}
            stroke={C.white}
            strokeOpacity={0.5}
            strokeWidth={3}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

export const Flash: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 1, at + 5], [0.9, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < at) return null;
  return <AbsoluteFill style={{ background: C.white, opacity: o }} />;
};
