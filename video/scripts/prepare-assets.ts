import {spawnSync} from "node:child_process";
import {copyFile, mkdir, stat} from "node:fs/promises";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const DASHBOARD_IMAGES = [
  "dashboard-landing.png",
  "dashboard-telemetry.png",
  "dashboard-schedule.png",
  "dashboard-controls.png",
] as const;

export const buildYtDlpArgs = (destination: string): string[] => [
  "-m",
  "yt_dlp",
  "--no-playlist",
  "-f",
  "b[ext=mp4]/b",
  "-o",
  destination,
  "https://youtu.be/YY09H4AA6kg",
];

export const prepareLocalAssets = async (
  repoRoot: string,
  outputRoot: string,
): Promise<void> => {
  await mkdir(outputRoot, {recursive: true});
  await copyFile(
    join(repoRoot, "dashboard", "assets", "aquarium.mp4"),
    join(outputRoot, "aquarium.mp4"),
  );
  await Promise.all(
    DASHBOARD_IMAGES.map((name) =>
      copyFile(
        join(repoRoot, "docs", "images", name),
        join(outputRoot, name),
      ),
    ),
  );
};

export const prepareAssets = async (): Promise<void> => {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const videoRoot = resolve(scriptDir, "..");
  const repoRoot = resolve(videoRoot, "..");
  const outputRoot = join(videoRoot, "public", "generated", "media");
  await prepareLocalAssets(repoRoot, outputRoot);
  const physicalDemo = join(outputRoot, "physical-demo.mp4");
  try {
    await stat(physicalDemo);
  } catch {
    const command = process.platform === "win32" ? "py" : "python3";
    const result = spawnSync(command, buildYtDlpArgs(physicalDemo), {
      stdio: "inherit",
    });
    if (result.status !== 0) {
      throw new Error(
        "Owned physical demo download failed. Supply a local physical-demo.mp4 before continuing.",
      );
    }
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await prepareAssets();
}
