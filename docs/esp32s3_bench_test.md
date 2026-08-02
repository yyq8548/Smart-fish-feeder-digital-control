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

Each LED segment requires its own 330 Ω–1 kΩ resistor (470 Ω recommended).
Identify LED-bar polarity with a 1 kΩ resistor before connecting GPIOs.

## Provision, build, and flash

Create a dedicated manufacturing bundle such as `bench-feeder-s3-001` with
the existing manufacturing flow. The password prompt is intentionally a
placeholder secret input: enter an administrator password only at the prompt;
never place it in this file, a shell history, or a command argument.

```powershell
$secureAdminPassword = Read-Host "Administrator password" -AsSecureString
$env:FISH_FEEDER_ADMIN_PASSWORD = [Net.NetworkCredential]::new("", $secureAdminPassword).Password
python scripts/manufacture_device.py `
  --api-url https://feeder.smartfishfeeder.org/api `
  --admin-username admin `
  --device-uid bench-feeder-s3-001 `
  --name "ESP32-S3 bench feeder 001" `
  --mqtt-host mqtt.smartfishfeeder.org `
  --mqtt-root-ca-file firmware/certificates/isrg-root-x1.pem `
  --output-dir build/manufacturing/bench-feeder-s3-001
Remove-Item Env:FISH_FEEDER_ADMIN_PASSWORD
```

`firmware/certificates/isrg-root-x1.pem` is the production trust anchor for
the current Let's Encrypt MQTT certificate chain. Do not substitute
`simulation/esp32-mqtt/amazon-root-ca-1.pem`; that file is only for the
repository's default Wokwi test broker. Before manufacturing a later unit,
verify that the live MQTT certificate still chains to the embedded root.

Before compiling, copy the generated, ignored device header into the firmware
directory:

```powershell
Copy-Item `
  -LiteralPath build\manufacturing\bench-feeder-s3-001\feeder_secrets.h `
  -Destination firmware\esp32_mqtt\feeder_secrets.h
```

Connect the board, enter its serial port when prompted, and compile and upload
the provisioned ESP32-S3 bench image:

```powershell
$benchPort = Read-Host "ESP32-S3 serial port (for example, COM7)"
arduino-cli compile --upload `
  --port $benchPort `
  --fqbn esp32:esp32:esp32s3 `
  --build-property "build.extra_flags=-DFEEDER_BENCH_S3=1" `
  firmware\esp32_mqtt
```

Keep `FEEDER_BENCH_S3=1` on every rebuild and upload. Recompiling without that
flag selects the production/classic ESP32 pins and is unsafe for this bench
wiring. When using Arduino IDE, select **ESP32S3 Dev Module** and define
`FEEDER_BENCH_S3=1` in the build flags before compiling and uploading.

Only after the upload succeeds, enter Wi-Fi through the existing
`FishFeeder-...` SoftAP page and claim the one-time QR with a verified customer
account.

Never commit the generated header, MQTT password, API key, HMAC secret, Wi-Fi
password, or claim bundle.

## Wokwi preview

Open the
[public ESP32-S3 bench simulation](https://wokwi.com/projects/470590144176819201).
It reproduces the bench GPIO map without production credentials. Turn its
potentiometer to change the simulated temperature, press the green button for a
local feeding cycle, or enter `FEED_NOW` and `CLEAN_PUMP` in the serial monitor.

The preview validates ADC mapping, LED wiring, and output sequencing. The
authenticated Dashboard → MQTT → signed-result path remains covered by the
repository's private closed-loop test and the physical acceptance steps below.

## Acceptance

The acceptance path is Dashboard → MQTT → GPIO → signed completion: submit a
dashboard command, verify the corresponding LED states, then verify the ESP32
returns the signed terminal result recorded by the dashboard.

1. Confirm the serial monitor prints `ESP32-S3 bench mode enabled`.
2. Confirm the dashboard shows the bench UID online.
3. Turn the potentiometer and observe temperature updates every two seconds.
4. Test approximately 2.5°C, 5.0°C, and 6.0°C.
5. Submit `FEED_NOW`; observe enable+forward, pause, enable+reverse, then idle.
6. Confirm command history reaches `COMPLETED`.
7. Submit `CLEAN_PUMP`; observe only enable+reverse.
8. Disconnect/reconnect Wi-Fi and reboot; verify recovery without replay.

See the
[August 2026 physical ESP32-S3 test record](physical_esp32s3_test_record_2026-08-01.md)
for a completed production run using this circuit.
