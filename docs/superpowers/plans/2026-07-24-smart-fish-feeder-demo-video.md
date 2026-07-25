# Smart Fish Feeder Demo Video Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and render a 60 to 75 second Remotion portfolio film that demonstrates the Smart Fish Feeder dashboard, a real physical feeder, and the verified Feed Now command lifecycle.

**Architecture:** A separate `video/` project owns all video code and generated media. Asset, voiceover, caption, and sound scripts produce ignored files under `video/public/generated/`; Remotion scenes consume a typed manifest and render a 1920 by 1080 H.264 MP4. Existing dashboard, backend, firmware, URLs, and production behavior remain unchanged.

**Tech Stack:** Remotion 4.0.499, React 19.2.8, TypeScript 5.9.3, Vitest 4.1.10, Mediabunny 1.51.0, Microsoft Edge TTS 7.2.8, yt-dlp 2026.7.4, pnpm, Python

## Global Constraints

- Render 1920 by 1080 at 30 FPS.
- Final duration must be between 60 and 75 seconds.
- Use H.264 video and AAC audio in an MP4 container.
- Use a calm American male Microsoft Edge TTS voice.
- Burn readable English captions into the video.
- Use the approved 166-word voiceover without em dashes or en dashes.
- Use the existing off-white, near-black, fluorescent green, and teal brand colors.
- Open with real physical-feeder footage and reuse a brief physical-device shot during Feed Now.
- Make Feed Now visibly progress through Pending, Claimed, and Completed.
- Keep one clear visual focal point per shot.
- Do not change production dashboard, backend, firmware, URLs, or deployment behavior.
- Do not expose production credentials, customer data, API tokens, or private device identifiers.
- Do not commit generated audio, copied media, downloaded footage, stills, or rendered MP4 files.

---

## File map

Create or modify these files:

```text
.gitignore                                      Ignore generated video media and renders
video/package.json                              Video scripts and pinned Node dependencies
video/pnpm-lock.yaml                            Reproducible Node dependency graph
video/requirements.txt                          Pinned Edge TTS and yt-dlp versions
video/tsconfig.json                              TypeScript settings
video/vitest.config.ts                          Test discovery
video/remotion.config.ts                        H.264 render defaults
video/src/index.ts                              Remotion entry point
video/src/Root.tsx                              Composition registration and metadata loading
video/src/content.ts                            Approved narration and planned scene timing
video/src/content.test.ts                       Copy and timing constraints
video/src/types.ts                              Shared scene and generated-manifest types
video/src/theme.ts                              Brand tokens and safe-area constants
video/src/timing.ts                             Scene-frame and global-offset calculations
video/src/timing.test.ts                        Timing behavior
video/src/vtt.ts                                Edge TTS WebVTT parser
video/src/vtt.test.ts                           Caption parsing
video/src/captions.ts                           Caption grouping and rendering data
video/src/captions.test.ts                      Caption offset and phrase-page behavior
video/src/command-status.ts                     Feed Now state machine for animation
video/src/command-status.test.ts                Pending, Claimed, Completed boundaries
video/src/SmartFishFeederDemo.tsx                Scene assembly and audio tracks
video/src/components/Stage.tsx                  Safe-area frame
video/src/components/ScreenshotCard.tsx         Dashboard crop presentation
video/src/components/CaptionOverlay.tsx         Burned-in phrase captions
video/src/components/CommandStatus.tsx           Animated command state rail
video/src/scenes/PhysicalHook.tsx                Real-device opening
video/src/scenes/ProblemScene.tsx                 Aquarium problem statement
video/src/scenes/LiveConditions.tsx              Temperature and pump monitoring
video/src/scenes/FeedNow.tsx                     Main closed-loop control sequence
video/src/scenes/RoutineCare.tsx                 Scheduling and alerts
video/src/scenes/EngineeringProof.tsx             Signed command flow and reliability proof
video/src/scenes/EndCard.tsx                      Website and GitHub close
video/scripts/prepare-assets.ts                  Copy local media and download owned demo
video/scripts/prepare-assets.test.ts             Asset preparation behavior
video/scripts/generate-voiceover.ts              Edge TTS, VTT parsing, media manifest
video/scripts/generate-voiceover.test.ts         Manifest construction
video/scripts/generate-audio-bed.ts               Original ambient bed and UI sounds
video/scripts/generate-audio-bed.test.ts          WAV header and duration checks
video/scripts/verify-output.ts                    FFprobe result validation
video/scripts/verify-output.test.ts               Codec, size, FPS, and duration checks
video/README.md                                  Reproduction and preview commands
```

## Shared interfaces

Use these exact interfaces across tasks:

```ts
export type SceneId =
  | "physical-hook"
  | "problem"
  | "live-conditions"
  | "feed-now"
  | "routine-care"
  | "engineering-proof"
  | "end-card";

export type DemoScene = {
  id: SceneId;
  minimumFrames: number;
  narration: string;
};

export type GeneratedSceneMedia = {
  id: SceneId;
  audioPath: string;
  durationMs: number;
  frames: number;
};

export type GeneratedMediaManifest = {
  fps: 30;
  totalFrames: number;
  scenes: GeneratedSceneMedia[];
  captions: import("@remotion/captions").Caption[];
};

export type DemoProps = {
  manifest: GeneratedMediaManifest;
};
```

