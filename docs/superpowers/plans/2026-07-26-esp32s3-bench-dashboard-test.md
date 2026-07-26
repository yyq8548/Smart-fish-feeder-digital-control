# ESP32-S3 Bench Dashboard Test Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an explicitly enabled Freenove ESP32-S3 bench profile that reads a potentiometer as temperature, displays feeder GPIO phases on four resistor-limited LED segments, and exercises the existing secure dashboard-to-device command loop.

**Architecture:** Keep the current production/Wokwi ESP32 pin map and DS18B20 path as the default. A compile-time `FEEDER_BENCH_S3=1` profile selects a separate S3-safe pin map and an analog temperature source while reusing the existing MQTT/TLS, HMAC, replay-protection, feeding, cleaning, cooling, telemetry, and result-retry state machines. CI compiles both targets, and a dedicated bench guide documents safe wiring, provisioning, and acceptance.

**Tech Stack:** Arduino C++ for ESP32/ESP32-S3, ArduinoJson, DallasTemperature, OneWire, PubSubClient, Python/Pytest contract tests, Arduino CLI, GitHub Actions, MQTT/TLS, FastAPI dashboard platform.

## Global Constraints

- No independent 5 V supply is available; do not connect or drive the SG90 servo.
- GPIO outputs may drive only LED segments through individual 330 Ω to 1 kΩ resistors.
- `FEEDER_BENCH_S3` must default to `0`.
- The existing production pin map and DS18B20 behavior must remain unchanged when bench mode is off.
- Bench mode uses GPIO1 for analog temperature, GPIO5 for cooling, GPIO6 for pump enable, GPIO7 for pump forward, GPIO15 for pump reverse, and GPIO18 for the optional manual-feed input.
- Bench ADC values map from `0..4095` to `2.0..8.0°C`.
- Production MQTT credentials, HMAC secrets, Wi-Fi credentials, and generated `feeder_secrets.h` must never enter Git.
- Do not change dashboard navigation, API contracts, database schema, production deployment, or the public Wokwi circuit.

---

## File Structure

- Modify `firmware/esp32_mqtt/esp32_mqtt.ino` to add the compile-time profile, active pin aliases, analog temperature source, and startup diagnostics.
- Create `simulation/tests/test_esp32s3_bench_contract.py` to verify profile isolation, exact S3 pins, ADC mapping constants, and CI compilation coverage.
- Modify `.github/workflows/ci.yml` to compile the S3 bench target without replacing either existing ESP32 build.
- Create `docs/esp32s3_bench_test.md` as the exact wiring, flashing, provisioning, and acceptance manual.
- Modify `docs/wiring.md` to distinguish the classic ESP32 production circuit from the ESP32-S3 no-load bench circuit.
- Modify `README.md` to link the bench guide from the physical-device documentation.

### Task 1: Add an Isolated ESP32-S3 Pin Profile

**Files:**
- Create: `simulation/tests/test_esp32s3_bench_contract.py`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:85-110`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:190-205`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:295-305`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:935-965`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:1090-1110`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:1600-1620`

**Interfaces:**
- Consumes: existing production constants `TEMP_SENSOR_PIN`, `MANUAL_FEED_BUTTON_PIN`, `COOLING_OUTPUT_PIN`, `PUMP_FORWARD_PIN`, `PUMP_REVERSE_PIN`, `PUMP_ENABLE_PIN`.
- Produces: compile-time integer `FEEDER_BENCH_S3`; constants `BENCH_TEMP_SENSOR_PIN`, `BENCH_MANUAL_FEED_BUTTON_PIN`, `BENCH_COOLING_OUTPUT_PIN`, `BENCH_PUMP_FORWARD_PIN`, `BENCH_PUMP_REVERSE_PIN`, `BENCH_PUMP_ENABLE_PIN`; aliases `ACTIVE_TEMP_SENSOR_PIN`, `ACTIVE_MANUAL_FEED_BUTTON_PIN`, `ACTIVE_COOLING_OUTPUT_PIN`, `ACTIVE_PUMP_FORWARD_PIN`, `ACTIVE_PUMP_REVERSE_PIN`, `ACTIVE_PUMP_ENABLE_PIN`.

- [ ] **Step 1: Write the failing pin-profile contract**

Create `simulation/tests/test_esp32s3_bench_contract.py`:

