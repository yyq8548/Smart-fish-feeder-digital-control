# Primary ESP32 Wokwi Simulation Design

## Goal

Make the ESP32 MQTT digital twin the clear, primary Wokwi simulation for the
Smart Fish Feeder. Preserve the original Arduino Mega circuit as project
history, but stop presenting it as the current virtual hardware.

## Current State

The repository already contains a working ESP32 DevKit v1 simulation under
`simulation/esp32-mqtt/`. Its firmware compiles for `esp32:esp32:esp32`, and
its contract tests verify the DS18B20, manual-feed button, actuator LEDs,
firmware pin mapping, temperature boundaries, and cloud-to-device command
cycle.

The confusing part is the repository entry point:

- `simulation/diagram.json` is still the Arduino Mega circuit.
- The main README links to an old public Arduino Wokwi project.
- The ESP32 simulation appears as a secondary set of instructions.

## Chosen Approach

Promote the existing full ESP32 MQTT simulation instead of creating a reduced
visual-only sketch.

The primary simulation will continue using:

- ESP32 DevKit v1
- DS18B20 temperature sensor with a 4.7 kOhm pull-up
- manual-feed pushbutton
- cooling indicator
- pump-enable indicator
- pump-forward indicator
- pump-reverse/cleaning indicator
- the production-aligned `firmware/esp32_mqtt/esp32_mqtt.ino`

The public Wokwi project will use development-safe defaults only. Production
Wi-Fi credentials, MQTT credentials, API keys, device secrets, and HMAC keys
must never be copied into the public project.

## Repository Layout

The final simulation layout will be:

```text
simulation/
  README.md
  esp32-mqtt/                 Primary ESP32 simulation and CI scenarios
  legacy-arduino-mega/
    diagram.json              Preserved original circuit
    libraries.txt             Preserved original library list
```

The Mega firmware remains at `firmware/sketch.ino`. The active ESP32 firmware
remains at `firmware/esp32_mqtt/esp32_mqtt.ino`.

The ESP32 directory remains the executable Wokwi CLI project so existing
compiled artifact paths, CI scenarios, and closed-loop scripts do not need
unrelated changes.

## Public Wokwi Project

A new public ESP32 project will be created at `wokwi.com`. It will mirror:

- `firmware/esp32_mqtt/esp32_mqtt.ino` as `sketch.ino`
- `simulation/esp32-mqtt/diagram.json`
- `simulation/esp32-mqtt/libraries.txt`

The project must visibly identify the board as ESP32 DevKit v1 and start
without production secrets. The README will link to this project as the
primary interactive simulation.

Because a public Wokwi project is a published copy rather than a live GitHub
mirror, the repository remains the source of truth. Documentation will state
that future firmware or wiring changes must be copied to the public project
after tests pass.

## Documentation Changes

The main README will:

- link to the new public ESP32 Wokwi project in the main project-links area;
- label the Arduino Mega project as legacy;
- describe `simulation/esp32-mqtt/` as the primary virtual hardware;
- keep the legacy circuit discoverable without presenting it as current.

`simulation/README.md` and wiring documentation will describe ESP32 first and
point to `simulation/legacy-arduino-mega/` for the original circuit.

## Testing

Tests will be changed before production files:

1. Add a failing documentation/layout contract that requires the Mega diagram
   and libraries to live under `simulation/legacy-arduino-mega/`.
2. Add a failing contract that prevents the root simulation entry point and
   main README from calling Arduino Mega the primary simulation.
3. Keep existing ESP32 wiring, GPIO, temperature-boundary, compiled-artifact,
   and closed-loop scenario tests.
4. Compile the ESP32 firmware with Arduino CLI.
5. Run the Wokwi runtime scenarios when a valid Wokwi CI token and quota are
   available. Token-free contract and compile checks remain mandatory.
6. Open the public project and confirm the board, components, serial startup,
   sensor response, and manual feed/clean GPIO sequence.

## Error Handling and Safety

- If public Wokwi publishing requires login, pause for the user to sign in.
- If Wokwi quota blocks runtime testing, report that separately; compilation
  and repository contract tests must still pass.
- Never insert production secrets into public Wokwi files.
- Do not alter production VPS services, firmware credentials, MQTT ACLs, or the
  live dashboard for this change.
- Preserve the original Arduino files and history.

## Acceptance Criteria

- Main README opens a public ESP32 Wokwi project.
- Public project uses ESP32 DevKit v1, not Arduino Mega.
- Public project shows the feeder sensor, button, cooling output, and three pump
  outputs.
- Repository identifies `simulation/esp32-mqtt/` as primary.
- Original Mega diagram and libraries remain under
  `simulation/legacy-arduino-mega/`.
- ESP32 contract tests and firmware compilation pass.
- No production secret is present in the public Wokwi project or committed
  files.
- Existing closed-loop paths continue targeting `simulation/esp32-mqtt/`.