---

### Task 1: Scaffold Remotion and lock the approved content model

**Files:**
- Modify: `.gitignore`
- Create: `video/package.json`
- Create: `video/pnpm-lock.yaml`
- Create: `video/requirements.txt`
- Create: `video/tsconfig.json`
- Create: `video/vitest.config.ts`
- Create: `video/remotion.config.ts`
- Create: `video/src/index.ts`
- Create: `video/src/types.ts`
- Create: `video/src/content.ts`
- Test: `video/src/content.test.ts`

**Interfaces:**
- Produces: `FPS`, `WIDTH`, `HEIGHT`, `SCENES`, `PLANNED_TOTAL_FRAMES`, `SceneId`, `DemoScene`, `GeneratedMediaManifest`, and `DemoProps`.
- Consumes: approved 166-word narration and seven-scene design specification.

- [ ] **Step 1: Scaffold the blank Remotion project**

Run from the repository root:

```powershell
& 'C:\Program Files\nodejs\npx.cmd' create-video@latest --yes --blank --no-tailwind video
Set-Location video
Remove-Item package-lock.json -ErrorAction SilentlyContinue
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' add `
  remotion@4.0.499 `
  react@19.2.8 `
  react-dom@19.2.8 `
  '@remotion/media@4.0.499' `
  '@remotion/captions@4.0.499' `
  mediabunny@1.51.0
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' add -D `
  '@remotion/cli@4.0.499' `
  '@types/node@26.1.1' `
  '@types/react@19.2.17' `
  typescript@5.9.3 `
  vitest@4.1.10
```

Expected: `video/package.json` and `video/pnpm-lock.yaml` exist and all Remotion packages use version `4.0.499`.

- [ ] **Step 2: Add ignored generated directories and Python tools**

Append to `.gitignore`:

```gitignore
video/public/generated/
video/out/
video/stills/
```

Create `video/requirements.txt`:

```text
edge-tts==7.2.8
yt-dlp==2026.7.4
```

Add these scripts to `video/package.json`:

```json
{
  "scripts": {
    "assets": "node --strip-types scripts/prepare-assets.ts",
    "audio": "node --strip-types scripts/generate-audio-bed.ts",
    "voiceover": "node --strip-types scripts/generate-voiceover.ts",
    "studio": "remotion studio src/index.ts",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "render": "remotion render src/index.ts SmartFishFeederDemo out/smart-fish-feeder-demo.mp4 --codec=h264 --audio-codec=aac --crf=18",
    "verify:output": "node --strip-types scripts/verify-output.ts out/smart-fish-feeder-demo.mp4"
  }
}
```

- [ ] **Step 3: Write the failing content test**

Create `video/src/content.test.ts`:

```ts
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
```

- [ ] **Step 4: Run the content test and verify RED**

Run:

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- src/content.test.ts
```

Expected: FAIL because `./content` does not exist.

- [ ] **Step 5: Implement the content model**

Create `video/src/types.ts` with the shared interfaces defined above.

Create `video/src/content.ts`:

```ts
import type {DemoScene} from "./types";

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
```

- [ ] **Step 6: Run tests and type checking**

Run:

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' typecheck
```

Expected: content tests PASS and TypeScript exits `0`.

- [ ] **Step 7: Commit**

```powershell
git add .gitignore video
git commit -m "Scaffold Smart Fish Feeder video"
```

---

### Task 2: Prepare owned media reproducibly

**Files:**
- Create: `video/scripts/prepare-assets.ts`
- Test: `video/scripts/prepare-assets.test.ts`

**Interfaces:**
- Produces: `prepareLocalAssets(repoRoot, outputRoot)`, `buildYtDlpArgs(destination)`, and `prepareAssets(options)`.
- Produces generated files under `video/public/generated/media/`.
- Consumes: repository screenshots, aquarium video, and `https://youtu.be/YY09H4AA6kg`.

- [ ] **Step 1: Write failing asset-preparation tests**

Create `video/scripts/prepare-assets.test.ts`:

```ts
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
```

- [ ] **Step 2: Run tests and verify RED**

Run:

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- scripts/prepare-assets.test.ts
```

Expected: FAIL because `prepare-assets.ts` does not exist.

- [ ] **Step 3: Implement local copying and owned-demo download**

Create `video/scripts/prepare-assets.ts` with:

```ts
import {copyFile, mkdir, stat} from "node:fs/promises";
import {spawnSync} from "node:child_process";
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
```

- [ ] **Step 4: Run tests**

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- scripts/prepare-assets.test.ts
```

Expected: both tests PASS.

- [ ] **Step 5: Install Python media tools and generate assets**

Run from repository root:

