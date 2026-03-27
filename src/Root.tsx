import { Composition } from "remotion";
import { DicteeProTeaser } from "./DicteeProTeaser";
import { DicteeProAd, EmailScene } from "./AdVideo";
import { DemoVideo } from "./DemoVideo";
import { YoutubeVideo, YOUTUBE_TOTAL_FRAMES } from "./YoutubeVideo";
import { YoutubeVideo2, YOUTUBE2_TOTAL_FRAMES } from "./YoutubeVideo2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DicteeProTeaser"
        component={DicteeProTeaser}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DicteeProAd"
        component={DicteeProAd}
        durationInFrames={330}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EmailScene"
        component={EmailScene}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DemoVideo"
        component={DemoVideo}
        durationInFrames={1410}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="YoutubeVideo"
        component={YoutubeVideo}
        durationInFrames={YOUTUBE_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="YoutubeVideo2"
        component={YoutubeVideo2}
        durationInFrames={YOUTUBE2_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
