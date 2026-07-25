# Smart Fish Feeder demo video

A 74-second Remotion product film showing the physical feeder, live dashboard, Feed Now command lifecycle, and cloud-to-ESP32 reliability controls.

## Prerequisites

- Node.js 24
- pnpm
- Python 3
- Network access for Microsoft Edge TTS and the project owner's linked YouTube demo

On Windows, keep the working path reasonably short. Remotion's bundled Chrome and compositor executables can exceed the legacy path limit in deeply nested directories.

## Prepare media

```powershell
py -m pip install -r requirements.txt
pnpm install --frozen-lockfile
pnpm assets
```

The physical clip comes from the project owner's linked physical-device demo. The script also copies the dashboard screenshots and aquarium footage already stored in the repository.

## Generate voiceover and sound

```powershell
pnpm voiceover
pnpm audio
```

Voiceover uses Microsoft Edge TTS with the `en-US-GuyNeural` voice. The ambient bed and interface sounds are generated locally from deterministic waveforms.

## Preview in Remotion Studio

```powershell
pnpm studio
```

Open the `SmartFishFeederDemo` composition.

## Render

```powershell
pnpm render
```

The H.264 MP4 is written to `out/smart-fish-feeder-demo.mp4`.

## Verify output

```powershell
pnpm test
pnpm typecheck
pnpm verify:output
```

Verification requires H.264 video at 1920 by 1080, 30 FPS, with a duration between 60 and 75 seconds.

## Generated files

Generated media, voiceover, captions, stills, and renders are ignored by Git:

- `public/generated/`
- `stills/`
- `out/`

Run the preparation, voiceover, audio, and render commands to reproduce them locally.
