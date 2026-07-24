# Smart Fish Feeder demo video design

## Goal

Create a polished portfolio video that shows how the Smart Fish Feeder web control board monitors and controls a real ESP32 feeder. The film should make one point clear: a remote request is not considered successful until the physical device returns a signed completion result.

The video will be rendered from a dedicated Remotion project. It will not change the production dashboard, API, firmware, URLs, or deployment.

## Audience and output

The primary audience is a software engineering recruiter or interviewer who may spend less than 90 seconds on the project.

- Duration: about 68 seconds, with an acceptable final range of 60 to 75 seconds
- Format: H.264 MP4
- Resolution: 1920 by 1080
- Frame rate: 30 FPS
- Voice: calm American male voice generated with Microsoft Edge TTS
- Captions: burned-in English captions
- Sound: low-volume original ambient bed with restrained UI sounds

## Creative direction

The approved direction is a product film rather than a step-by-step tutorial or architecture-only explainer.

The film will combine:

- a five to seven second excerpt from the project owner's real physical feeder demo;
- the existing aquarium footage;
- real dashboard screenshots and focused interface crops;
- a cursor spotlight for the Feed Now action;
- animated command states from Pending to Claimed to Completed; and
- short engineering proof points near the end.

The film will use the dashboard's existing visual language:

- warm off-white backgrounds;
- near-black panels and typography;
- fluorescent green accents;
- teal status colors; and
- bold editorial type.

The video will not add a new logo, mascot, robot, or unrelated illustration.

## Storyboard

### 0 to 6 seconds: real device hook

Open on the physical feeder in motion. Keep the shot short and direct. Use a small "Real device" label so the viewer understands this is not a simulation.

### 6 to 13 seconds: the problem

Show aquarium footage with large text that introduces the practical need: liquid food has to stay cold, reach the tank when nobody is home, and leave a clean pump line afterward.

### 13 to 23 seconds: live conditions

Move into the dashboard. Focus on reservoir temperature, pump state, and the next feeding time. Do not shrink the entire dashboard into an unreadable frame. Use one crop at a time.

### 23 to 42 seconds: Feed Now closed loop

This is the central sequence.

1. Focus on the Feed Now control.
2. Show the click and confirmation.
3. Animate the command as Pending.
4. Cut briefly to the real feeder running its pump cycle.
5. Return to the dashboard as the state moves through Claimed to Completed.

The status change must be visually prominent. The film must not imply that an accepted HTTP request proves physical completion.

### 42 to 53 seconds: scheduling and routine care

Show the timezone-aware scheduling interface, followed by a brief view of live monitoring or alerts. Keep this sequence secondary to the Feed Now story.

### 53 to 62 seconds: engineering proof

Show a compact signed command flow:

`Dashboard -> FastAPI -> MQTT/TLS -> ESP32 -> signed result -> Completed`

Add short proof points for replay protection, automated tests, and public VPS monitoring. Avoid a dense technology list.

### 62 to 68 seconds: end card

End on:

`Smart Fish Feeder`

`Built for a real reef-keeping problem.`

Include the live dashboard and GitHub repository addresses.

## Final voiceover

The approved voiceover contains 166 words:

> Liquid reef food is tricky to automate. It needs to stay cold, but it still has to reach the tank when nobody is home. The pump line also has to be cleared afterward.
>
> I built an ESP32 feeder and the web control board behind it. From one screen, I can check the reservoir temperature, see whether the pump is idle, and set the next feeding time.
>
> When I select Feed Now, FastAPI stores a short-lived command. MQTT delivers a signed request to the ESP32. The device checks the signature and command order before it moves the pump. It dispenses food, reverses to clean the tube, then signs and returns the result.
>
> The dashboard waits for that result. An accepted request is not the same as a completed feeding.
>
> The platform runs on a public VPS and has monitoring, replay protection, and automated tests across the API, dashboard, and virtual hardware. My original feeder is still in service. I also built ten more for other reef hobbyists.

The final narration and all on-screen copy must contain no em dashes or en dashes.

## Audio and captions

Use Microsoft Edge TTS with a calm American male voice. Generate voiceover by scene so timing changes do not require rebuilding unrelated audio.

The ambient bed will be original and generated locally to avoid licensing ambiguity. It should remain below the narration and never compete with speech. UI sounds are limited to the Feed Now click, command dispatch, and Completed state.

Captions will use Remotion's `Caption` JSON type. Break them at natural phrase boundaries, show no more than two lines, and keep them inside the lower safe area. Captions will use a high-contrast backing shape rather than karaoke-style word highlighting.

## Motion rules

- Use `useCurrentFrame()` and `interpolate()` for deterministic animation.
- Do not use CSS transitions or CSS keyframe animation.
- Keep one visual focal point per shot.
- Use normal layout containers for readable elements.
- Keep important text at least 100 pixels from the frame edge.
- Use large type: approximately 110 pixels for scene headlines and 44 pixels for captions.
- Use short fades, direct cuts, and simple mask wipes.
- Avoid decorative 3D, excessive particles, rapid zooms, and unreadable full-page UI shots.

## Project structure

Create a separate `video/` project:

```text
video/
  package.json
  src/
    Root.tsx
    SmartFishFeederDemo.tsx
    scenes/
    components/
    captions.ts
    theme.ts
  scripts/
    prepare-assets.ts
    generate-voiceover.ts
    generate-audio-bed.ts
  public/
    generated/
  out/
```

The asset-preparation script will copy repository images and footage into `video/public/generated/`, download the owned physical-demo excerpt, and generate audio there. Both `video/public/generated/` and `video/out/` will be ignored by Git so the repository does not store duplicate or generated media. Source code, scripts, and design documentation will be tracked. The rendered MP4 will be delivered as a local artifact unless the project owner later requests a release upload or website embed.

## Source assets

Use:

- `dashboard/assets/aquarium.mp4`;
- `docs/images/dashboard-landing.png`;
- `docs/images/dashboard-telemetry.png`;
- `docs/images/dashboard-schedule.png`;
- `docs/images/dashboard-controls.png`; and
- the physical demo linked in the README: `https://youtu.be/YY09H4AA6kg`.

If the owned YouTube demo cannot be downloaded, stop and request a local copy. Do not silently substitute unrelated stock footage.

No production credentials, real customer data, API tokens, or private device identifiers may appear in the video.

## Validation

Before delivery:

1. Render representative stills from the hook, live-data, Feed Now, Completed, and end-card scenes.
2. Inspect each still at normal size for text readability, safe margins, overlap, and one clear focal point.
3. Render the complete MP4.
4. Verify 1920 by 1080 resolution, 30 FPS, H.264 output, and a duration between 60 and 75 seconds.
5. Confirm voiceover, captions, scene changes, and command-state timing remain synchronized.
6. Confirm the ambient bed stays below the voice and the UI sounds do not mask speech.
7. Scan narration and on-screen copy for unfinished text, unsupported claims, em dashes, and en dashes.
8. Run the Remotion type check and any video-specific tests.
9. Confirm the existing backend and dashboard test suites still pass if shared project files change.

## Acceptance criteria

The video is complete when:

- it opens with real physical-device footage;
- it tells a coherent 60 to 75 second story;
- it demonstrates monitoring, scheduling, and Feed Now;
- Feed Now ends with a visible Completed result;
- it explains signed command delivery without turning into a dense architecture lecture;
- the calm American male voiceover is clear;
- English captions are readable and synchronized;
- the final MP4 meets the required dimensions, frame rate, codec, and duration; and
- the production website and control behavior remain unchanged.
