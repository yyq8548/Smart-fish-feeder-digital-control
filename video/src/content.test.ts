import {describe, expect, it} from "vitest";
import {FPS, HEIGHT, PLANNED_TOTAL_FRAMES, SCENES, WIDTH} from "./content";

describe("approved demo content", () => {
  it("keeps the approved format and duration", () => {
    expect({fps: FPS, width: WIDTH, height: HEIGHT}).toEqual({
      fps: 30,
      width: 1920,
      height: 1080,
    });
    expect(PLANNED_TOTAL_FRAMES / FPS).toBeGreaterThanOrEqual(60);
    expect(PLANNED_TOTAL_FRAMES / FPS).toBeLessThanOrEqual(75);
  });

  it("keeps all seven scenes and the 166-word narration", () => {
    expect(SCENES.map((scene) => scene.id)).toEqual([
      "physical-hook",
      "problem",
      "live-conditions",
      "feed-now",
      "routine-care",
      "engineering-proof",
      "end-card",
    ]);
    const narration = SCENES.map((scene) => scene.narration).join(" ");
    expect(narration.trim().split(/\s+/)).toHaveLength(166);
    expect(
      [...narration].some(
        (character) =>
          character.charCodeAt(0) === 0x2013 ||
          character.charCodeAt(0) === 0x2014,
      ),
    ).toBe(false);
  });
});
