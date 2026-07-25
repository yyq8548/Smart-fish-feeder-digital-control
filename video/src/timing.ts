import type {Caption} from "@remotion/captions";
import {FPS} from "./content.ts";
import type {DemoScene, GeneratedSceneMedia} from "./types.ts";

export const buildSceneTiming = (
  scenes: DemoScene[],
  durationsMs: Record<string, number>,
): GeneratedSceneMedia[] =>
  scenes.map((scene) => ({
    id: scene.id,
    audioPath: `generated/audio/${scene.id}.mp3`,
    durationMs: durationsMs[scene.id],
    frames: Math.max(
      scene.minimumFrames,
      Math.ceil((durationsMs[scene.id] / 1000) * FPS) + 12,
    ),
  }));

export const offsetCaptions = (
  captions: Caption[],
  offsetMs: number,
): Caption[] =>
  captions.map((caption) => ({
    ...caption,
    startMs: caption.startMs + offsetMs,
    endMs: caption.endMs + offsetMs,
  }));
