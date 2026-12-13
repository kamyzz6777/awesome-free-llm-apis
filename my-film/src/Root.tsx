import { Composition } from "remotion";
import { TEST_DURATION, TestFilm } from "./films/test/TestFilm";
import { ChalkFilm } from "./films/styles/ChalkStyle";
import { Film30s } from "./films/styles/Film30sStyle";
import { NeonFilm } from "./films/styles/NeonStyle";
import { PaperFilm } from "./films/styles/PaperStyle";
import { PixelFilm } from "./films/styles/PixelStyle";
import { DURATION } from "./films/styles/story";

const video = { fps: 30, width: 1920, height: 1080 };

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="TestFilm" component={TestFilm} durationInFrames={TEST_DURATION} {...video} />
      {/* The same 10-second test in five different animation styles */}
      <Composition id="Style-Pixel" component={PixelFilm} durationInFrames={DURATION} {...video} />
      <Composition id="Style-Paper" component={PaperFilm} durationInFrames={DURATION} {...video} />
      <Composition id="Style-Chalk" component={ChalkFilm} durationInFrames={DURATION} {...video} />
      <Composition id="Style-Neon" component={NeonFilm} durationInFrames={DURATION} {...video} />
      <Composition id="Style-1930s" component={Film30s} durationInFrames={DURATION} {...video} />
    </>
  );
};
