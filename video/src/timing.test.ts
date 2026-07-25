import {describe, expect, it} from "vitest";
import {SCENES} from "./content";
import {buildSceneTiming, offsetCaptions} from "./timing";

describe("dynamic video timing", () => {
  it("uses the larger of planned duration and audio duration plus padding", () => {
    const durations = Object.fromEntries(
      SCENES.map((scene) => [scene.id, 1000]),
    );
    durations["physical-hook"] = 7000;
    const timing = buildSceneTiming(SCENES, durations);
    expect(timing[0].frames).toBe(7 * 30 + 12);
    expect(timing[1].frames).toBe(SCENES[1].minimumFrames);
  });

  it("offsets per-scene captions into the global timeline", () => {
    expect(
      offsetCaptions(
        [
          {
            text: "Completed",
            startMs: 100,
            endMs: 600,
            timestampMs: null,
            confidence: null,
          },
        ],
        5000,
      ),
    ).toEqual([
      {
        text: "Completed",
        startMs: 5100,
        endMs: 5600,
        timestampMs: null,
        confidence: null,
      },
    ]);
  });
});
