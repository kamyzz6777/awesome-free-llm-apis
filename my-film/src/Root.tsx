import { Composition, Still } from "remotion";
import { ThumbNeverSleep, ThumbNight100, ThumbNoOneLeft } from "./films/rest/Thumbnails";
import { TEST_DURATION, TestFilm } from "./films/test/TestFilm";
import { ChalkFilm } from "./films/styles/ChalkStyle";
import { Film30s } from "./films/styles/Film30sStyle";
import { NeonFilm } from "./films/styles/NeonStyle";
import { PaperFilm } from "./films/styles/PaperStyle";
import { PixelFilm } from "./films/styles/PixelStyle";
import { DURATION } from "./films/styles/story";
import { Rest } from "./films/rest/Rest";
import { DURATION as REST_DURATION } from "./films/rest/timeline";

const video = { fps: 30, width: 1920, height: 1080 };

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Rest" component={Rest} durationInFrames={REST_DURATION} {...video} />
      <Still id="Rest-Thumb-NeverSleep" component={ThumbNeverSleep} width={1280} height={720} />
      <Still id="Rest-Thumb-Night100" component={ThumbNight100} width={1280} height={720} />
      <Still id="Rest-Thumb-NoOneLeft" component={ThumbNoOneLeft} width={1280} height={720} />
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
