import type {Caption} from "@remotion/captions";

export type SceneId =
  | "physical-hook"
  | "problem"
  | "live-conditions"
  | "feed-now"
  | "routine-care"
  | "engineering-proof"
  | "end-card";

export type DemoScene = {
  id: SceneId;
  minimumFrames: number;
  narration: string;
};

export type GeneratedSceneMedia = {
  id: SceneId;
  audioPath: string;
  durationMs: number;
  frames: number;
};

export type GeneratedMediaManifest = {
  fps: 30;
  totalFrames: number;
  scenes: GeneratedSceneMedia[];
  captions: Caption[];
};

export type DemoProps = {
  manifest: GeneratedMediaManifest;
};