```python
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FIRMWARE = ROOT / "firmware" / "esp32_mqtt" / "esp32_mqtt.ino"


def _source() -> str:
    return FIRMWARE.read_text(encoding="utf-8")


def _uint8_constant(source: str, name: str) -> int:
    match = re.search(rf"constexpr uint8_t {re.escape(name)} = (\d+);", source)
    assert match is not None, f"missing uint8 constant {name}"
    return int(match.group(1))


def test_bench_profile_defaults_off_and_uses_s3_safe_pins() -> None:
    source = _source()
    assert "#ifndef FEEDER_BENCH_S3" in source
    assert "#define FEEDER_BENCH_S3 0" in source
    expected = {
        "BENCH_TEMP_SENSOR_PIN": 1,
        "BENCH_MANUAL_FEED_BUTTON_PIN": 18,
        "BENCH_COOLING_OUTPUT_PIN": 5,
        "BENCH_PUMP_ENABLE_PIN": 6,
        "BENCH_PUMP_FORWARD_PIN": 7,
        "BENCH_PUMP_REVERSE_PIN": 15,
    }
    for constant, pin in expected.items():
        assert _uint8_constant(source, constant) == pin


def test_active_pin_aliases_keep_bench_and_production_profiles_separate() -> None:
    source = _source()
    assert "#if FEEDER_BENCH_S3" in source
    for name in (
        "TEMP_SENSOR_PIN",
        "MANUAL_FEED_BUTTON_PIN",
        "COOLING_OUTPUT_PIN",
        "PUMP_ENABLE_PIN",
        "PUMP_FORWARD_PIN",
        "PUMP_REVERSE_PIN",
    ):
        assert f"ACTIVE_{name} = BENCH_{name};" in source
        assert f"ACTIVE_{name} = {name};" in source
```

- [ ] **Step 2: Run the new tests and verify RED**

Run:

```powershell
python -m pytest -o addopts='' --basetemp build\pytest-s3-pins `
  simulation\tests\test_esp32s3_bench_contract.py -v
```

Expected: both tests fail because `FEEDER_BENCH_S3` and the bench constants do not exist.

- [ ] **Step 3: Add the minimal profile and active aliases**

Immediately after the existing provisioning compile flags, add:

```cpp
#ifndef FEEDER_BENCH_S3
#define FEEDER_BENCH_S3 0
#endif
```

Keep the current production constants unchanged and add:

```cpp
constexpr uint8_t BENCH_TEMP_SENSOR_PIN = 1;
constexpr uint8_t BENCH_MANUAL_FEED_BUTTON_PIN = 18;
constexpr uint8_t BENCH_COOLING_OUTPUT_PIN = 5;
constexpr uint8_t BENCH_PUMP_ENABLE_PIN = 6;
constexpr uint8_t BENCH_PUMP_FORWARD_PIN = 7;
constexpr uint8_t BENCH_PUMP_REVERSE_PIN = 15;

#if FEEDER_BENCH_S3
constexpr uint8_t ACTIVE_TEMP_SENSOR_PIN = BENCH_TEMP_SENSOR_PIN;
constexpr uint8_t ACTIVE_MANUAL_FEED_BUTTON_PIN = BENCH_MANUAL_FEED_BUTTON_PIN;
constexpr uint8_t ACTIVE_COOLING_OUTPUT_PIN = BENCH_COOLING_OUTPUT_PIN;
constexpr uint8_t ACTIVE_PUMP_ENABLE_PIN = BENCH_PUMP_ENABLE_PIN;
constexpr uint8_t ACTIVE_PUMP_FORWARD_PIN = BENCH_PUMP_FORWARD_PIN;
constexpr uint8_t ACTIVE_PUMP_REVERSE_PIN = BENCH_PUMP_REVERSE_PIN;
#else
constexpr uint8_t ACTIVE_TEMP_SENSOR_PIN = TEMP_SENSOR_PIN;
constexpr uint8_t ACTIVE_MANUAL_FEED_BUTTON_PIN = MANUAL_FEED_BUTTON_PIN;
constexpr uint8_t ACTIVE_COOLING_OUTPUT_PIN = COOLING_OUTPUT_PIN;
constexpr uint8_t ACTIVE_PUMP_ENABLE_PIN = PUMP_ENABLE_PIN;
constexpr uint8_t ACTIVE_PUMP_FORWARD_PIN = PUMP_FORWARD_PIN;
constexpr uint8_t ACTIVE_PUMP_REVERSE_PIN = PUMP_REVERSE_PIN;
#endif
```

Change `OneWire oneWire(TEMP_SENSOR_PIN);` to:

```cpp
OneWire oneWire(ACTIVE_TEMP_SENSOR_PIN);
```

Replace every hardware access to the six production pins with the matching
`ACTIVE_*` alias. This includes `setPumpOutputs()`, `updateCooling()`,
`abortForSensorError()`, `updateManualFeedButton()`, and all six `pinMode()` /
initial `digitalWrite()` calls in `setup()`. Do not change the production
constant declarations because the Wokwi wiring contract parses them.

- [ ] **Step 4: Run pin and Wokwi contracts and verify GREEN**

Run:

```powershell
python -m pytest -o addopts='' --basetemp build\pytest-s3-pins-green `
  simulation\tests\test_esp32s3_bench_contract.py `
  simulation\tests\test_wokwi_contract.py -v
