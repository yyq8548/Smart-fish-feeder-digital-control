import {mkdtemp, mkdir, readFile, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {describe, expect, it} from "vitest";
import {buildYtDlpArgs, prepareLocalAssets} from "./prepare-assets";

describe("asset preparation", () => {
  it("copies the exact dashboard assets into generated media", async () => {
    const root = await mkdtemp(join(tmpdir(), "feeder-video-root-"));
    const out = await mkdtemp(join(tmpdir(), "feeder-video-out-"));
    await mkdir(join(root, "dashboard", "assets"), {recursive: true});
    await mkdir(join(root, "docs", "images"), {recursive: true});
    await writeFile(join(root, "dashboard", "assets", "aquarium.mp4"), "tank");
    for (const name of [
      "dashboard-landing.png",
      "dashboard-telemetry.png",
      "dashboard-schedule.png",
      "dashboard-controls.png",
    ]) {
      await writeFile(join(root, "docs", "images", name), name);
    }

    await prepareLocalAssets(root, out);

    expect(await readFile(join(out, "aquarium.mp4"), "utf8")).toBe("tank");
    expect(
      await readFile(join(out, "dashboard-controls.png"), "utf8"),
    ).toBe("dashboard-controls.png");
  });

  it("builds a constrained owned-demo download command", () => {
    expect(buildYtDlpArgs("physical-demo.mp4")).toEqual([
      "-m",
      "yt_dlp",
      "--no-playlist",
      "-f",
      "b[ext=mp4]/b",
      "-o",
      "physical-demo.mp4",
      "https://youtu.be/YY09H4AA6kg",
    ]);
  });
});
