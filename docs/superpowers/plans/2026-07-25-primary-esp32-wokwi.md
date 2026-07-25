# Primary ESP32 Wokwi Simulation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the existing ESP32 MQTT digital twin the repository's primary Wokwi simulation, archive the Arduino Mega circuit, and publish a safe public ESP32 Wokwi project.

**Architecture:** Keep `simulation/esp32-mqtt/` as the executable ESP32 Wokwi CLI project so CI and closed-loop paths remain stable. Move only the legacy Mega diagram and library list into `simulation/legacy-arduino-mega/`, then update contract tests and documentation so the public ESP32 project is the main interactive entry point.

**Tech Stack:** ESP32 Arduino core, Wokwi, Arduino CLI, Pytest, JSON, TOML, Markdown, GitHub Actions

## Global Constraints

- `firmware/esp32_mqtt/esp32_mqtt.ino` remains the source of truth for active device firmware.
- `simulation/esp32-mqtt/` remains the Wokwi CLI and CI project path.
- Preserve `firmware/sketch.ino` and the original Mega diagram and library list.
- Public Wokwi files must contain no production Wi-Fi, MQTT, API, device, or HMAC credentials.
- Do not change the VPS, production dashboard, MQTT ACLs, or production firmware credentials.
- Existing ESP32 GPIO, temperature-boundary, MQTT command, and closed-loop contracts must remain valid.

---

## File Map

- `simulation/tests/test_wokwi_contract.py`: repository contracts for the primary ESP32 and archived Mega layouts.
- `simulation/legacy-arduino-mega/diagram.json`: preserved original Mega circuit.
- `simulation/legacy-arduino-mega/libraries.txt`: preserved original Mega libraries.
- `simulation/README.md`: short entry point that identifies ESP32 as primary.
- `simulation/esp32-mqtt/README.md`: complete ESP32 local, CI, and public Wokwi instructions.
- `README.md`: main public ESP32 Wokwi link and explicit legacy Mega link.
- `docs/wiring.md`: ESP32-first wiring reference with legacy pointer.
- `.github/workflows/ci.yml`: unchanged unless verification exposes an incorrect path.

---

### Task 1: Archive the Mega simulation without changing active ESP32 paths

**Files:**
- Modify: `simulation/tests/test_wokwi_contract.py`
- Create by move: `simulation/legacy-arduino-mega/diagram.json`
- Create by move: `simulation/legacy-arduino-mega/libraries.txt`
- Delete by move: `simulation/diagram.json`
- Delete by move: `simulation/libraries.txt`

**Interfaces:**
- Consumes: existing repository paths under `simulation/`.
- Produces: `LEGACY_SIMULATION: Path` and a stable archived Mega circuit used only for history.

- [ ] **Step 1: Write the failing archive contract**

Add near the existing path constants:

```python
LEGACY_SIMULATION = ROOT / "simulation" / "legacy-arduino-mega"
```

Add this test:

```python
def test_legacy_arduino_mega_is_archived_outside_primary_entry_point() -> None:
    legacy_diagram = json.loads(
        (LEGACY_SIMULATION / "diagram.json").read_text(encoding="utf-8")
    )
    parts = legacy_diagram["parts"]
    assert isinstance(parts, list)
    assert any(part["type"] == "wokwi-arduino-mega" for part in parts)
    assert (LEGACY_SIMULATION / "libraries.txt").is_file()
    assert not (ROOT / "simulation" / "diagram.json").exists()
    assert not (ROOT / "simulation" / "libraries.txt").exists()
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
python -m pytest simulation/tests/test_wokwi_contract.py::test_legacy_arduino_mega_is_archived_outside_primary_entry_point -v
```

Expected: FAIL because `simulation/legacy-arduino-mega/diagram.json` does not exist.

- [ ] **Step 3: Move the two legacy files**

Run:

```powershell
New-Item -ItemType Directory -Path simulation/legacy-arduino-mega | Out-Null
Move-Item -LiteralPath simulation/diagram.json -Destination simulation/legacy-arduino-mega/diagram.json
Move-Item -LiteralPath simulation/libraries.txt -Destination simulation/legacy-arduino-mega/libraries.txt
```

- [ ] **Step 4: Run the archive and existing ESP32 contracts**

Run:

