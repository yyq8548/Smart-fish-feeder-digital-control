# Smart Fish Feeder

> A secure cloud control board for a physical ESP32 liquid-food feeder

[![CI](https://github.com/yyq8548/Smart-fish-feeder-digital-control/actions/workflows/ci.yml/badge.svg)](https://github.com/yyq8548/Smart-fish-feeder-digital-control/actions/workflows/ci.yml)
![Backend coverage](https://img.shields.io/badge/backend%20coverage-90%25-brightgreen)
![Frontend line coverage](https://img.shields.io/badge/frontend%20line%20coverage-85%25-brightgreen)
![ESP32](https://img.shields.io/badge/device-ESP32-blue)
![MQTT TLS](https://img.shields.io/badge/MQTT-TLS%201.2%2B-success)

**Feed smarter. Worry less.**

I built this system after running into a problem that other reef hobbyists had too: liquid food needs to stay cool, feedings still need to happen when nobody is home, and food should not sit in the pump line afterward. The ESP32 feeder sends live readings to the cloud, receives authenticated commands, dispenses food, reverses the pump to clean the tube, and reports the result back to the website.

This repository holds the web dashboard, FastAPI service, database, MQTT/TLS broker, ESP32 firmware, tests, and Docker production configuration used by the working system.

| Monitor | Automate | Control | Verify |
| --- | --- | --- | --- |
| Reservoir temperature, pump state, cooling output, heartbeat | Timezone-aware recurring feeding schedules | Feed now, clean pump, automatic or forced cooling | Signed device results, command history, alerts, and audit records |

**Quick links:** [Live dashboard](https://feeder.smartfishfeeder.org/) · [Product demo](https://demo.smartfishfeeder.org/) · [Physical demo](https://youtu.be/YY09H4AA6kg) · [User manual](https://github.com/yyq8548/Smart-fish-feeder-digital-control#website-user-manual) · [Technology](https://github.com/yyq8548/Smart-fish-feeder-digital-control#technology-used) · [Command flow](https://github.com/yyq8548/Smart-fish-feeder-digital-control#how-a-command-reaches-the-feeder) · [Production deployment](https://github.com/yyq8548/Smart-fish-feeder-digital-control#production-deployment)

## Product demo

<p align="center">
  <a href="https://demo.smartfishfeeder.org/">
    <img src="docs/images/smart-fish-feeder-control-demo.gif" alt="Feed Now moving from pending to claimed to completed on the Smart Fish Feeder control board" width="900">
  </a>
</p>

The preview runs automatically and shows a signed `FEED_NOW` command moving from pending to claimed to completed. Select it to open the full product demo.

## Live system

**Control board:** [feeder.smartfishfeeder.org](https://feeder.smartfishfeeder.org)

**Physical device video:**

[![Watch the physical smart fish feeder demo](https://img.youtube.com/vi/YY09H4AA6kg/maxresdefault.jpg)](https://youtu.be/YY09H4AA6kg)

The public demo uses sample telemetry and simulated controls. It is isolated from production devices:

```text
username: demo
password: smartfishdemo
```

Select **Try demo** on the sign-in panel for one-click access. The demo account cannot view production telemetry, provision hardware, change schedules, acknowledge production alerts, run reliability jobs, or send commands to a physical ESP32. It also has no access to production usernames, passwords, device credentials, or signing secrets.

## Product tour

### Cloud control for the physical feeder

[![Smart Fish Feeder landing screen and live aquarium control surface](docs/images/dashboard-landing.png)](https://feeder.smartfishfeeder.org)

The landing page keeps the aquarium in view while showing sign-in state, device health, and the next scheduled feeding.

### Live telemetry and temperature history

![Feeder status cards and reservoir temperature history](docs/images/dashboard-telemetry.png)

The control board refreshes every two seconds. It shows reservoir temperature, cooling output, pump state, the last heartbeat, and an ordered temperature history.

### Recurring feeding schedules

![Timezone-aware recurring feeding schedule editor](docs/images/dashboard-schedule.png)

Customers can choose feeding days, a local time, and a grace period, then pause or delete the saved schedule. The public demo shows the same screen in read-only mode.

### Device controls, results, and alerts

![Physical device commands, completed results, and recent alerts](docs/images/dashboard-controls.png)

Manual commands require confirmation. The database records each stage of the request, and the dashboard distinguishes pending commands from signed completion results returned by the ESP32.


## Website user manual

### Customer sign-up and device pairing

1. Select **Create account**, enter an email address, and choose a password with at least 12 characters, uppercase, lowercase, and a number.
2. Open the time-limited verification link sent by the control board, then sign in with the verified email address.
3. Select **Scan setup QR**, choose a photo of the feeder label, or enter the device UID and one-time proof-of-possession manually.
4. Confirm that the feeder appears under **Selected device**. Until a feeder is paired, the account stays empty and physical controls remain disabled.

A customer can see and control only the devices claimed by that account. The claim expires and is consumed atomically, so the same QR cannot be reused.

Use **Create transfer link** when another verified customer needs to take ownership without disconnecting the feeder. The current owner can cancel a link that has not been used. **Remove selected feeder from this account** releases the feeder and returns a new expiring proof. **Forgot password?** sends a single-use reset link without revealing whether the email address is registered.

### 1. Sign in

1. Open [the live control board](https://feeder.smartfishfeeder.org).
2. Select **Try demo** for the public simulator, sign in with a verified customer email, or enter private operator credentials supplied by the system owner.
3. Select **Sign in** when using manually entered credentials.
4. Confirm that the header changes from **Sign In Required** to the current system state.

The browser exchanges the credentials for a short-lived access token. The token is kept only in the current browser tab and is removed when the operator signs out.

### 2. Select a feeder

Use **Selected device** to choose the feeder you want to monitor or operate. Every metric, chart, alert, command, and history entry on the page is filtered to that device.

Always verify the selected device UID before issuing a physical command.

### 3. Check device status

Review the four status cards before operating the feeder:

| Card | Meaning |
| --- | --- |
| Reservoir Temperature | Latest accepted DS18B20 reading |
| Cooling | Current cooling output state |
| Pump State | `IDLE`, `FEEDING`, `CLEANING`, or `ERROR` |
| Last Seen | Time of the latest accepted device event |

The **Temperature History** chart shows recent ordered telemetry. An offline banner or stale **Last Seen** value means actuator controls will remain disabled.

### 4. Create a feeding schedule

1. Select **Schedule** in the top navigation.
2. Enter a descriptive schedule name and feeding time.
3. Confirm the IANA timezone, such as `America/New_York`.
4. Choose the weekdays on which the schedule should run.
5. Set a grace period between `1` and `180` minutes.
6. Keep **Start this schedule immediately** selected, then choose **Add schedule**.

Saved schedules can be paused, re-enabled, or deleted without changing other feeder settings. Schedules belong to the selected physical feeder, so verify the device before saving. The public demo is read-only and does not create persistent schedules.

### 5. Feed now

1. Confirm that the selected device is online and its pump state is `IDLE`.
2. Enter a feed duration between `500` and `60,000` milliseconds.
3. Select **Feed now**.
4. Read the confirmation dialog carefully and approve it.
5. Watch **Command history** for the final result.

The ESP32 runs the pump forward to dispense food, pauses for safety, reverses the pump to clean the tube, and then returns to idle.

### 6. Clean the pump

1. Confirm that the mechanism can operate safely.
2. Enter a cleaning duration between `500` and `60,000` milliseconds.
3. Select **Clean pump** and approve the confirmation dialog.
4. Wait for a terminal command result before sending another pump command.

The cleaning command operates the pump in reverse without running a complete feeding cycle.

### 7. Change cooling mode

Choose one of the following controls and confirm the request:

| Website control | Behavior |
| --- | --- |
| Automatic | ESP32 manages cooling with the configured temperature hysteresis |
| Force on | Enables the cooling output continuously |
| Force off | Disables the cooling output continuously |

Use forced modes only for supervised operation. Return the device to **Automatic** for normal unattended temperature control.

### 8. Read command history

Every accepted request is recorded with its command type, creation time, expiration time, status, and device result.

| Status | Meaning |
| --- | --- |
| `PENDING` | Stored by the cloud and waiting for the device |
| `CLAIMED` | Delivered to and accepted by the device |
| `COMPLETED` | Physical operation finished successfully |
| `FAILED` | Device rejected or could not complete the operation |
| `EXPIRED` | Device did not claim the command before its deadline |

Do not assume that an accepted command completed. Wait for `COMPLETED` and read the result text.

### 9. Review alerts

The **Recent alerts** panel displays temperature, sensor, pump, offline, and missed-feeding incidents. Check the timestamp, severity, category, and message before taking action. Resolve the physical cause before repeating a failed command.

### 10. Sign out

Select **Sign out** when finished, especially on a shared computer. Closing the browser tab also removes the in-tab session token.

## Technology used

| Layer | Technology | What it does |
| --- | --- | --- |
| Physical device | ESP32, Arduino, DS18B20, NVS | Reads temperature, drives the pump and cooling output, and blocks command replays after a reboot |
| Messaging | MQTT, Mosquitto, TLS 1.2+, HMAC-SHA256 | Moves signed telemetry, commands, and results between each feeder and the cloud |
| Backend | Python, FastAPI, SQLAlchemy, Alembic, SQLite | Handles accounts, device ownership, schedules, alerts, command state, and persistent data |
| Dashboard | HTML, CSS, JavaScript, Chart.js | Shows live conditions and lets an authenticated user schedule or operate a feeder |
| Delivery and testing | Docker Compose, Traefik, GitHub Actions, Pytest, Vitest, Wokwi | Runs the production stack and checks the API, browser, firmware, containers, and virtual hardware |

## What the website controls

| Dashboard action | Cloud command | ESP32 behavior | Expected result |
| --- | --- | --- | --- |
| Scheduled feeding | Due schedule execution | Signed feed command at the configured local time | Recorded execution and terminal result |
| Feed now | `FEED_NOW` | Pump forward, safety pause, reverse clean, idle | Completed or failed feeding cycle |
| Clean pump | `CLEAN_PUMP` | Pump reverse for the requested duration | Completed or failed cleaning cycle |
| Automatic cooling | `SET_COOLING: AUTO` | Temperature-controlled cooling | Automatic mode enabled |
| Force cooling on | `SET_COOLING: FORCED_ON` | Cooling driver enabled | Output enabled |
| Force cooling off | `SET_COOLING: FORCED_OFF` | Cooling driver disabled | Output disabled |

The authenticated API also handles missed feedings, alert acknowledgement, credential rotation, and device provisioning.

### What the public demo includes

| Demo feature | What visitors can see or do |
| --- | --- |
| Simulated feeder | One online device named **Public Demo Feeder** with UID `demo-feeder-001` |
| Sample telemetry | 12 generated reservoir readings from 4.2 &deg;C to 5.6 &deg;C, including cooling and pump-state changes |
| Sample alert | A resolved warning showing how a 5.6 &deg;C temperature excursion appears |
| Command history | Completed automatic-cooling, pump-cleaning, and feeding examples |
| Interactive controls | Submit feed, clean, and cooling commands and immediately see a simulated `COMPLETED` result |
| Schedule preview | View the complete scheduling interface without creating persistent production schedules |

The public demo never enters the physical control path. Demo commands stay in server memory; they are not written to the production command database or published to MQTT. A demo session cannot discover real device identifiers or data. Production reads return `404`, and production changes return `403`. The backend regenerates the sample data and clears interactive demo history whenever it restarts.

> **Demo safety:** A successful demo command proves the website workflow, not that a physical feeder moved. Only a private operator account can issue durable commands to an authenticated ESP32.

| Service | Address | Purpose |
| --- | --- | --- |
| Web control board | `https://feeder.smartfishfeeder.org` | Operator monitoring and physical-device controls |
| Health check | `https://feeder.smartfishfeeder.org/health` | Dashboard availability |
| Backend API | `https://feeder.smartfishfeeder.org/api` | Authenticated application API |
| ESP32 broker | `mqtt.smartfishfeeder.org:8883` | Authenticated MQTT over TLS |

## Connect a physical ESP32

The ESP32 connects directly to the production broker over Wi-Fi; it does not need to remain connected to a computer after flashing.

To manufacture a new unit, install `backend/requirements-dev.txt`, keep the administrator password in an environment variable, and run:

```powershell
$secureAdminPassword = Read-Host "Administrator password" -AsSecureString
$env:FISH_FEEDER_ADMIN_PASSWORD = [Net.NetworkCredential]::new("", $secureAdminPassword).Password
python scripts/manufacture_device.py `
  --api-url https://feeder.smartfishfeeder.org/api `
  --admin-username admin `
  --device-uid feeder-101 `
  --name "Reef feeder 101" `
  --mqtt-host mqtt.smartfishfeeder.org `
  --mqtt-root-ca-file firmware/certificates/isrg-root-x1.pem `
  --output-dir build/manufacturing/feeder-101
Remove-Item Env:FISH_FEEDER_ADMIN_PASSWORD
```

In a non-interactive shell, set `FISH_FEEDER_ADMIN_PASSWORD` to the plaintext value only for the lifetime of the process. The command does not accept the password as an argument. It creates a printable claim label and QR, a protected device-secret file, a firmware header, and server-registration snippets. The QR contains only the expiring one-time claim URL. It does not contain the API key, MQTT password, or HMAC secret. Keep the rest of the bundle private and delete temporary plaintext copies after commissioning.

The production MQTT endpoint currently chains to Let's Encrypt's
**ISRG Root X1**, stored at
`firmware/certificates/isrg-root-x1.pem`. The Amazon root under
`simulation/esp32-mqtt/` belongs only to the default Wokwi test broker and must
not be copied into production firmware.

1. Copy `firmware/esp32_mqtt/feeder_secrets.example.h` to `firmware/esp32_mqtt/feeder_secrets.h`.
2. For self-service setup, leave the Wi-Fi values empty and configure the generated per-device SoftAP password. The customer enters home Wi-Fi through the feeder's local setup page.
3. Set the MQTT host to `mqtt.smartfishfeeder.org` and the port to `8883`.
4. Enable verified TLS and keep insecure TLS disabled.
5. Add the provisioned device UID, MQTT username/password, HMAC shared secret, and appropriate trusted root CA.
6. Compile and flash `firmware/esp32_mqtt/esp32_mqtt.ino`.
7. Commission the sensor first, then low-voltage outputs, and finally unloaded pump and cooling hardware.
8. Confirm that telemetry appears on the website before enabling actuators.
9. Test every command with the mechanism unloaded and supervised.

Never commit `feeder_secrets.h`. Follow the [physical commissioning checklist](docs/physical_commissioning.md) and [wiring guide](docs/wiring.md#networked-esp32-control-wiring) before connecting powered hardware.

To validate the complete cloud command loop without a pump or external power
supply, use the [ESP32-S3 no-load bench test](docs/esp32s3_bench_test.md).
The [August 2026 physical test record](docs/physical_esp32s3_test_record_2026-08-01.md)
documents a successful production Dashboard-to-ESP32-to-Dashboard run.

### ESP32 pin map

| ESP32 pin | Connected component | Purpose |
| --- | --- | --- |
| GPIO 4 | DS18B20 | Reservoir temperature |
| GPIO 18 | Local feed button | Offline/manual feed input |
| GPIO 25 | Cooling driver | Peltier or cooling relay control |
| GPIO 26 | Pump driver forward | Dispense direction |
| GPIO 27 | Pump driver reverse | Tube-cleaning direction |
| GPIO 33 | Pump enable | Motor-driver enable |
| GPIO 0 | Provisioning reset | Hold low for three seconds during boot to clear Wi-Fi and reopen setup mode |

## How a command reaches the feeder

```text
Operator browser
    |
    | HTTPS + short-lived JWT
    v
FastAPI control service -----> SQLite command and audit records
    |
    | signed pending command
    v
MQTT bridge -----> Mosquitto TLS broker -----> ESP32
                                              |
                                              | GPIO
                                              v
                              Pump, cooling driver, sensor

ESP32 ---- signed telemetry and result ----> MQTT bridge ----> FastAPI
                                                              |
                                                              v
                                                       Updated website
```

Commands are short-lived and non-retained. The ESP32 verifies the HMAC-SHA256 signature, expiration time, and monotonic command ID before operating hardware. It stores the accepted-command watermark in NVS so a reboot cannot replay an old feed instruction.

## Safety behavior

- Physical controls are disabled while the selected device is offline.
- Every actuator command requires operator confirmation.
- Feed and cleaning durations are validated by both the website and API.
- Manual commands expire instead of waiting indefinitely for a disconnected device.
- MQTT commands use QoS 1 and are never retained.
- Idempotency and replay protection prevent duplicate actuation.
- Invalid signatures, stale timestamps, expired commands, and out-of-order events are rejected.
- Sensor failure disables automatic cooling and creates an alert.
- The local physical feed button remains available without the website.

Software safeguards do not replace fuses, isolation, current limits, electrical protection, or supervised commissioning.


## Production deployment

The production profile exposes only HTTPS and authenticated MQTT/TLS. Docker keeps the backend, dashboard, bridge, database, and plaintext broker listener on private networks.

```bash
cp .env.production.example .env.production
chmod 600 .env.production

docker compose \
  --env-file .env.production \
  -f docker-compose.production.yml \
  config --quiet

docker compose \
  --env-file .env.production \
  -f docker-compose.production.yml \
  up -d --build
```

Replace every placeholder with a unique, high-entropy value. Configure separate DNS records for the dashboard and MQTT broker, then follow the [single-VPS deployment guide](docs/cloud_deployment.md).

## Security and reliability

- Argon2 operator password hashing and short-lived JWT sessions
- Per-device API and MQTT credentials
- HMAC-SHA256 telemetry, command, and result signatures
- TLS certificate and hostname verification
- Per-device MQTT topic ACLs
- Rate limiting, timestamp validation, monotonic ordering, and idempotency
- Durable devices, telemetry, schedules, executions, commands, and alerts
- ESP32 NVS replay protection and terminal-result retry behavior
- Alembic database migrations and container health checks
- SQLite WAL, a 10-second busy timeout, bounded lock retries, and read-only empty command polls
- Five-minute host monitoring for public endpoints, MQTT TLS, Resend, containers, backend errors, and offline devices
- Isolated backup restore drills with schema, integrity, row-count, and rollback evidence

## Automated verification

Every pull request runs the following GitHub Actions checks:

- Ruff formatting and linting
- Strict mypy type checking
- 99 Python backend, SMTP onboarding, SQLite concurrency, secure device lifecycle, monitoring, restore, manufacturing, and Wokwi contract tests
- 39 dashboard tests covering live, demo, QR claims, customer onboarding, schedule management, empty, and failed API states
- Browser-driven dashboard-to-Wokwi closed-loop verification
- Python and JavaScript dependency vulnerability audits
- Plaintext and verified-TLS ESP32 firmware compilation
- Wokwi sensor, hysteresis, and pump-cycle simulation when its token is configured
- Development and production Docker configuration validation
- Complete Docker Compose build and end-to-end smoke test

The current local suite measures 91.17% Python coverage and 84.53% dashboard line coverage.

The ESP32-S3 readiness-policy contract compiles and runs a small native C++
harness. Linux CI provides `g++`; on Windows install the supported tool-managed
fallback once with `winget install --id BrechtSanders.WinLibs.POSIX.UCRT --exact`.
The test resolves this Winget installation automatically, so no manual PATH edit
is required.

## Main APIs

| Area | Endpoints |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/token`, password reset, `GET /users/me` |
| Devices | `POST/GET /devices`, `POST /devices/claim`, claim/transfer cancellation, key rotation, revocation, and reactivation |
| Telemetry | `POST/GET /telemetry`, `GET /device-status` |
| Schedules | `POST/GET /devices/{uid}/schedules`, `PATCH/DELETE /schedules/{id}` |
| Operations | `GET /feeding-executions`, `GET /alerts`, `POST /alerts/{id}/acknowledge` |
| Commands | `POST/GET /devices/{uid}/commands`, `POST /device-commands/claim`, `POST /device-commands/{id}/complete` |
| Reliability | `POST /reliability/scan` plus automatic schedule and offline scanning |

## Repository map

```text
backend/                       FastAPI service, database, migrations, tests
dashboard/                     Browser control board and frontend tests
firmware/esp32_mqtt/           Physical ESP32 MQTT/TLS firmware
firmware/sketch.ino            Preserved original Arduino Mega prototype
mock_device/                   Local device simulator and MQTT bridge
simulation/esp32-mqtt/         Wokwi ESP32 virtual hardware
simulation/esp32s3-bench/      Public ESP32-S3 no-load circuit preview
scripts/manufacture_device.py  One-command device bundle and claim-QR generator
scripts/production_monitor.py  Host-level health, log, offline-device, and email alert monitor
scripts/production_restore_drill.sh  Isolated SQLite restore and evidence report
deploy/                        Production proxy, broker, ACL, and health files
docs/cloud_deployment.md       VPS, DNS, TLS, secrets, and operations guide
docs/production_monitoring.md  Timer installation, checks, alert behavior, and diagnostics
docs/backup_restore_drill.md   Non-destructive database restore exercise
docs/wiring.md                 ESP32-to-hardware wiring map
docs/physical_commissioning.md Safe physical bring-up procedure
docs/physical_acceptance_checklist.md Evidence-oriented first-unit acceptance
docs/provisioning_without_hardware.md Implemented onboarding and remaining physical acceptance
docker-compose.yml             Complete local demonstration stack
docker-compose.production.yml  HTTPS and MQTT/TLS production stack
```

## Additional demonstrations

- [ESP32-S3 bench Wokwi simulation](https://wokwi.com/projects/470590144176819201)
- [ESP32-S3 bench simulation instructions](simulation/esp32s3-bench/README.md)
- [ESP32 MQTT Wokwi simulation](https://wokwi.com/projects/470496652964814849)
- [ESP32 MQTT simulation instructions](simulation/esp32-mqtt/README.md)
- [Legacy Arduino Mega Wokwi simulation](https://wokwi.com/projects/468425567572330497)
