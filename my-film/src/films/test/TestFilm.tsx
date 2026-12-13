import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Character, Shadow } from "../../components/Characters";
import { Pose } from "../../components/Body";
import {
  DayCounter,
  Flash,
  Floor,
  Glow,
  Letterbox,
  Narrator,
  RepPop,
  ShadowLine,
  SpeedLines,
  TableLamp,
  lampBulb,
} from "../../components/Scene";
import { TitleCard, titleCardCues } from "../../components/TitleCard";
import { C, FLOOR_Y, H, W, rectPts, wobblyPath } from "../../components/theme";

// 10-second test film: 300 frames at 30 fps.
export const TEST_DURATION = 300;

const CUT_WIDE = 36; // hard cut from the close-up to the wide shot
const TITLE_AT = 195; // title card starts (shortened to 3.5 s for this test)
const TITLE_LEN = TEST_DURATION - TITLE_AT;
const SHADOW_AT = 128;
const IMPACT = 182;

type Jump = { at: number; air: number; height: number };
const JUMPS: Jump[] = [
  { at: 62, air: 14, height: 120 },
  { at: 88, air: 14, height: 120 },
  { at: 114, air: 14, height: 120 },
  { at: 164, air: 18, height: 260 }, // the big one
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Squash and stretch through anticipation, flight and landing.
const jumpState = (f: number): { y: number; pose: Pose } => {
  for (const j of JUMPS) {
    const land = j.at + j.air;
    if (f >= j.at - 6 && f < j.at) {
      const k = interpolate(f, [j.at - 6, j.at], [0, 1], clamp);
      return { y: 0, pose: { knee: 0.7 * k, squashY: 1 - 0.15 * k, squashX: 1 + 0.12 * k, armRaise: -0.1 } };
    }
    if (f >= j.at && f < land) {
      const p = (f - j.at) / j.air;
      const stretch = interpolate(p, [0, 0.4, 1], [1.18, 1, 1.06]);
      return {
        y: -j.height * 4 * p * (1 - p),
        pose: { knee: 0.1, squashY: stretch, squashX: 2 - stretch, armRaise: 0.9 },
      };
    }
    if (f >= land && f < land + 8) {
      const k = interpolate(f, [land, land + 8], [1, 0], clamp);
      return { y: 0, pose: { knee: 0.5 * k, squashY: 1 - 0.2 * k, squashX: 1 + 0.18 * k } };
    }
  }
  return { y: 0, pose: {} };
};

const CloseUpButton: React.FC = () => {
  const frame = useCurrentFrame();
  const pressed = frame >= 18 && frame < 24 ? 12 : 0;
  const on = interpolate(frame, [18, 26], [0, 1], clamp);
  const o = { stroke: C.line, strokeWidth: 3, strokeLinejoin: "round" as const };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={W} height={H}>
        <Glow id="cu" x={960} y={-80} r={1100} color={C.warm} intensity={on} />
        {/* the lamp's big base, seen close */}
        <path d={wobblyPath(rectPts(560, 640, 800, 260, 6), frame, 10, 2.4)} fill={C.propFill} {...o} />
        <path d={wobblyPath(rectPts(900, 120, 120, 520, 3), frame, 11, 2.4)} fill={C.propFill2} {...o} />
        {/* the button */}
        <path d={wobblyPath(rectPts(820, 590 + pressed, 120, 50, 3), frame, 12, 2.4)} fill={on > 0.5 ? C.warm : C.propFill2} {...o} />
      </svg>
    </AbsoluteFill>
  );
};

