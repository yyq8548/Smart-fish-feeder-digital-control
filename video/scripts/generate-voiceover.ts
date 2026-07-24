import {spawnSync} from "node:child_process";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import {basename, dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import type {Caption} from "@remotion/captions";
import {ALL_FORMATS, BlobSource, Input} from "mediabunny";
import {FPS, SCENES} from "../src/content.ts";
import {buildSceneTiming, offsetCaptions} from "../src/timing.ts";
import type {GeneratedMediaManifest} from "../src/types.ts";
import {parseVttCaptions} from "../src/vtt.ts";

export const buildManifest = (
  durationsMs: Record<string, number>,
  captionsByScene: Record<string, Caption[]>,
): GeneratedMediaManifest => {
  const scenes = buildSceneTiming(SCENES, durationsMs);
  let offsetFrames = 0;
  const captions = scenes.flatMap((scene) => {
    const result = offsetCaptions(
      captionsByScene[scene.id],
      (offsetFrames / FPS) * 1000,
    );
    offsetFrames += scene.frames;
    return result;
  });
  const totalFrames = scenes.reduce((sum, scene) => sum + scene.frames, 0);
  if (totalFrames < 60 * FPS || totalFrames > 75 * FPS) {
    throw new Error(
      `Generated duration ${totalFrames / FPS}s is outside 60-75s`,
    );
  }
  return {fps: FPS, totalFrames, scenes, captions};
};

const measureMp3DurationMs = async (path: string): Promise<number> => {
  const bytes = await readFile(path);
  const file = new File([bytes], basename(path), {type: "audio/mpeg"});
  const input = new Input({
    formats: ALL_FORMATS,
    source: new BlobSource(file),
  });
  return (await input.computeDuration()) * 1000;
};

export const generateVoiceover = async (): Promise<void> => {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const outputRoot = resolve(scriptDir, "..", "public", "generated", "audio");
  await mkdir(outputRoot, {recursive: true});
  const durationsMs: Record<string, number> = {};
  const captionsByScene: Record<string, Caption[]> = {};
  const python = process.platform === "win32" ? "py" : "python3";

  for (const scene of SCENES) {
    const mp3 = join(outputRoot, `${scene.id}.mp3`);
    const vtt = join(outputRoot, `${scene.id}.vtt`);
    const result = spawnSync(
      python,
      [
        "-m",
        "edge_tts",
        "--voice",
        "en-US-GuyNeural",
        "--rate=+0%",
        "--text",
        scene.narration,
        "--write-media",
        mp3,
        "--write-subtitles",
        vtt,
      ],
      {stdio: "inherit"},
    );
    if (result.status !== 0) {
      throw new Error(`Edge TTS failed for scene ${scene.id}`);
    }
    durationsMs[scene.id] = await measureMp3DurationMs(mp3);
    captionsByScene[scene.id] = parseVttCaptions(
      await readFile(vtt, "utf8"),
    );
  }

  const manifest = buildManifest(durationsMs, captionsByScene);
  await writeFile(
    join(outputRoot, "voiceover-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await generateVoiceover();
}