```powershell
python -m pytest simulation/tests/test_wokwi_contract.py -v
```

Expected: all tests PASS.

- [ ] **Step 5: Commit the archived layout**

```powershell
git add simulation/tests/test_wokwi_contract.py simulation/diagram.json simulation/libraries.txt simulation/legacy-arduino-mega
git commit -m "Archive legacy Arduino Mega Wokwi circuit"
```

---

### Task 2: Make documentation identify ESP32 as primary

**Files:**
- Modify: `simulation/tests/test_wokwi_contract.py`
- Modify: `simulation/README.md`
- Modify: `simulation/esp32-mqtt/README.md`
- Modify: `docs/wiring.md`

**Interfaces:**
- Consumes: `SIMULATION` and `LEGACY_SIMULATION` paths from Task 1.
- Produces: one unambiguous repository simulation entry point: `simulation/esp32-mqtt/`.

- [ ] **Step 1: Write the failing documentation contract**

Add:

```python
def test_repository_docs_present_esp32_as_primary_simulation() -> None:
    simulation_readme = (ROOT / "simulation" / "README.md").read_text(
        encoding="utf-8"
    )
    wiring = (ROOT / "docs" / "wiring.md").read_text(encoding="utf-8")

    assert "Primary simulation" in simulation_readme
    assert "`esp32-mqtt/`" in simulation_readme
    assert "`legacy-arduino-mega/`" in simulation_readme
    assert simulation_readme.index("ESP32 DevKit v1") < simulation_readme.index(
        "Arduino Mega"
    )
    assert "# ESP32 / Wokwi Wiring" in wiring
    assert "simulation/legacy-arduino-mega/" in wiring
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
python -m pytest simulation/tests/test_wokwi_contract.py::test_repository_docs_present_esp32_as_primary_simulation -v
```

Expected: FAIL because the current simulation README calls both layouts retained peers and wiring starts with Arduino Mega.

- [ ] **Step 3: Rewrite the short simulation entry point**

Replace `simulation/README.md` with:

```markdown
# Simulation

## Primary simulation

[`esp32-mqtt/`](esp32-mqtt/) is the active Wokwi digital twin. It runs on an
ESP32 DevKit v1, reads a DS18B20, drives the feeder outputs, publishes signed
MQTT telemetry, receives signed commands, and returns signed command results.

Use [`esp32-mqtt/README.md`](esp32-mqtt/README.md) for local Wokwi, Wokwi CLI,
and cloud-to-hardware instructions.

## Legacy Arduino prototype

[`legacy-arduino-mega/`](legacy-arduino-mega/) preserves the original Arduino
Mega circuit and library list. Its firmware remains at `../firmware/sketch.ino`.
It is retained as project history and is not the active cloud-connected device.
```

- [ ] **Step 4: Make wiring documentation ESP32-first**

Replace `docs/wiring.md` with:

```markdown
# ESP32 / Wokwi Wiring

The active cloud-control path runs `firmware/esp32_mqtt/esp32_mqtt.ino` on an
ESP32 DevKit v1.

| ESP32 pin | Component connection | Purpose |
| --- | --- | --- |
| GPIO 4 | DS18B20 data with 4.7 kOhm pull-up to 3.3 V | Reservoir temperature |
| GPIO 18 | Momentary button to ground (`INPUT_PULLUP`) | Local manual-feed input |
| GPIO 25 | Logic-level MOSFET/driver input | Peltier cooling control |
| GPIO 26 | L293D forward input | Pump forward feeding |
| GPIO 27 | L293D reverse input | Pump reverse cleaning |
| GPIO 33 | L293D enable input | Pump enable |
| 3.3 V / GND | DS18B20 and logic reference | Sensor power and common ground |

Do not power the pump or Peltier module from the ESP32. Use a correctly rated,
fused actuator supply and connect its ground to the ESP32/driver logic ground.
The Peltier switch must be a 3.3 V logic-level MOSFET or a compatible driver;
verify the L293D input thresholds and motor supply independently. Install a
physical emergency cutoff that removes actuator power without removing power
from the ESP32, so telemetry remains available after an emergency stop.

See [physical commissioning](physical_commissioning.md) before connecting the
real pump, food reservoir, or Peltier load.

## Legacy Arduino Mega

The original Mega circuit is preserved under
`simulation/legacy-arduino-mega/`, with its firmware at
`firmware/sketch.ino`.
```