const Wide: React.FC = () => {
  const frame = useCurrentFrame();
  const lampX = 420;
  const bulb = lampBulb(lampX);
  const charX = 1120;
  const shadowX = 870;
  const { y: jumpY, pose: jumpPose } = jumpState(frame);

  // Feelings: content → worried when the shadow appears → determined.
  const worried = interpolate(frame, [SHADOW_AT + 4, SHADOW_AT + 12, 150, 158], [0, 1, 1, 0], clamp);
  const determined = interpolate(frame, [152, 160], [0, 1], clamp);
  const pose: Pose = {
    ...jumpPose,
    browAngle: 0.3 - worried * 1.5 + determined * 1.1,
    browLift: worried * 6,
    mouth: 0.4 - worried * 1.0 - determined * 0.4,
    mouthOpen: frame >= IMPACT && frame < IMPACT + 10 ? 0.6 : 0,
    lookX: 10 - worried * 26,
  };

  const shadowIn = interpolate(frame, [SHADOW_AT, SHADOW_AT + 12], [0, 1], clamp);
  const shadowScale =
    interpolate(frame, [SHADOW_AT, 158], [1.25, 1.45], clamp) - interpolate(frame, [IMPACT, IMPACT + 12], [0, 0.25], clamp);
  const push = interpolate(frame, [SHADOW_AT, TITLE_AT], [1, 1.1], clamp);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${charX}px ${FLOOR_Y - 200}px` }}>
        <svg width={W} height={H}>
          <Glow id="lamp" x={bulb.x} y={bulb.y} r={1050} color={C.warm} intensity={1} />
          <Floor />
          <TableLamp x={lampX} on={1} />
          {shadowIn > 0 ? <Shadow x={shadowX} y={FLOOR_Y} scale={shadowScale} opacity={shadowIn} /> : null}
          <SpeedLines from={164} to={IMPACT} cx={charX} cy={FLOOR_Y - 330} />
          <Character x={charX} y={FLOOR_Y + jumpY} pose={pose} />
        </svg>
        {JUMPS.map((j, i) => (
          <RepPop
            key={i}
            text={i === 3 ? "4!" : String(i + 1)}
            at={j.at + j.air}
            x={charX + 190}
            y={FLOOR_Y - 380}
            big={i === 3}
          />
        ))}
        <ShadowLine text="That's all?" from={140} to={186} x={520} y={330} />
      </AbsoluteFill>
      <Flash at={IMPACT} />
      <DayCounter day={1} from={CUT_WIDE + 4} />
      <Narrator text="Day one. Just three jumps." from={CUT_WIDE + 8} to={108} />
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ name: string; at: number; volume?: number; len?: number }> = ({ name, at, volume = 1, len = 60 }) => (
  <Sequence from={at} durationInFrames={len} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

export const TestFilm: React.FC = () => {
  const cues = titleCardCues("JUMP", TITLE_LEN);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* The wide shot runs on the film's clock; the close-up covers it until the hard cut. */}
      <Sequence durationInFrames={TITLE_AT}>
        <Wide />
      </Sequence>
      <Sequence durationInFrames={CUT_WIDE}>
        <CloseUpButton />
      </Sequence>
      <Sequence from={TITLE_AT}>
        <TitleCard word="JUMP" line="Every story starts with one jump." accentLine="Again tomorrow." duration={TITLE_LEN} />
      </Sequence>
      <Letterbox />

      {/* Sound effects, all generated in code by scripts/make-sfx.mjs */}
      <Sfx name="switch" at={18} />
      <Sequence from={18} durationInFrames={TITLE_AT - 18} layout="none">
        <Audio
          src={staticFile("sfx/hum.wav")}
          volume={(f) => interpolate(f, [0, 10, TITLE_AT - 18 - 10, TITLE_AT - 18], [0, 0.12, 0.12, 0], clamp)}
        />
      </Sequence>
      <Sfx name="pop" at={CUT_WIDE + 4} volume={0.5} />
      {JUMPS.map((j, i) => (
        <React.Fragment key={i}>
          <Sfx name="whoosh" at={j.at - 2} volume={i === 3 ? 0.6 : 0.5} />
          {i === 3 ? (
            <Sfx name="impact" at={j.at + j.air} volume={0.6} />
          ) : (
            <Sfx name="thud" at={j.at + j.air} volume={0.6} />
          )}
          <Sfx name="pop" at={j.at + j.air + 1} volume={i === 3 ? 0.5 : 0.6} />
        </React.Fragment>
      ))}
      <Sfx name="drone" at={SHADOW_AT} volume={0.4} len={TITLE_AT - SHADOW_AT} />
      {cues.ticks.map((t, i) => (
        <Sfx key={i} name="tick" at={TITLE_AT + t} volume={0.7} len={5} />
      ))}
      <Sfx name="shimmer" at={TITLE_AT + cues.underline} volume={0.45} len={40} />
    </AbsoluteFill>
  );
};