```

Expected: all new S3 profile tests and all existing Wokwi pin tests pass.

- [ ] **Step 5: Compile the unchanged production target**

Run:

```powershell
build\tools\arduino-cli-1.5.0\arduino-cli.exe compile `
  --fqbn esp32:esp32:esp32 `
  --build-path build\esp32-production-after-s3-pins `
  firmware\esp32_mqtt
```

Expected: exit code 0 and both `.bin` and `.elf` artifacts under
`build/esp32-production-after-s3-pins/`.

- [ ] **Step 6: Commit the isolated pin profile**

```powershell
git add firmware\esp32_mqtt\esp32_mqtt.ino `
  simulation\tests\test_esp32s3_bench_contract.py
git commit -m "Add isolated ESP32-S3 bench pin profile"
```

### Task 2: Add the Bench Analog Temperature Source

**Files:**
- Modify: `simulation/tests/test_esp32s3_bench_contract.py`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:105-125`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:965-1010`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:1605-1625`
- Modify: `firmware/esp32_mqtt/esp32_mqtt.ino:1655-1680`

**Interfaces:**
- Consumes: `FEEDER_BENCH_S3`, `ACTIVE_TEMP_SENSOR_PIN`, existing `readTemperature(uint32_t nowMs)`.
- Produces: `BENCH_ADC_MAX=4095`, `BENCH_TEMPERATURE_MIN_C=2.0F`, `BENCH_TEMPERATURE_MAX_C=8.0F`, `BENCH_ADC_SAMPLE_COUNT=8`, and `float readTemperatureSourceC()`.

- [ ] **Step 1: Add failing analog-source contracts**

Append:

```python
def test_bench_temperature_source_maps_adc_to_two_through_eight_celsius() -> None:
    source = _source()
    for contract in (
        "constexpr uint16_t BENCH_ADC_MAX = 4095;",
        "constexpr float BENCH_TEMPERATURE_MIN_C = 2.0F;",
        "constexpr float BENCH_TEMPERATURE_MAX_C = 8.0F;",
        "constexpr uint8_t BENCH_ADC_SAMPLE_COUNT = 8;",
        "float readTemperatureSourceC()",
        "analogRead(ACTIVE_TEMP_SENSOR_PIN)",
        "temperatureSensor.getTempCByIndex(0)",
    ):
        assert contract in source
    assert (
        "BENCH_TEMPERATURE_MIN_C + normalized * "
        "(BENCH_TEMPERATURE_MAX_C - BENCH_TEMPERATURE_MIN_C)"
    ) in source


def test_bench_mode_skips_ds18b20_initialization_and_prints_pin_map() -> None:
    source = _source()
    assert "#if !FEEDER_BENCH_S3\n  temperatureSensor.begin();" in source
    assert 'Serial.println("ESP32-S3 bench mode enabled");' in source
    assert 'Serial.printf("Bench pins: ADC=%u cooling=%u enable=%u forward=%u reverse=%u\\\\n"' in source
```

- [ ] **Step 2: Run the focused tests and verify RED**

Run:

```powershell
python -m pytest -o addopts='' --basetemp build\pytest-s3-temperature `
  simulation\tests\test_esp32s3_bench_contract.py -v
