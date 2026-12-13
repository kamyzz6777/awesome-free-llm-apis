import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, interpolate, staticFile } from "remotion";
import { BUTTON_AT, DAY_AT, JUMPS, SHADOW_AT, TITLE_AT, titleState } from "./story";

// Every sound is generated in code by scripts/make-sfx.mjs.
export type Kit = "default" | "8bit" | "film";

const Sfx: React.FC<{ name: string; at: number; volume?: number; len?: number }> = ({ name, at, volume = 1, len = 60 }) => (
  <Sequence from={at} durationInFrames={len} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

const Bed: React.FC<{ name: string; from: number; to: number; volume: number }> = ({ name, from, to, volume }) => (
  <Sequence from={from} durationInFrames={to - from} layout="none">
    <Audio
      src={staticFile(`sfx/${name}.wav`)}
      loop
      volume={(f) =>
        interpolate(f, [0, 10, to - from - 10, to - from], [0, volume, volume, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  </Sequence>
);

export const SoundTrack: React.FC<{ kit: Kit }> = ({ kit }) => {
  const bit = kit === "8bit";
  const title = titleState(0);
  return (
    <>
      <Sfx name={bit ? "8bit-blip" : "switch"} at={BUTTON_AT} volume={bit ? 0.8 : 1} />
      {bit ? null : <Bed name="hum" from={BUTTON_AT} to={TITLE_AT} volume={0.12} />}
      {kit === "film" ? <Bed name="projector" from={0} to={300} volume={0.18} /> : null}
      <Sfx name={bit ? "8bit-coin" : "pop"} at={DAY_AT} volume={0.5} />
      {JUMPS.map((j, i) => {
        const big = i === 3;
        const land = j.at + j.air;
        return (
          <React.Fragment key={i}>
            <Sfx name={bit ? "8bit-jump" : "whoosh"} at={j.at - 2} volume={big ? 0.6 : 0.5} />
            <Sfx
              name={big ? (bit ? "8bit-hit" : "impact") : bit ? "8bit-land" : "thud"}
              at={land}
              volume={big && bit ? 0.35 : 0.6}
            />
            <Sfx name={bit ? "8bit-coin" : "pop"} at={land + 1} volume={big ? 0.5 : bit ? 0.4 : 0.6} />
          </React.Fragment>
        );
      })}
      <Sfx name={bit ? "8bit-shadow" : "drone"} at={SHADOW_AT} volume={bit ? 0.22 : 0.4} len={TITLE_AT - SHADOW_AT} />
      {title.ticks.map((t, i) => (
        <Sfx key={i} name={bit ? "8bit-blip" : "tick"} at={TITLE_AT + t} volume={0.7} len={5} />
      ))}
      <Sfx name={bit ? "8bit-fanfare" : "shimmer"} at={TITLE_AT + title.underlineAt} volume={0.4} len={40} />
    </>
  );
};