```powershell
py -m pip install -r video/requirements.txt
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' assets
Get-ChildItem public/generated/media
```

Expected: aquarium video, four dashboard images, and `physical-demo.mp4` exist.

- [ ] **Step 6: Inspect the approved opening range**

Run:

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' exec remotion ffmpeg `
  -ss 00:00:01 `
  -i public/generated/media/physical-demo.mp4 `
  -frames:v 1 `
  public/generated/media/physical-demo-check.png
```

Open `video/public/generated/media/physical-demo-check.png`. It must visibly show the feeder or its pump setup. If it does not, stop and request the local source video rather than substituting other footage.

- [ ] **Step 7: Commit**

```powershell
git add video/scripts
git commit -m "Add reproducible demo video assets"
```

---

### Task 3: Generate voiceover, captions, and dynamic timing

**Files:**
- Create: `video/src/vtt.ts`
- Test: `video/src/vtt.test.ts`
- Create: `video/src/timing.ts`
- Test: `video/src/timing.test.ts`
- Create: `video/scripts/generate-voiceover.ts`
- Test: `video/scripts/generate-voiceover.test.ts`

**Interfaces:**
- Produces: `parseVttCaptions(vtt): Caption[]`, `buildSceneTiming(scenes, durationsMs): GeneratedSceneMedia[]`, `offsetCaptions(captions, offsetMs): Caption[]`, and `buildManifest(...)`.
- Produces: `video/public/generated/audio/voiceover-manifest.json`, seven MP3 files, and seven VTT files.
- Consumes: `SCENES`, `FPS`, Edge TTS, and Mediabunny.

- [ ] **Step 1: Write failing WebVTT parser tests**

Create `video/src/vtt.test.ts`:

```ts
import {describe, expect, it} from "vitest";
import {parseVttCaptions} from "./vtt";

describe("parseVttCaptions", () => {
  it("parses Edge TTS cues into Remotion Caption objects", () => {
    const captions = parseVttCaptions(`WEBVTT

00:00:00.100 --> 00:00:00.900
Liquid reef food

00:00:01.000 --> 00:00:02.200
is tricky to automate.
`);
    expect(captions).toEqual([
      {
        text: "Liquid reef food",
        startMs: 100,
        endMs: 900,
        timestampMs: null,
        confidence: null,
      },
      {
        text: "is tricky to automate.",
        startMs: 1000,
        endMs: 2200,
        timestampMs: null,
        confidence: null,
      },
    ]);
  });
});
```

- [ ] **Step 2: Run the parser test and verify RED**

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- src/vtt.test.ts
```

Expected: FAIL because `vtt.ts` does not exist.

- [ ] **Step 3: Implement the WebVTT parser**

Create `video/src/vtt.ts`:

```ts
import type {Caption} from "@remotion/captions";

const timestampToMs = (value: string): number => {
  const [hours, minutes, seconds] = value.split(":");
  return (
    Number(hours) * 3_600_000 +
    Number(minutes) * 60_000 +
    Number(seconds) * 1000
  );
};

export const parseVttCaptions = (vtt: string): Caption[] =>
  vtt
    .replace(/\r/g, "")
    .split(/\n\n+/)
    .flatMap((block) => {
      const lines = block.split("\n").filter(Boolean);
      const timingIndex = lines.findIndex((line) => line.includes(" --> "));
      if (timingIndex < 0) return [];
      const [start, end] = lines[timingIndex].split(" --> ");
      return [
        {
          text: lines.slice(timingIndex + 1).join(" ").trim(),
          startMs: timestampToMs(start),
          endMs: timestampToMs(end),
          timestampMs: null,
          confidence: null,
        },
      ];
    })
    .filter((caption) => caption.text.length > 0);
```

- [ ] **Step 4: Write failing timing and manifest tests**

Create `video/src/timing.test.ts`:

```ts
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
        [{
          text: "Completed",
          startMs: 100,
          endMs: 600,
          timestampMs: null,
          confidence: null,
        }],
        5000,
      ),
    ).toEqual([{
      text: "Completed",
      startMs: 5100,
      endMs: 5600,
      timestampMs: null,
      confidence: null,
    }]);
  });
});
```

Create `video/scripts/generate-voiceover.test.ts`:

```ts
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
        [{
          text: scene.narration,
          startMs: 0,
          endMs: 900,
          timestampMs: null,
          confidence: null,
        }],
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
```

- [ ] **Step 5: Run timing tests and verify RED**

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- `
  src/timing.test.ts `
  scripts/generate-voiceover.test.ts
```

Expected: FAIL because timing and manifest functions do not exist.

- [ ] **Step 6: Implement dynamic timing**

Create `video/src/timing.ts`:

```ts
import type {Caption} from "@remotion/captions";
import {FPS} from "./content";
import type {DemoScene, GeneratedSceneMedia} from "./types";

export const buildSceneTiming = (
  scenes: DemoScene[],
  durationsMs: Record<string, number>,
): GeneratedSceneMedia[] =>
  scenes.map((scene) => ({
    id: scene.id,
    audioPath: `generated/audio/${scene.id}.mp3`,
    durationMs: durationsMs[scene.id],
    frames: Math.max(
      scene.minimumFrames,
      Math.ceil((durationsMs[scene.id] / 1000) * FPS) + 12,
    ),
  }));

export const offsetCaptions = (
  captions: Caption[],
  offsetMs: number,
): Caption[] =>
  captions.map((caption) => ({
    ...caption,
    startMs: caption.startMs + offsetMs,
    endMs: caption.endMs + offsetMs,
  }));
```

- [ ] **Step 7: Implement voice generation and manifest construction**

Create `video/scripts/generate-voiceover.ts` with:

```ts
import {readFile, mkdir, writeFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {basename, dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {ALL_FORMATS, FileSource, Input} from "mediabunny";
import type {Caption} from "@remotion/captions";
import {FPS, SCENES} from "../src/content";
import {buildSceneTiming, offsetCaptions} from "../src/timing";
import type {GeneratedMediaManifest} from "../src/types";
import {parseVttCaptions} from "../src/vtt";

export const buildManifest = (
  durationsMs: Record<string, number>,
  captionsByScene: Record<string, Caption[]>,
): GeneratedMediaManifest => {
  const scenes = buildSceneTiming(SCENES, durationsMs);
  let offsetFrames = 0;
  const captions = scenes.flatMap((scene) => {
    const result = offsetCaptions(
      captionsByScene[scene.id],
      (offsetFrames / FPS) * 1000,
    );
    offsetFrames += scene.frames;
    return result;
  });
  const totalFrames = scenes.reduce((sum, scene) => sum + scene.frames, 0);
  if (totalFrames < 60 * FPS || totalFrames > 75 * FPS) {
    throw new Error(`Generated duration ${totalFrames / FPS}s is outside 60-75s`);
  }
  return {fps: FPS, totalFrames, scenes, captions};
};
```

Complete the script so it:

1. creates `video/public/generated/audio/`;
2. runs `py -m edge_tts --voice en-US-GuyNeural --rate=-5% --text <scene narration> --write-media <id>.mp3 --write-subtitles <id>.vtt` for each scene;
3. uses Mediabunny `Input` with `FileSource(new File(...))` to measure each MP3;
4. parses each VTT with `parseVttCaptions`;
5. calls `buildManifest`; and
6. writes `voiceover-manifest.json`.

If any Edge TTS command fails, throw an error naming the scene ID and do not write a partial manifest.

Use this media-duration helper and generation loop:

```ts
const measureMp3DurationMs = async (path: string): Promise<number> => {
  const bytes = await readFile(path);
  const file = new File([bytes], basename(path), {type: "audio/mpeg"});
  const input = new Input({
    formats: ALL_FORMATS,
    source: new FileSource(file),
  });
  return (await input.computeDuration()) * 1000;
};

export const generateVoiceover = async (): Promise<void> => {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const outputRoot = resolve(scriptDir, "..", "public", "generated", "audio");
  await mkdir(outputRoot, {recursive: true});
  const durationsMs: Record<string, number> = {};
  const captionsByScene: Record<string, Caption[]> = {};
  const python = process.platform === "win32" ? "py" : "python3";

  for (const scene of SCENES) {
    const mp3 = join(outputRoot, `${scene.id}.mp3`);
    const vtt = join(outputRoot, `${scene.id}.vtt`);
    const result = spawnSync(
      python,
      [
        "-m",
        "edge_tts",
        "--voice",
        "en-US-GuyNeural",
        "--rate=-5%",
        "--text",
        scene.narration,
        "--write-media",
        mp3,
        "--write-subtitles",
        vtt,
      ],
      {stdio: "inherit"},
    );
    if (result.status !== 0) {
      throw new Error(`Edge TTS failed for scene ${scene.id}`);
    }
    durationsMs[scene.id] = await measureMp3DurationMs(mp3);
    captionsByScene[scene.id] = parseVttCaptions(await readFile(vtt, "utf8"));
  }

  const manifest = buildManifest(durationsMs, captionsByScene);
  await writeFile(
    join(outputRoot, "voiceover-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await generateVoiceover();
}
```

- [ ] **Step 8: Run tests, generate voiceover, and verify duration**

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' voiceover
$manifest = Get-Content -Raw public/generated/audio/voiceover-manifest.json | ConvertFrom-Json
"DurationSeconds=$($manifest.totalFrames / 30)"
```

Expected: tests PASS, seven MP3 files exist, seven VTT files exist, and duration is between `60` and `75`.

If the duration assertion fails above 75 seconds, change the Edge TTS rate from `-5%` to `+0%` and rerun. If it still exceeds 75 seconds, use `+5%`. Keep the approved narration unchanged.

- [ ] **Step 9: Commit**

```powershell
git add video/src video/scripts
git commit -m "Generate timed voiceover and captions"
```

---

### Task 4: Generate the original ambient bed and UI sounds

**Files:**
- Create: `video/scripts/generate-audio-bed.ts`
- Test: `video/scripts/generate-audio-bed.test.ts`

**Interfaces:**
- Produces: `encodeStereoWav(samples, sampleRate): Buffer`, `generateAmbient(durationSeconds)`, and three UI sound generators.
- Produces ignored WAV files under `video/public/generated/audio/`.
- Consumes: final manifest duration.

- [ ] **Step 1: Write failing WAV tests**

Create `video/scripts/generate-audio-bed.test.ts`:

```ts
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
```

- [ ] **Step 2: Run the audio test and verify RED**

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- scripts/generate-audio-bed.test.ts
```