```

Expected: the two new tests fail for missing constants, function, conditional initialization, and startup log.

- [ ] **Step 3: Implement the minimal bench temperature source**

Add:

```cpp
constexpr uint16_t BENCH_ADC_MAX = 4095;
constexpr float BENCH_TEMPERATURE_MIN_C = 2.0F;
constexpr float BENCH_TEMPERATURE_MAX_C = 8.0F;
constexpr uint8_t BENCH_ADC_SAMPLE_COUNT = 8;
```

Add before `readTemperature()`:

```cpp
float readTemperatureSourceC() {
#if FEEDER_BENCH_S3
  uint32_t total = 0;
  for (uint8_t sample = 0; sample < BENCH_ADC_SAMPLE_COUNT; ++sample) {
    total += static_cast<uint32_t>(analogRead(ACTIVE_TEMP_SENSOR_PIN));
  }
  const float average = static_cast<float>(total) / BENCH_ADC_SAMPLE_COUNT;
  const float normalized = constrain(average / BENCH_ADC_MAX, 0.0F, 1.0F);
  return BENCH_TEMPERATURE_MIN_C +
         normalized * (BENCH_TEMPERATURE_MAX_C - BENCH_TEMPERATURE_MIN_C);
#else
  temperatureSensor.requestTemperatures();
  return temperatureSensor.getTempCByIndex(0);
#endif
}
```

Replace the direct Dallas request/read inside `readTemperature()` with:

```cpp
const float readingC = readTemperatureSourceC();
#if FEEDER_BENCH_S3
const bool disconnectedReading = false;
#else
const bool disconnectedReading = readingC == DEVICE_DISCONNECTED_C;
#endif
const bool validReading = isfinite(readingC) && !disconnectedReading &&
                          readingC >= API_MIN_TEMPERATURE_C &&
                          readingC <= API_MAX_TEMPERATURE_C;
```

Set `sensorDisconnected = disconnectedReading;` in the invalid-reading branch.

In `setup()`, initialize the sensor source with:

```cpp
#if FEEDER_BENCH_S3
  pinMode(ACTIVE_TEMP_SENSOR_PIN, INPUT);
  analogReadResolution(12);
#else
  temperatureSensor.begin();
  temperatureSensor.setResolution(10);
#endif
```

After the standard firmware startup line, add:

```cpp
#if FEEDER_BENCH_S3
  Serial.println("ESP32-S3 bench mode enabled");
  Serial.printf(
      "Bench pins: ADC=%u cooling=%u enable=%u forward=%u reverse=%u\n",
      ACTIVE_TEMP_SENSOR_PIN,
      ACTIVE_COOLING_OUTPUT_PIN,
      ACTIVE_PUMP_ENABLE_PIN,
      ACTIVE_PUMP_FORWARD_PIN,
      ACTIVE_PUMP_REVERSE_PIN);
#endif
```

- [ ] **Step 4: Run the focused contracts and verify GREEN**

Run:

```powershell
python -m pytest -o addopts='' --basetemp build\pytest-s3-temperature-green `
  simulation\tests\test_esp32s3_bench_contract.py -v
```

Expected: all S3 bench contract tests pass.

- [ ] **Step 5: Compile both board targets**

Run:

```powershell
build\tools\arduino-cli-1.5.0\arduino-cli.exe compile `
  --fqbn esp32:esp32:esp32 `
  --build-path build\esp32-production-after-bench-temperature `
  firmware\esp32_mqtt

build\tools\arduino-cli-1.5.0\arduino-cli.exe compile `
  --fqbn esp32:esp32:esp32s3 `
  --build-property "build.extra_flags=-DFEEDER_BENCH_S3=1" `
  --build-path build\esp32s3-bench `
  firmware\esp32_mqtt
```

Expected: both commands exit 0. The production artifacts use the classic target,
and the bench artifacts use the S3 target.

- [ ] **Step 6: Commit analog bench temperature**

```powershell
git add firmware\esp32_mqtt\esp32_mqtt.ino `
  simulation\tests\test_esp32s3_bench_contract.py
git commit -m "Add ESP32-S3 bench temperature input"
```

### Task 3: Compile the ESP32-S3 Bench Profile in CI

**Files:**
- Modify: `simulation/tests/test_esp32s3_bench_contract.py`
- Modify: `.github/workflows/ci.yml:47-65`

**Interfaces:**
- Consumes: compile flag `FEEDER_BENCH_S3=1` and existing `firmware/esp32_mqtt` sketch.
- Produces: required firmware-job step named `Compile ESP32-S3 bench firmware`.

- [ ] **Step 1: Add a failing CI contract**

Append:

```python
def test_ci_compiles_the_esp32s3_bench_profile() -> None:
    workflow = (ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    assert "Compile ESP32-S3 bench firmware" in workflow
    assert "--fqbn esp32:esp32:esp32s3" in workflow
    assert 'build.extra_flags=-DFEEDER_BENCH_S3=1' in workflow
    assert "--build-path /tmp/esp32s3-bench" in workflow
```

