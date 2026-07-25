import {mkdir, readFile, writeFile} from "node:fs/promises";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import type {GeneratedMediaManifest} from "../src/types.ts";

const SAMPLE_RATE = 48_000;

export const generateAmbient = (
  durationSeconds: number,
  sampleRate: number,
): Float32Array => {
  const frames = Math.ceil(durationSeconds * sampleRate);
  const samples = new Float32Array(frames * 2);
  for (let frame = 0; frame < frames; frame++) {
    const time = frame / sampleRate;
    const slowEnvelope = 0.65 + 0.35 * Math.sin(2 * Math.PI * 0.07 * time);
    const pad =
      Math.sin(2 * Math.PI * 110 * time) * 0.035 +
      Math.sin(2 * Math.PI * 164.81 * time) * 0.024 +
      Math.sin(2 * Math.PI * 220 * time) * 0.014;
    const value = pad * slowEnvelope;
    samples[frame * 2] = value;
    samples[frame * 2 + 1] = value * 0.92;
  }
  return samples;
};

export const encodeStereoWav = (
  samples: Float32Array,
  sampleRate: number,
): Buffer => {
  const output = Buffer.alloc(44 + samples.length * 2);
  output.write("RIFF", 0);
  output.writeUInt32LE(36 + samples.length * 2, 4);
  output.write("WAVE", 8);
  output.write("fmt ", 12);
  output.writeUInt32LE(16, 16);
  output.writeUInt16LE(1, 20);
  output.writeUInt16LE(2, 22);
  output.writeUInt32LE(sampleRate, 24);
  output.writeUInt32LE(sampleRate * 4, 28);
  output.writeUInt16LE(4, 32);
  output.writeUInt16LE(16, 34);
  output.write("data", 36);
  output.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((sample, index) => {
    const clamped = Math.max(-1, Math.min(1, sample));
    output.writeInt16LE(Math.round(clamped * 32767), 44 + index * 2);
  });
  return output;
};

const generateTone = (
  durationSeconds: number,
  sampleRate: number,
  startHz: number,
  endHz = startHz,
): Float32Array => {
  const frames = Math.ceil(durationSeconds * sampleRate);
  const samples = new Float32Array(frames * 2);
  let phase = 0;
  for (let frame = 0; frame < frames; frame++) {
    const progress = frame / Math.max(1, frames - 1);
    const hz = startHz + (endHz - startHz) * progress;
    phase += (2 * Math.PI * hz) / sampleRate;
    const value = Math.sin(phase) * (1 - progress) * 0.18;
    samples[frame * 2] = value;
    samples[frame * 2 + 1] = value;
  }
  return samples;
};

export const generateClick = (sampleRate: number): Float32Array =>
  generateTone(0.08, sampleRate, 880);

export const generateDispatch = (sampleRate: number): Float32Array =>
  generateTone(0.22, sampleRate, 520, 700);

export const generateCompleted = (sampleRate: number): Float32Array => {
  const notes = [523.25, 659.25, 783.99].map((hz) =>
    generateTone(0.15, sampleRate, hz),
  );
  const result = new Float32Array(
    notes.reduce((sum, note) => sum + note.length, 0),
  );
  let offset = 0;
  for (const note of notes) {
    result.set(note, offset);
    offset += note.length;
  }
  return result;
};

export const generateAudioBed = async (): Promise<void> => {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const outputRoot = resolve(scriptDir, "..", "public", "generated", "audio");
  const manifest = JSON.parse(
    await readFile(join(outputRoot, "voiceover-manifest.json"), "utf8"),
  ) as GeneratedMediaManifest;
  await mkdir(outputRoot, {recursive: true});
  const durationSeconds = manifest.totalFrames / manifest.fps + 2;
  const tracks = {
    "ambient.wav": generateAmbient(durationSeconds, SAMPLE_RATE),
    "click.wav": generateClick(SAMPLE_RATE),
    "dispatch.wav": generateDispatch(SAMPLE_RATE),
    "completed.wav": generateCompleted(SAMPLE_RATE),
  };
  await Promise.all(
    Object.entries(tracks).map(([name, samples]) =>
      writeFile(
        join(outputRoot, name),
        encodeStereoWav(samples, SAMPLE_RATE),
      ),
    ),
  );
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await generateAudioBed();
}
