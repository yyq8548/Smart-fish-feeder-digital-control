import {describe, expect, it} from "vitest";
import {assertOutputMetadata, parseProbeResult} from "./verify-output";

describe("rendered video metadata", () => {
  it("accepts the required MP4 profile", () => {
    const metadata = parseProbeResult(
      JSON.stringify({
        streams: [
          {
            codec_name: "h264",
            width: 1920,
            height: 1080,
            r_frame_rate: "30/1",
          },
        ],
        format: {duration: "68.2"},
      }),
    );
    expect(() => assertOutputMetadata(metadata)).not.toThrow();
  });

  it("rejects a video outside the duration range", () => {
    const metadata = {
      codec: "h264",
      width: 1920,
      height: 1080,
      fps: 30,
      durationSeconds: 76,
    };
    expect(() => assertOutputMetadata(metadata)).toThrow(/60-75/);
  });
});