Expected: FAIL because `generate-audio-bed.ts` does not exist.

- [ ] **Step 3: Implement deterministic audio synthesis**

Create `video/scripts/generate-audio-bed.ts`.

`generateAmbient(durationSeconds, sampleRate)` must return interleaved stereo samples containing low-amplitude sine pads at 110 Hz, 164.81 Hz, and 220 Hz with a slow amplitude envelope. Peak amplitude must remain below `0.16`.

Add:

```ts
export const generateClick = (sampleRate: number): Float32Array;
export const generateDispatch = (sampleRate: number): Float32Array;
export const generateCompleted = (sampleRate: number): Float32Array;
```

Use short sine envelopes:

- click: 880 Hz, 0.08 seconds;
- dispatch: 520 Hz to 700 Hz sweep, 0.22 seconds;
- completed: 523.25 Hz, 659.25 Hz, and 783.99 Hz, 0.45 seconds.

`encodeStereoWav()` must write 16-bit little-endian PCM with a standard 44-byte WAV header.

The script entry point must read `voiceover-manifest.json`, generate an ambient bed two seconds longer than the video, and write:

```text
ambient.wav
click.wav
dispatch.wav
completed.wav
```

Use this implementation shape:

```ts
import {readFile, writeFile} from "node:fs/promises";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import type {GeneratedMediaManifest} from "../src/types";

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
```

Implement each UI sound with the same interleaved stereo layout and a linear fade to zero at the final sample:

```ts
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
```

The command-line entry point writes each returned sample buffer with `encodeStereoWav()`.

- [ ] **Step 4: Run tests and generate audio**

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- scripts/generate-audio-bed.test.ts
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' audio
```

Expected: tests PASS and all four WAV files exist under `public/generated/audio/`.

- [ ] **Step 5: Commit**

```powershell
git add video/scripts
git commit -m "Generate original demo video audio"
```

---

### Task 5: Build the scene system and closed-loop animation

**Files:**
- Create: `video/src/theme.ts`
- Create: `video/src/command-status.ts`
- Test: `video/src/command-status.test.ts`
- Create: `video/src/captions.ts`
- Test: `video/src/captions.test.ts`
- Create: `video/src/components/Stage.tsx`
- Create: `video/src/components/ScreenshotCard.tsx`
- Create: `video/src/components/CaptionOverlay.tsx`
- Create: `video/src/components/CommandStatus.tsx`
- Create: all seven files under `video/src/scenes/`
- Create: `video/src/SmartFishFeederDemo.tsx`
- Create: `video/src/Root.tsx`
- Create: `video/src/index.ts`

**Interfaces:**
- Produces: `getCommandStatus(frame, fps)`, `CaptionOverlay`, seven scene components, `SmartFishFeederDemo`, and `RemotionRoot`.
- Consumes: generated media manifest, approved assets, theme, voiceover, ambient bed, and UI sounds.

- [ ] **Step 1: Write failing command-state tests**

Create `video/src/command-status.test.ts`:

```ts
import {describe, expect, it} from "vitest";
import {getCommandStatus} from "./command-status";

describe("Feed Now command animation", () => {
  it("moves through pending, claimed, and completed", () => {
    expect(getCommandStatus(0, 30)).toBe("PENDING");
    expect(getCommandStatus(6 * 30, 30)).toBe("CLAIMED");
    expect(getCommandStatus(14 * 30, 30)).toBe("COMPLETED");
  });
});
```

- [ ] **Step 2: Run the state test and verify RED**

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- src/command-status.test.ts
```

Expected: FAIL because `command-status.ts` does not exist.

- [ ] **Step 3: Implement command state and theme**

Create `video/src/command-status.ts`:

```ts
export type CommandStatus = "PENDING" | "CLAIMED" | "COMPLETED";

export const getCommandStatus = (
  frame: number,
  fps: number,
): CommandStatus => {
  if (frame < 6 * fps) return "PENDING";
  if (frame < 14 * fps) return "CLAIMED";
  return "COMPLETED";
};
```

Create `video/src/theme.ts`:

```ts
export const theme = {
  background: "#f3f1eb",
  ink: "#0c0d0b",
  lime: "#b8ff4d",
  teal: "#68e0c6",
  deepTeal: "#082330",
  muted: "#777b72",
  safeX: 100,
  safeY: 100,
  headline: 116,
  caption: 44,
} as const;
```

- [ ] **Step 4: Write and pass caption-page tests**