- [ ] **Step 5: Add public-project source-of-truth text**

Add under the `simulation/esp32-mqtt/README.md` file list:

```markdown
The repository is the source of truth. The public Wokwi project is a published
copy for interactive use; copy tested firmware or wiring changes there only
after repository checks pass.
```

- [ ] **Step 6: Run documentation and ESP32 contracts**

Run:

```powershell
python -m pytest simulation/tests/test_wokwi_contract.py -v
```

Expected: all tests PASS.

- [ ] **Step 7: Commit the primary-simulation documentation**

```powershell
git add simulation/tests/test_wokwi_contract.py simulation/README.md simulation/esp32-mqtt/README.md docs/wiring.md
git commit -m "Present ESP32 as primary Wokwi simulation"
```

---

### Task 3: Publish the public ESP32 Wokwi project and make it the main link

**Files:**
- Modify: `simulation/tests/test_wokwi_contract.py`
- Modify: `README.md`
- Modify: `simulation/esp32-mqtt/README.md`
- External: new public `https://wokwi.com/projects/<numeric-project-id>`

**Interfaces:**
- Consumes: `firmware/esp32_mqtt/esp32_mqtt.ino`,
  `simulation/esp32-mqtt/diagram.json`, and
  `simulation/esp32-mqtt/libraries.txt`.
- Produces: `PUBLIC_ESP32_WOKWI_URL`, a public project URL referenced by both
  README files.

- [ ] **Step 1: Write the failing main-link contract**

Add:

```python
def test_main_readme_links_public_esp32_before_legacy_mega() -> None:
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    public_link = re.search(
        r"\[ESP32 MQTT Wokwi simulation\]\((https://wokwi\.com/projects/\d+)\)",
        readme,
    )
    assert public_link is not None
    assert public_link.group(1) != "https://wokwi.com/projects/468425567572330497"
    assert "[Legacy Arduino Mega Wokwi simulation]" in readme
    assert readme.index("[ESP32 MQTT Wokwi simulation]") < readme.index(
        "[Legacy Arduino Mega Wokwi simulation]"
    )
```

- [ ] **Step 2: Run the link test and verify RED**

Run:

```powershell
python -m pytest simulation/tests/test_wokwi_contract.py::test_main_readme_links_public_esp32_before_legacy_mega -v
```

Expected: FAIL because the README has no public ESP32 project link and presents the old project as the original simulation.

- [ ] **Step 3: Open a new Wokwi ESP32 project**

Open:

```text
https://wokwi.com/projects/new/esp32
```

If sign-in blocks saving or publishing, ask the user to sign in and resume in
the same browser.

- [ ] **Step 4: Copy only safe repository files into Wokwi**

Set:

- Wokwi `sketch.ino` to the complete contents of
  `firmware/esp32_mqtt/esp32_mqtt.ino`.
- Wokwi `diagram.json` to the complete contents of
  `simulation/esp32-mqtt/diagram.json`.
- Wokwi `libraries.txt` to the complete contents of
  `simulation/esp32-mqtt/libraries.txt`.

Do not add `feeder_secrets.h`, `.env`, manufacturing bundles, VPS values, API
keys, MQTT usernames/passwords, production device UIDs, or production HMAC
secrets.

- [ ] **Step 5: Run and inspect the public project before publishing**

Confirm:

- board type is ESP32 DevKit v1;
- DS18B20 and 4.7 kOhm pull-up are present;
- manual-feed button is present;
- cooling, pump-enable, forward, and reverse LEDs are present;
- serial output contains `Smart Fish Feeder ESP32 MQTT firmware started`;
- changing DS18B20 to `6.0` lights cooling;
- changing it to `2.5` clears cooling;
- pressing `F` starts forward feed, stops it, then starts reverse cleaning;
- no production value appears in editor files or serial output.

- [ ] **Step 6: Save publicly and record the numeric URL**

Save the project as:

```text
Smart Fish Feeder - ESP32 MQTT Digital Twin
```

Copy its final URL in this form:

```text
https://wokwi.com/projects/<numeric-project-id>
```

- [ ] **Step 7: Replace the README project links**

In the main README links section, replace:

```markdown
- [Original Arduino/Wokwi simulation](https://wokwi.com/projects/468425567572330497)
- [ESP32 MQTT simulation instructions](simulation/esp32-mqtt/README.md)
```

with:

```markdown
- [ESP32 MQTT Wokwi simulation](PUBLIC_ESP32_WOKWI_URL)
- [ESP32 MQTT simulation instructions](simulation/esp32-mqtt/README.md)
- [Legacy Arduino Mega Wokwi simulation](https://wokwi.com/projects/468425567572330497)
```

Replace `PUBLIC_ESP32_WOKWI_URL` with the saved numeric URL. Add the same URL
near the top of `simulation/esp32-mqtt/README.md`.

- [ ] **Step 8: Run the link test and full Wokwi contract suite**

Run:

```powershell
python -m pytest simulation/tests/test_wokwi_contract.py -v
```

Expected: all tests PASS.

- [ ] **Step 9: Commit the public ESP32 link**

```powershell
git add README.md simulation/esp32-mqtt/README.md simulation/tests/test_wokwi_contract.py
git commit -m "Link public ESP32 Wokwi digital twin"
```

---

### Task 4: Compile and verify the complete ESP32 simulation

**Files:**
- Verify: `firmware/esp32_mqtt/esp32_mqtt.ino`
- Verify: `simulation/esp32-mqtt/diagram.json`
- Verify: `simulation/esp32-mqtt/wokwi.toml`
- Verify: `simulation/esp32-mqtt/verify_feeder.yaml`
- Verify: `simulation/esp32-mqtt/verify_closed_loop.yaml`
- Verify: `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: repository and public Wokwi outputs from Tasks 1 through 3.
- Produces: fresh compile, test, secret-scan, and browser evidence.

- [ ] **Step 1: Run all token-free simulation tests**

```powershell
python -m pytest simulation/tests -v
```

Expected: all tests PASS.

- [ ] **Step 2: Install or confirm ESP32 build dependencies**

```powershell
arduino-cli core update-index
arduino-cli core install esp32:esp32
arduino-cli lib install ArduinoJson DallasTemperature OneWire PubSubClient
```

- [ ] **Step 3: Compile the exact Wokwi ESP32 firmware**

```powershell
arduino-cli compile --fqbn esp32:esp32:esp32 --build-path build/wokwi firmware/esp32_mqtt
```

Expected: exit code `0` and both artifacts referenced by
`simulation/esp32-mqtt/wokwi.toml` exist:

```text
build/wokwi/esp32_mqtt.ino.bin
build/wokwi/esp32_mqtt.ino.elf
```

- [ ] **Step 4: Run Wokwi hardware assertions when token is available**

```powershell
wokwi-cli simulation/esp32-mqtt --scenario verify_feeder.yaml --timeout 45000
```

Expected: `Scenario completed successfully`.

If no token or quota remains, record the exact skip reason. Do not treat a
quota skip as evidence that runtime assertions passed.

- [ ] **Step 5: Scan committed and public-source files for forbidden values**

Run:

```powershell
git grep -n -E '159\.223\.188\.90|yuyeqiao86@gmail\.com|FISH_FEEDER_SMTP_PASSWORD|FEEDER_MQTT_PASSWORD[[:space:]]+"[^"]+"' -- firmware/esp32_mqtt/esp32_mqtt.ino simulation/esp32-mqtt/diagram.json simulation/esp32-mqtt/libraries.txt
```

Expected: no production credential or VPS value in files copied to public
Wokwi. Development-only defaults already present in active firmware are
allowed; they must remain clearly labeled as development values.

- [ ] **Step 6: Verify stable CI paths**

Run:

```powershell
rg -n 'simulation/esp32-mqtt|firmware/esp32_mqtt' .github/workflows/ci.yml scripts/wokwi-closed-loop.sh
```

Expected: firmware job and closed-loop script still target
`simulation/esp32-mqtt` and `firmware/esp32_mqtt`.

- [ ] **Step 7: Reopen the saved public URL**

Confirm the page loads without editor errors, displays ESP32 DevKit v1, and
still runs after a fresh page load. Confirm the README URL opens this same
project.

- [ ] **Step 8: Run final repository checks**

```powershell
git diff origin/main...HEAD --check
git status --short
python -m pytest simulation/tests -v
```

Expected: no whitespace errors, only planned commits, and all simulation tests
PASS.