- [ ] **Step 2: Run the CI contract and verify RED**

Run:

```powershell
python -m pytest -o addopts='' --basetemp build\pytest-s3-ci `
  simulation\tests\test_esp32s3_bench_contract.py::test_ci_compiles_the_esp32s3_bench_profile -v
```

Expected: FAIL because the workflow has no S3 bench compile step.

- [ ] **Step 3: Add the S3 compile step without changing optional Wokwi behavior**

Immediately after `Compile plaintext Wokwi firmware`, add:

```yaml
      - name: Compile ESP32-S3 bench firmware
        run: >-
          arduino-cli compile
          --fqbn esp32:esp32:esp32s3
          --build-property "build.extra_flags=-DFEEDER_BENCH_S3=1"
          --build-path /tmp/esp32s3-bench
          firmware/esp32_mqtt
```

Do not change the Wokwi token conditions or the existing classic ESP32 compile
steps.

- [ ] **Step 4: Run contracts and validate workflow syntax**

Run:

```powershell
python -m pytest -o addopts='' --basetemp build\pytest-s3-ci-green `
  simulation\tests\test_esp32s3_bench_contract.py -v

python -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml', encoding='utf-8')); print('ci-yaml=valid')"
```

Expected: all bench contracts pass and output includes `ci-yaml=valid`.

- [ ] **Step 5: Commit CI coverage**

```powershell
git add .github\workflows\ci.yml `
  simulation\tests\test_esp32s3_bench_contract.py
git commit -m "Compile ESP32-S3 bench firmware in CI"
```

### Task 4: Document Exact Wiring and Cloud Acceptance

**Files:**
- Create: `docs/esp32s3_bench_test.md`
- Modify: `docs/wiring.md`
- Modify: `README.md`

**Interfaces:**
- Consumes: approved GPIO mapping, `FEEDER_BENCH_S3=1`, manufacturing script, SoftAP onboarding, dashboard command flow.
- Produces: a user-facing guide linked from both wiring and main project documentation.

- [ ] **Step 1: Create the bench guide**

Create `docs/esp32s3_bench_test.md` with these exact sections:

```markdown
# ESP32-S3 Bench-to-Dashboard Test

This no-load circuit validates the secure dashboard-to-ESP32 command loop with
a potentiometer and four LED segments. It does not validate a pump, motor
driver, Peltier module, DS18B20, or load power supply.

## Parts

- Freenove ESP32-S3 WROOM board and USB data cable
- breadboard and jumper wires
- one three-pin potentiometer
- four independently wired LED-bar segments
- four 470 Ω resistors; 330 Ω through 1 kΩ is acceptable

Do not connect the SG90 servo without a separate regulated 5 V supply. Never
power it from the ESP32 3.3 V pin.

## Wiring

| ESP32-S3 | Connection | Displayed state |
| --- | --- | --- |
| GPIO1 | potentiometer center pin | simulated 2.0–8.0°C |
| GPIO5 | resistor → LED segment → GND | cooling |
| GPIO6 | resistor → LED segment → GND | pump enable |
| GPIO7 | resistor → LED segment → GND | feed/forward |
| GPIO15 | resistor → LED segment → GND | clean/reverse |
| GPIO18 | optional momentary jumper to GND | local feed |
| 3V3/GND | potentiometer outer pins and breadboard rails | low-voltage power |

Each LED segment requires its own resistor. Identify LED-bar polarity with a
1 kΩ resistor before connecting GPIOs.

## Build

```powershell
arduino-cli compile `
  --fqbn esp32:esp32:esp32s3 `
  --build-property "build.extra_flags=-DFEEDER_BENCH_S3=1" `
  firmware\esp32_mqtt
```

Select **ESP32S3 Dev Module** when using Arduino IDE and define
`FEEDER_BENCH_S3=1` in the build flags.

## Provision and claim

Create a dedicated manufacturing bundle such as `bench-feeder-s3-001`, copy
its ignored `feeder_secrets.h` into the firmware directory, flash the board,
enter Wi-Fi through the existing `FishFeeder-...` SoftAP page, and claim the
one-time QR with a verified customer account.

Never commit the generated header, MQTT password, API key, HMAC secret, Wi-Fi
password, or claim bundle.

## Acceptance

1. Confirm the serial monitor prints `ESP32-S3 bench mode enabled`.
2. Confirm the dashboard shows the bench UID online.
3. Turn the potentiometer and observe temperature updates every two seconds.
4. Test approximately 2.5°C, 5.0°C, and 6.0°C.
5. Submit `FEED_NOW`; observe enable+forward, pause, enable+reverse, then idle.
6. Confirm command history reaches `COMPLETED`.
7. Submit `CLEAN_PUMP`; observe only enable+reverse.
8. Disconnect/reconnect Wi-Fi and reboot; verify recovery without replay.
```

