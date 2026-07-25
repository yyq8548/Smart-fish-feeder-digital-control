import {describe, expect, it} from "vitest";
import {encodeStereoWav, generateAmbient} from "./generate-audio-bed";

describe("generated audio", () => {
  it("writes a valid 48 kHz stereo PCM WAV header", () => {
    const wav = encodeStereoWav(new Float32Array(48_000 * 2), 48_000);
    expect(wav.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(wav.subarray(8, 12).toString("ascii")).toBe("WAVE");
    expect(wav.readUInt16LE(22)).toBe(2);
    expect(wav.readUInt32LE(24)).toBe(48_000);
  });

  it("generates exactly the requested stereo sample count", () => {
    expect(generateAmbient(2, 48_000)).toHaveLength(2 * 48_000 * 2);
  });
});
