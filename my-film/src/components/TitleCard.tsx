import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, fontFamily } from "./theme";

// Use inside a <Sequence>, so frame 0 is the start of the title card.
// Timing scales with `duration` (12 s = 360 frames in a full film).
export const TitleCard: React.FC<{
  word: string;
  line: string;
  accentLine: string;
  duration: number;
}> = ({ word, line, accentLine, duration }) => {
  const frame = useCurrentFrame();
  const u = duration / 360;
  const typeStart = 20 * u;
  const perLetter = Math.max(3, 9 * u);
  const typed = Math.max(0, Math.min(word.length, Math.floor((frame - typeStart) / perLetter) + 1));
  const typeEnd = typeStart + perLetter * word.length;
  const underline = interpolate(frame, [typeEnd + 4, typeEnd + 4 + 40 * u], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineAt = typeEnd + 60 * u;
  const accentAt = lineAt + 50 * u;
  const fade = (at: number) =>
    interpolate(frame, [at, at + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = interpolate(frame, [duration - 40 * u - 8, duration - 4], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Wavy underline, drawn left to right.
  const width = 120 + word.length * 95;
  const pts = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * width;
    const y = 14 + Math.sin(i * 0.55 + frame * 0.15) * 7;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });

  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -40 }}>
        <div style={{ fontFamily, fontWeight: 700, fontSize: 190, color: C.white, letterSpacing: 10, height: 220 }}>
          {word.slice(0, typed)}
          <span style={{ opacity: frame < typeEnd + 20 && Math.floor(frame / 8) % 2 === 0 ? 1 : 0 }}>|</span>
        </div>
        <svg width={width} height={30} style={{ overflow: "visible" }}>
          <defs>
            <clipPath id="ul">
              <rect x={0} y={-10} width={width * underline} height={50} />
            </clipPath>
          </defs>
          <path
            d={`M ${pts.join(" L ")}`}
            stroke={C.accent}
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
            clipPath="url(#ul)"
            style={{ filter: `drop-shadow(0 0 10px ${C.accent})` }}
          />
        </svg>
        <div style={{ fontFamily, fontSize: 44, color: C.white, marginTop: 60, opacity: fade(lineAt) }}>{line}</div>
        <div style={{ fontFamily, fontWeight: 700, fontSize: 36, color: C.accent, marginTop: 18, opacity: fade(accentAt) }}>
          {accentLine}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const titleCardCues = (word: string, duration: number) => {
  const u = duration / 360;
  const typeStart = 20 * u;
  const perLetter = Math.max(3, 9 * u);
  const ticks = Array.from({ length: word.length }, (_, i) => Math.round(typeStart + perLetter * i));
  const typeEnd = typeStart + perLetter * word.length;
  return { ticks, underline: Math.round(typeEnd + 4) };
};