Expand the provisioning paragraph with the existing manufacturing command from
the README, substituting `bench-feeder-s3-001` and an output directory under
`build/manufacturing/bench-feeder-s3-001`. Do not place an actual password in
the command.

- [ ] **Step 2: Add cross-links without changing production wiring**

Add this section after the production ESP32 wiring table in `docs/wiring.md`:

```markdown
## No-load ESP32-S3 bench circuit

The Freenove ESP32-S3 test circuit uses a different, S3-safe pin map and
simulates temperature with a potentiometer. It does not replace the production
DS18B20 or actuator-driver wiring.

Follow [ESP32-S3 Bench-to-Dashboard Test](esp32s3_bench_test.md).
```

Add one sentence after the README physical commissioning links:

```markdown
To validate the complete cloud command loop without a pump or external power
supply, use the [ESP32-S3 no-load bench test](docs/esp32s3_bench_test.md).
```

- [ ] **Step 3: Verify documentation references**

Run:

```powershell
rg -n "ESP32-S3 Bench-to-Dashboard Test|FEEDER_BENCH_S3|bench-feeder-s3-001" `
  README.md docs\wiring.md docs\esp32s3_bench_test.md

git diff --check
```

Expected: all three files reference the bench guide/profile and `git diff --check`
prints no errors.

- [ ] **Step 4: Commit the bench manual**

```powershell
git add README.md docs\wiring.md docs\esp32s3_bench_test.md
git commit -m "Document ESP32-S3 dashboard bench test"
```

### Task 5: Run Full Verification

**Files:**
- Verify only; modify a file only if a failing check identifies a root cause in this feature.

**Interfaces:**
- Consumes: complete S3 bench implementation and documentation.
- Produces: fresh evidence that both production and bench targets are safe to publish.

- [ ] **Step 1: Run Python, MQTT, provisioning, and simulation tests**

```powershell
python -m pytest
```

Expected: all tests pass and backend coverage remains above the configured 85% threshold.

- [ ] **Step 2: Run dashboard lint and tests**

```powershell
Set-Location dashboard
pnpm.cmd install --frozen-lockfile
pnpm.cmd lint
pnpm.cmd test
Set-Location ..
```

Expected: ESLint exits 0 and all Vitest files pass.

- [ ] **Step 3: Run formatting, linting, and type checking**

```powershell
ruff format --check .
ruff check .
mypy
```

Expected: all three commands exit 0.

- [ ] **Step 4: Compile both firmware targets from fresh build directories**

```powershell
build\tools\arduino-cli-1.5.0\arduino-cli.exe compile `
  --fqbn esp32:esp32:esp32 `
  --build-path build\final-esp32-production `
  firmware\esp32_mqtt

build\tools\arduino-cli-1.5.0\arduino-cli.exe compile `
  --fqbn esp32:esp32:esp32s3 `
  --build-property "build.extra_flags=-DFEEDER_BENCH_S3=1" `
  --build-path build\final-esp32s3-bench `
  firmware\esp32_mqtt
```

Expected: both compiles exit 0; each build directory contains a `.bin` and `.elf`.

- [ ] **Step 5: Scan public changes for secrets**

```powershell
$changed = git diff --name-only origin/main...HEAD
$content = ($changed | Where-Object { Test-Path $_ } | ForEach-Object {
  Get-Content -Raw -LiteralPath $_
}) -join "`n"
$blockedPattern = @(
  ('159' + '\.223' + '\.188' + '\.90'),
  ('yuyeqiao' + '86@gmail' + '\.com'),
  ('FISH_FEEDER_' + 'SMTP_' + 'PASSWORD')
) -join '|'
if ($content -match $blockedPattern) {
  throw 'Production data found in feature diff'
}
Write-Output 'secret-scan=clean'
```

Expected: `secret-scan=clean`.

- [ ] **Step 6: Confirm a clean, reviewable branch**

```powershell
git diff origin/main...HEAD --check
git status --short --branch
git log --oneline origin/main..HEAD
```

Expected: no whitespace errors, no uncommitted files, and only the intentional
bench-profile commits appear above `origin/main`.
