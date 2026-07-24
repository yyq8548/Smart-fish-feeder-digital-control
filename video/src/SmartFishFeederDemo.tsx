import {Audio} from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {CaptionOverlay} from "./components/CaptionOverlay";
import {EndCard} from "./scenes/EndCard";
import {EngineeringProof} from "./scenes/EngineeringProof";
import {FeedNow} from "./scenes/FeedNow";
import {LiveConditions} from "./scenes/LiveConditions";
import {PhysicalHook} from "./scenes/PhysicalHook";
import {ProblemScene} from "./scenes/ProblemScene";
import {RoutineCare} from "./scenes/RoutineCare";
import type {DemoProps, SceneId} from "./types";

const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  "physical-hook": PhysicalHook,
  problem: ProblemScene,
  "live-conditions": LiveConditions,
  "feed-now": FeedNow,
  "routine-care": RoutineCare,
  "engineering-proof": EngineeringProof,
  "end-card": EndCard,
};

const AmbientTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const volume = interpolate(
    frame,
    [Math.max(0, durationInFrames - 45), durationInFrames],
    [0.1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  return (
    <Audio
      src={staticFile("generated/audio/ambient.wav")}
      volume={volume}
    />
  );
};

export const SmartFishFeederDemo: React.FC<DemoProps> = ({manifest}) => {
  const feedSceneIndex = manifest.scenes.findIndex(
    (scene) => scene.id === "feed-now",
  );
  if (feedSceneIndex < 0) {
    throw new Error("Feed Now scene is missing");
  }
  const feedStart = manifest.scenes
    .slice(0, feedSceneIndex)
    .reduce((sum, scene) => sum + scene.frames, 0);
  return (
    <AbsoluteFill>
      <Series>
        {manifest.scenes.map((scene) => {
          const Scene = SCENE_COMPONENTS[scene.id];
          return (
            <Series.Sequence
              key={scene.id}
              durationInFrames={scene.frames}
              name={scene.id}
            >
              <Scene />
              <Audio src={staticFile(scene.audioPath)} />
            </Series.Sequence>
          );
        })}
      </Series>
      <AmbientTrack />
      <Sequence from={feedStart + 2 * manifest.fps}>
        <Audio src={staticFile("generated/audio/click.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={feedStart + 6 * manifest.fps}>
        <Audio
          src={staticFile("generated/audio/dispatch.wav")}
          volume={0.38}
        />
      </Sequence>
      <Sequence from={feedStart + 14 * manifest.fps}>
        <Audio
          src={staticFile("generated/audio/completed.wav")}
          volume={0.42}
        />
      </Sequence>
      <CaptionOverlay manifest={manifest} />
    </AbsoluteFill>
  );
};
