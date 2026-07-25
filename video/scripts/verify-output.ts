import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {getVideoMetadata} from "@remotion/renderer";

export type OutputMetadata = {
  codec: string;
  width: number;
  height: number;
  fps: number;
  durationSeconds: number;
};

export const parseProbeResult = (json: string): OutputMetadata => {
  const parsed = JSON.parse(json) as {
    streams: Array<{
      codec_name: string;
      width: number;
      height: number;
      r_frame_rate: string;
    }>;
    format: {duration: string};
  };
  const stream = parsed.streams[0];
  const [numerator, denominator] = stream.r_frame_rate.split("/").map(Number);
  return {
    codec: stream.codec_name,
    width: stream.width,
    height: stream.height,
    fps: numerator / denominator,
    durationSeconds: Number(parsed.format.duration),
  };
};

export const assertOutputMetadata = (metadata: OutputMetadata): void => {
  if (metadata.codec !== "h264") throw new Error("Expected H.264 video");
  if (metadata.width !== 1920 || metadata.height !== 1080) {
    throw new Error("Expected 1920x1080 output");
  }
  if (metadata.fps !== 30) throw new Error("Expected 30 FPS");
  if (metadata.durationSeconds < 60 || metadata.durationSeconds > 75) {
    throw new Error("Expected duration within 60-75 seconds");
  }
};

export const verifyOutput = async (path: string): Promise<OutputMetadata> => {
  const result = await getVideoMetadata(resolve(path));
  const metadata: OutputMetadata = {
    codec: result.codec,
    width: result.width,
    height: result.height,
    fps: result.fps,
    durationSeconds: result.durationInSeconds ?? 0,
  };
  assertOutputMetadata(metadata);
  return metadata;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = process.argv[2];
  if (!path) throw new Error("Provide the rendered MP4 path");
  const metadata = await verifyOutput(path);
  process.stdout.write(`${JSON.stringify(metadata, null, 2)}\n`);
}
