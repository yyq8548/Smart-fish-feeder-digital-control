import {Composition, staticFile} from "remotion";
import type {CalculateMetadataFunction} from "remotion";
import {FPS, HEIGHT, PLANNED_TOTAL_FRAMES, SCENES, WIDTH} from "./content";
import {SmartFishFeederDemo} from "./SmartFishFeederDemo";
import type {DemoProps, GeneratedMediaManifest} from "./types";

const fallbackManifest: GeneratedMediaManifest = {
  fps: FPS,
  totalFrames: PLANNED_TOTAL_FRAMES,
  scenes: SCENES.map((scene) => ({
    id: scene.id,
    audioPath: `generated/audio/${scene.id}.mp3`,
    durationMs: (scene.minimumFrames / FPS) * 1000,
    frames: scene.minimumFrames,
  })),
  captions: [],
};

const calculateMetadata: CalculateMetadataFunction<DemoProps> = async () => {
  const response = await fetch(
    staticFile("generated/audio/voiceover-manifest.json"),
  );
  if (!response.ok) {
    throw new Error("Voiceover manifest could not be loaded");
  }
  const manifest = (await response.json()) as GeneratedMediaManifest;
  return {
    durationInFrames: manifest.totalFrames,
    width: WIDTH,
    height: HEIGHT,
    fps: FPS,
    props: {manifest},
    defaultCodec: "h264",
    defaultOutName: "smart-fish-feeder-demo.mp4",
  };
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="SmartFishFeederDemo"
    component={SmartFishFeederDemo}
    durationInFrames={PLANNED_TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{manifest: fallbackManifest}}
    calculateMetadata={calculateMetadata}
  />
);