Create `video/src/captions.test.ts`:

```ts
import type {Caption} from "@remotion/captions";
import {describe, expect, it} from "vitest";
import {createCaptionPages} from "./captions";

describe("caption pages", () => {
  it("keeps phrases ordered and limits each page window", () => {
    const captions: Caption[] = [
      {text: "Liquid reef", startMs: 0, endMs: 600, timestampMs: null, confidence: null},
      {text: " food", startMs: 700, endMs: 1300, timestampMs: null, confidence: null},
      {text: " stays cold", startMs: 1500, endMs: 2200, timestampMs: null, confidence: null},
      {text: " when away", startMs: 3200, endMs: 3900, timestampMs: null, confidence: null},
    ];
    const pages = createCaptionPages(captions);
    expect(pages.map((page) => page.text).join("")).toContain(
      "Liquid reef food stays cold when away",
    );
    expect(
      pages.every((page) => page.endMs - page.startMs <= 2400),
    ).toBe(true);
  });
});
```

Implement `video/src/captions.ts`:

```ts
import {createTikTokStyleCaptions} from "@remotion/captions";
import type {Caption} from "@remotion/captions";

export type CaptionPage = {
  text: string;
  startMs: number;
  endMs: number;
};

export const createCaptionPages = (captions: Caption[]): CaptionPage[] => {
  const {pages} = createTikTokStyleCaptions({
    captions,
    combineTokensWithinMilliseconds: 1500,
  });
  return pages.map((page, index) => ({
    text: page.text,
    startMs: page.startMs,
    endMs: Math.min(
      pages[index + 1]?.startMs ?? page.startMs + 2400,
      page.startMs + 2400,
    ),
  }));
};
```

Run:

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- `
  src/command-status.test.ts `
  src/captions.test.ts
```

Expected: both test files PASS.

- [ ] **Step 5: Build reusable visual components**

Implement:

- `Stage.tsx`: an `AbsoluteFill` with safe padding from `theme.safeX` and `theme.safeY`;
- `ScreenshotCard.tsx`: a rounded browser-style frame using `<Img>` and `staticFile()`;
- `CaptionOverlay.tsx`: phrase pages at the lower safe area, 44-pixel type, at most two lines, dark translucent backing, no active-word color change;
- `CommandStatus.tsx`: three labels with the current state in lime or teal.

All animation must use `useCurrentFrame()` and inline `interpolate()` calls. Do not use CSS transitions, CSS keyframes, or Tailwind animation classes.

Use these component contracts:

```tsx
export const Stage: React.FC<{
  children: React.ReactNode;
  background?: string;
}> = ({children, background = theme.background}) => (
  <AbsoluteFill
    style={{
      background,
      padding: `${theme.safeY}px ${theme.safeX}px`,
      fontFamily: "Arial, Helvetica, sans-serif",
      color: theme.ink,
    }}
  >
    {children}
  </AbsoluteFill>
);

