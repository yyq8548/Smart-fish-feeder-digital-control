import {describe, expect, it} from "vitest";
import {SCENES} from "../src/content";
import {buildManifest} from "./generate-voiceover";

describe("voiceover manifest", () => {
  it("keeps scene order and produces an accepted duration", () => {
    const durations = Object.fromEntries(
      SCENES.map((scene) => [scene.id, 1000]),
    );
    const captions = Object.fromEntries(
      SCENES.map((scene) => [
        scene.id,
        [
          {
            text: scene.narration,
            startMs: 0,
            endMs: 900,
            timestampMs: null,
            confidence: null,
          },
        ],
      ]),
    );
    const manifest = buildManifest(durations, captions);
    expect(manifest.fps).toBe(30);
    expect(manifest.scenes.map((scene) => scene.id)).toEqual(
      SCENES.map((scene) => scene.id),
    );
    expect(manifest.totalFrames / 30).toBeGreaterThanOrEqual(60);
    expect(manifest.totalFrames / 30).toBeLessThanOrEqual(75);
  });
});
