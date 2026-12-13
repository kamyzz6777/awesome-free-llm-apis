import React from "react";
import { C } from "./theme";

// One body shape shared by the character and the shadow, so they always match.
// Local coordinates: feet at (0, 0), up is negative y. The character faces right.

export type Pose = {
  squashX?: number; // > 1 wider
  squashY?: number; // > 1 taller
  knee?: number; // 0 straight legs, 1 deep crouch
  armRaise?: number; // 0 arms down, 1 arms up
  browAngle?: number; // > 0 determined/angry (inner ends down), < 0 worried (inner ends up)
  browLift?: number; // px, raise both brows
  mouth?: number; // > 0 smile, < 0 frown
  mouthOpen?: number; // 0..1 small "o"
  blink?: number; // 0 open, 1 closed
  lookX?: number; // px, shift the face
};

const limb = (x1: number, y1: number, x2: number, y2: number, bend: number) => {
  const mx = (x1 + x2) / 2 + bend;
  const my = (y1 + y2) / 2;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
};

export const Body: React.FC<{
  pose: Pose;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  face: "character" | "shadow";
  faceColor?: string;
  item?: React.ReactNode;
}> = ({ pose, fill, stroke, strokeWidth = 0, face, faceColor = C.face, item }) => {
  const {
    squashX = 1,
    squashY = 1,
    knee = 0,
    armRaise = 0,
    browAngle = 0,
    browLift = 0,
    mouth = 0,
    mouthOpen = 0,
    blink = 0,
    lookX = 10,
  } = pose;

  const hipY = -110 + knee * 40;
  const bodyShift = knee * 40;
  const limbW = 15;
  const outline = stroke ? { stroke, strokeWidth: limbW + strokeWidth * 2 } : null;

  const legs = [
    limb(-14, hipY, -24, 0, 18 + knee * 40),
    limb(14, hipY, 26, 0, 18 + knee * 40),
  ];
  const shoulderY = -180 + bodyShift;
  const handY = -95 + bodyShift - armRaise * 190;
  const arms = [
    limb(-30, shoulderY, -58 - armRaise * 10, handY, -18 + armRaise * 30),
    limb(30, shoulderY, 62 + armRaise * 10, handY, 18 - armRaise * 30),
  ];

  const headY = -252 + bodyShift;
  const ex = lookX;
  const eyeY = headY - 4;
  const b = browAngle * 7;

  const limbs = (props: React.SVGProps<SVGPathElement>) => (
    <>
      {[...legs, ...arms].map((d, i) => (
        <path key={i} d={d} fill="none" strokeLinecap="round" {...props} />
      ))}
    </>
  );

  return (
    <g transform={`scale(${squashX} ${squashY})`}>
      {/* Outline pass (shadow only): drawn underneath, slightly bigger */}
      {outline ? (
        <g>
          {limbs({ stroke: outline.stroke, strokeWidth: outline.strokeWidth })}
          <ellipse cx={0} cy={-150 + bodyShift} rx={38 + strokeWidth} ry={52 + strokeWidth} fill={stroke} />
          <circle cx={0} cy={headY} r={74 + strokeWidth} fill={stroke} />
        </g>
      ) : null}
      {limbs({ stroke: fill, strokeWidth: limbW })}
      <ellipse cx={0} cy={-150 + bodyShift} rx={38} ry={52} fill={fill} />
      <circle cx={0} cy={headY} r={74} fill={fill} />
      {item}
      {face === "character" ? (
        <g stroke={faceColor} strokeLinecap="round" fill={faceColor}>
          {/* Eyes */}
          <ellipse cx={ex - 22} cy={eyeY} rx={7} ry={Math.max(0.8, 7 * (1 - blink))} stroke="none" />
          <ellipse cx={ex + 24} cy={eyeY} rx={7} ry={Math.max(0.8, 7 * (1 - blink))} stroke="none" />
          {/* Eyebrows: inner ends move with browAngle */}
          <line x1={ex - 38} y1={eyeY - 24 - browLift - b * 0.3} x2={ex - 10} y2={eyeY - 24 - browLift + b} strokeWidth={6} />
          <line x1={ex + 12} y1={eyeY - 24 - browLift + b} x2={ex + 40} y2={eyeY - 24 - browLift - b * 0.3} strokeWidth={6} />
          {/* Mouth */}
          {mouthOpen > 0.05 ? (
            <ellipse cx={ex + 2} cy={headY + 38} rx={8 + mouthOpen * 4} ry={4 + mouthOpen * 9} stroke="none" />
          ) : (
            <path d={`M ${ex - 14} ${headY + 38} Q ${ex + 2} ${headY + 38 + mouth * 10} ${ex + 18} ${headY + 38}`} fill="none" strokeWidth={6} />
          )}
        </g>
      ) : (
        <g fill={faceColor} style={{ filter: `drop-shadow(0 0 8px ${faceColor})` }}>
          {/* Slit eyes */}
          <path d={`M ${ex - 40} ${eyeY - 6} L ${ex - 6} ${eyeY + 2} L ${ex - 38} ${eyeY + 4} Z`} />
          <path d={`M ${ex + 44} ${eyeY - 6} L ${ex + 10} ${eyeY + 2} L ${ex + 42} ${eyeY + 4} Z`} />
        </g>
      )}
    </g>
  );
};