export const ScreenshotCard: React.FC<{
  src: string;
  objectPosition: string;
  label: string;
}> = ({src, objectPosition, label}) => (
  <div style={{borderRadius: 28, overflow: "hidden", background: "#fff"}}>
    <div style={{height: 46, padding: "14px 22px", fontSize: 22}}>{label}</div>
    <Img
      src={staticFile(src)}
      style={{width: "100%", height: 720, objectFit: "cover", objectPosition}}
    />
  </div>
);
```

`CaptionOverlay` must call `createCaptionPages(manifest.captions)`, convert milliseconds to frames, and render each page in a `<Sequence>` with `from` and `durationInFrames`. Use `whiteSpace: "pre-wrap"`, `maxWidth: 1280`, `lineHeight: 1.18`, and a two-line maximum height.

`CommandStatus` receives:

```ts
{
  status: "PENDING" | "CLAIMED" | "COMPLETED";
}
```

It renders all three states in one horizontal rail and changes only the active label's background and text color.

- [ ] **Step 6: Implement the seven scenes**

Use these exact visual responsibilities:

```text
PhysicalHook      Full-frame muted physical-demo.mp4, frames 0 to 180, "REAL DEVICE"
ProblemScene      Looping aquarium.mp4, dark overlay, one large problem statement
LiveConditions    Dashboard telemetry crop, temperature 4.6°C, pump IDLE, heartbeat
FeedNow           Controls crop, cursor spotlight, command rail, physical clip reuse
RoutineCare       Schedule crop followed by recent-alert crop
EngineeringProof  Dashboard, FastAPI, MQTT/TLS, ESP32, signed result flow
EndCard           Project name, approved close, live dashboard, GitHub URL
```

For `PhysicalHook`, use `<Video muted trimBefore={0} trimAfter={6 * fps}>`.

For the physical insert inside `FeedNow`, use the same owned video with `trimBefore={3 * fps}` and `trimAfter={6 * fps}`.

For `FeedNow`, call `getCommandStatus(frame, fps)` and ensure the Completed state appears for at least six seconds.

Each scene exports `React.FC` and reads only local scene frames with `useCurrentFrame()`. Use this structure for the central scene:

```tsx
export const FeedNow: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const status = getCommandStatus(frame, fps);
  const showPhysicalInsert = frame >= 8 * fps && frame < 14 * fps;

  return (
    <Stage background={theme.deepTeal}>
      <div style={{display: "grid", gridTemplateColumns: "1.35fr 0.65fr", gap: 48}}>
        <ScreenshotCard
          src="generated/media/dashboard-controls.png"
          objectPosition="left top"
          label="Device commands"
        />
        <div style={{display: "flex", flexDirection: "column", gap: 30}}>
          <div style={{fontSize: theme.headline, color: "#fff"}}>FEED NOW</div>
          <CommandStatus status={status} />
        </div>
      </div>
      {showPhysicalInsert ? (
        <div style={{position: "absolute", right: 110, bottom: 130, width: 560}}>
          <Video
            src={staticFile("generated/media/physical-demo.mp4")}
            muted
            trimBefore={3 * fps}
            trimAfter={6 * fps}
            style={{width: "100%", borderRadius: 24}}
          />
        </div>
      ) : null}
    </Stage>
  );
};
```

`EndCard` must render these exact strings:

```text
Smart Fish Feeder
Built for a real reef-keeping problem.
feeder.smartfishfeeder.org
github.com/yyq8548/Smart-fish-feeder-digital-control
```

- [ ] **Step 7: Assemble scenes and audio**

Create `video/src/SmartFishFeederDemo.tsx`.

Use `<Series>` with one `Series.Sequence` per manifest scene. Add:

- one voiceover `<Audio>` sequence per scene;
- one looping ambient `<Audio>` at volume `0.10`, fading to `0` over the last 45 frames;
- click sound at Feed Now scene frame `2 * fps`;
- dispatch sound at Feed Now scene frame `6 * fps`; and
- completed sound at Feed Now scene frame `14 * fps`.

Render `CaptionOverlay` after the scene series so captions remain above all visuals.

- [ ] **Step 8: Register dynamic composition metadata**

Create `video/src/Root.tsx` with a `calculateMetadata` function that fetches:

```text
generated/audio/voiceover-manifest.json
```

Return:

```ts
{
  durationInFrames: manifest.totalFrames,
  width: 1920,
  height: 1080,
  fps: 30,
  props: {manifest},
  defaultCodec: "h264",
  defaultOutName: "smart-fish-feeder-demo.mp4",
}
```

Register composition ID `SmartFishFeederDemo`. Keep width, height, FPS, duration fallback, and default props inline on `<Composition>`.

Create `video/src/index.ts`:

```ts
import {registerRoot} from "remotion";
import {RemotionRoot} from "./Root";

registerRoot(RemotionRoot);
```

- [ ] **Step 9: Run all video tests and type checking**

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' typecheck
```

Expected: all tests PASS and TypeScript exits `0`.

- [ ] **Step 10: Commit**

```powershell
git add video/src
git commit -m "Build Smart Fish Feeder video scenes"
```

---

### Task 6: Render representative stills and perform visual QA

**Files:**
- Modify only the scene or component files that fail the checks below.
- Generate ignored files under `video/stills/`.

**Interfaces:**
- Consumes: complete Remotion composition and generated media.
- Produces: seven representative stills that pass normal-size inspection.

- [ ] **Step 1: Render representative stills**

Run from `video/`:

```powershell
New-Item -ItemType Directory -Force stills | Out-Null
$frames = @{
  '01-hook.png' = 90
  '02-problem.png' = 330
  '03-live.png' = 690
  '04-feed-now.png' = 1110
  '05-completed.png' = 1410
  '06-engineering.png' = 1830
  '07-end.png' = 2100
}
foreach ($name in $frames.Keys) {
  & 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' exec remotion still `
    src/index.ts `
    SmartFishFeederDemo `
    "stills/$name" `
    --frame=$($frames[$name])
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
```

Expected: seven 1920 by 1080 PNG files.

- [ ] **Step 2: Inspect every still at normal size**

Use the image viewer on each file. Each still passes only when:

- one element is the obvious focal point;
- all readable text is at least 44 pixels;
- headlines and captions remain inside the 100-pixel safe area;
- no caption covers the Feed Now control or command state;
- no image is stretched;
- no raw private device identifier appears; and
- the Completed still clearly shows `COMPLETED`.

- [ ] **Step 3: Correct failed visual checks and rerender**

Limit fixes to the responsible scene or shared component. Use `fontSize`, `maxWidth`, `padding`, `gap`, `objectFit`, `objectPosition`, `scale`, and `translate` adjustments. Rerender the same failed frame and re-inspect it before continuing.

- [ ] **Step 4: Run tests and commit**

```powershell
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' typecheck
git add video/src
git commit -m "Polish demo video layouts"
```

Expected: tests and type checking PASS. No still image is staged.

---

### Task 7: Render and verify the final MP4

