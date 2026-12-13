import React from "react";
import { useCurrentFrame } from "remotion";
import { Body, Pose } from "./Body";
import { C } from "./theme";

// Natural blinking every few seconds, plus gentle breathing.
const idle = (frame: number, seed = 0) => {
  const cycle = (frame + seed * 37) % 110;
  const blink = cycle < 3 ? [0.5, 1, 0.5][cycle] : 0;
  const breathe = Math.sin((frame + seed * 11) / 14) * 0.012;
  return { blink, breathe };
};

export const Character: React.FC<{
  x: number;
  y: number;
  pose?: Pose;
  scale?: number;
  item?: React.ReactNode;
}> = ({ x, y, pose = {}, scale = 1, item }) => {
  const frame = useCurrentFrame();
  const { blink, breathe } = idle(frame);
  const p: Pose = {
    ...pose,
    blink: Math.max(blink, pose.blink ?? 0),
    squashY: (pose.squashY ?? 1) * (1 + breathe),
    squashX: (pose.squashX ?? 1) * (1 - breathe * 0.6),
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Body pose={p} fill={C.body} face="character" item={item} />
    </g>
  );
};

// The inner voice: same body, pure black, taller, glowing accent outline, slit eyes.
export const Shadow: React.FC<{
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  pose?: Pose;
}> = ({ x, y, scale = 1.3, opacity = 1, pose = {} }) => {
  const frame = useCurrentFrame();
  const { breathe } = idle(frame, 3);
  const glow = 10 + Math.sin(frame / 9) * 3;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={opacity}
      style={{ filter: `drop-shadow(0 0 ${glow}px ${C.accent})` }}
    >
      <Body
        pose={{ ...pose, squashY: 1.08 + breathe * 1.5, squashX: 1 - breathe }}
        fill={C.shadow}
        stroke={C.accent}
        strokeWidth={2.5}
        face="shadow"
        faceColor={C.accent}
      />
    </g>
  );
};
