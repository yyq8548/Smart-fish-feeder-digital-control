import type {DemoScene} from "./types.ts";

export const FPS = 30 as const;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const SCENES: DemoScene[] = [
  {
    id: "physical-hook",
    minimumFrames: 6 * FPS,
    narration: "Liquid reef food is tricky to automate.",
  },
  {
    id: "problem",
    minimumFrames: 10 * FPS,
    narration:
      "It needs to stay cold, but it still has to reach the tank when nobody is home. The pump line also has to be cleared afterward.",
  },
  {
    id: "live-conditions",
    minimumFrames: 12 * FPS,
    narration:
      "I built an ESP32 feeder and the web control board behind it. From one screen, I can check the reservoir temperature, see whether the pump is idle, and set the next feeding time.",
  },
  {
    id: "feed-now",
    minimumFrames: 22 * FPS,
    narration:
      "When I select Feed Now, FastAPI stores a short-lived command. MQTT delivers a signed request to the ESP32. The device checks the signature and command order before it moves the pump. It dispenses food, reverses to clean the tube, then signs and returns the result.",
  },
  {
    id: "routine-care",
    minimumFrames: 7 * FPS,
    narration:
      "The dashboard waits for that result. An accepted request is not the same as a completed feeding.",
  },
  {
    id: "engineering-proof",
    minimumFrames: 9 * FPS,
    narration:
      "The platform runs on a public VPS and has monitoring, replay protection, and automated tests across the API, dashboard, and virtual hardware.",
  },
  {
    id: "end-card",
    minimumFrames: 6 * FPS,
    narration:
      "My original feeder is still in service. I also built ten more for other reef hobbyists.",
  },
];

export const PLANNED_TOTAL_FRAMES = SCENES.reduce(
  (sum, scene) => sum + scene.minimumFrames,
  0,
);