**Files:**
- Create: `video/scripts/verify-output.ts`
- Test: `video/scripts/verify-output.test.ts`
- Create: `video/README.md`
- Generate ignored: `video/out/smart-fish-feeder-demo.mp4`

**Interfaces:**
- Produces: `parseProbeResult(json)` and `assertOutputMetadata(metadata)`.
- Produces final local MP4 artifact.
- Consumes the fully generated and visually approved composition.

- [ ] **Step 1: Write failing output-metadata tests**

Create `video/scripts/verify-output.test.ts`:

```ts
import {describe, expect, it} from "vitest";
import {assertOutputMetadata, parseProbeResult} from "./verify-output";

describe("rendered video metadata", () => {
  it("accepts the required MP4 profile", () => {
    const metadata = parseProbeResult(JSON.stringify({
      streams: [{
        codec_name: "h264",
        width: 1920,
        height: 1080,
        r_frame_rate: "30/1",
      }],
      format: {duration: "68.2"},
    }));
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
```

- [ ] **Step 2: Run the verifier test and verify RED**

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- scripts/verify-output.test.ts
```

Expected: FAIL because `verify-output.ts` does not exist.

- [ ] **Step 3: Implement output verification**

Create `video/scripts/verify-output.ts`.

`parseProbeResult(json)` must return:

```ts
{
  codec: string;
  width: number;
  height: number;
  fps: number;
  durationSeconds: number;
}
```

`assertOutputMetadata()` must reject unless:

```text
codec === "h264"
width === 1920
height === 1080
fps === 30
60 <= durationSeconds <= 75
```

Use this parsing and assertion code:

```ts
import {spawnSync} from "node:child_process";

export type OutputMetadata = {
  codec: string;
  width: number;
  height: number;
  fps: number;
  durationSeconds: number;
};

export const parseProbeResult = (json: string): OutputMetadata => {
  const parsed = JSON.parse(json);
  const stream = parsed.streams[0];
  const [numerator, denominator] = stream.r_frame_rate
    .split("/")
    .map(Number);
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
```

The command entry point must run:

```text
pnpm exec remotion ffprobe -v error -select_streams v:0
-show_entries stream=codec_name,width,height,r_frame_rate
-show_entries format=duration -of json <output path>
```

Parse stdout and print validated metadata as JSON.

Use `process.platform === "win32" ? "pnpm.cmd" : "pnpm"` for the subprocess name. Pass the exact FFprobe arguments shown above, set `encoding: "utf8"`, reject a nonzero exit status, then call `parseProbeResult()` and `assertOutputMetadata()`.

- [ ] **Step 4: Write reproduction documentation**

Create `video/README.md` with these exact sections:

```text
# Smart Fish Feeder demo video
## Prerequisites
## Prepare media
## Generate voiceover and sound
## Preview in Remotion Studio
## Render
## Verify output
## Generated files
```

Document:

```powershell
py -m pip install -r requirements.txt
pnpm install --frozen-lockfile
pnpm assets
pnpm voiceover
pnpm audio
pnpm studio
pnpm render
pnpm verify:output
```

State that generated media and renders are ignored, and that the physical clip comes from the project owner's linked demo.

- [ ] **Step 5: Run the complete video build**

```powershell
Set-Location video
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' assets
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' voiceover
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' audio
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' typecheck
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' render
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' verify:output
```

Expected: every command exits `0`; verifier reports H.264, 1920 by 1080, 30 FPS, and 60 to 75 seconds.

- [ ] **Step 6: Run copy and repository regression checks**

Run from repository root:

```powershell
$copy = Get-Content -Raw video/src/content.ts
if ($copy.Contains([char]0x2014) -or $copy.Contains([char]0x2013)) {
  throw 'Forbidden dash found in video copy.'
}
if ($copy -match '\bTBD\b|\bTODO\b|\[insert|lorem') {
  throw 'Unfinished video copy found.'
}

$stamp = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
$base = Join-Path $env:TEMP "fish-feeder-video-final-$stamp"
$cache = Join-Path $env:TEMP "fish-feeder-video-cache-$stamp"
& '..\..\.venv\Scripts\python.exe' -m pytest `
  --basetemp $base `
  -o "cache_dir=$cache"

Push-Location dashboard
& 'C:\Users\chris\AppData\Roaming\npm\pnpm.cmd' test -- --run
Pop-Location
```

Expected: copy scan passes, 91 Python tests pass, and 34 dashboard tests pass.

- [ ] **Step 7: Watch the rendered MP4**

Review the complete video from beginning to end. Confirm:

- the real-device shot appears first;
- voice and captions stay synchronized;
- the Feed Now click leads to Completed;
- ambient music remains below speech;
- UI sounds do not cover words;
- no visual freezes, black frames, or abrupt audio cuts appear; and
- the end card remains visible long enough to read.

- [ ] **Step 8: Commit source and documentation**

```powershell
git add .gitignore video
git commit -m "Render Smart Fish Feeder demo video"
git status --short
```

Expected: source and documentation are committed. `video/public/generated/`, `video/stills/`, and `video/out/` remain ignored.
