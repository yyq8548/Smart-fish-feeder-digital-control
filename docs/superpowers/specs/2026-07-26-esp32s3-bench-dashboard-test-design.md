# ESP32-S3 Bench-to-Dashboard Test Design

## Purpose

Build a low-voltage bench circuit from the user's existing Freenove ESP32-S3,
breadboard, three-pin potentiometer, LED bar, jumper wires, and current-limiting
resistors. The circuit must exercise the same authenticated cloud command path
as the physical feeder without connecting a pump, motor driver, cooling load, or
servo.

The successful demonstration is:

1. the ESP32-S3 connects to the production MQTT/TLS endpoint using a dedicated
   test-device identity;
2. the dashboard displays temperature telemetry derived from the potentiometer;
3. `FEED_NOW` moves through `PENDING`, `CLAIMED`, and `COMPLETED`;
4. four LED segments show the cooling, pump-enable, forward-feed, and
   reverse-clean GPIO states;
5. the ESP32-S3 returns the existing signed terminal result to the cloud.

## Constraints

- No independent 5 V supply is available.
- The SG90 servo must not be connected in this version. Its startup current can
  cause voltage drops, ESP32 resets, and USB-power instability.
- ESP32 GPIOs drive only resistor-limited LED segments.
- The existing production firmware behavior must remain the default.
- Bench-only analog temperature behavior must require an explicit compile-time
  flag.
- Production credentials and generated device secrets must remain outside Git.

## Hardware Architecture

### Power

Power the Freenove ESP32-S3 only through its normal USB connector. Connect the
board's `3V3` and `GND` pins to the breadboard power rails. The bench circuit
uses no 5 V rail.

Before power is applied, verify continuity and polarity. No GPIO may connect
directly to `3V3`, `5V`, or an LED segment without a resistor.

### Pin Assignment

The bench profile uses pins suitable for the ESP32-S3 instead of the classic
ESP32 production mapping:

| ESP32-S3 pin | Bench connection | Meaning |
| --- | --- | --- |
| GPIO1 / ADC1 | Potentiometer center pin | Simulated food temperature |
| GPIO5 | Resistor, then LED segment 1 | Cooling output |
| GPIO6 | Resistor, then LED segment 2 | Pump enable |
| GPIO7 | Resistor, then LED segment 3 | Pump forward / feeding |
| GPIO15 | Resistor, then LED segment 4 | Pump reverse / cleaning |
| GPIO18 | Optional momentary jumper to GND | Local manual feed input |
| GPIO0 | Existing boot/reset behavior only | Provisioning reset |

GPIO26 through GPIO32 are avoided because ESP32-S3 modules commonly reserve
them for flash or PSRAM. GPIO19 and GPIO20 are avoided because they are used by
USB-JTAG on this family.

### Potentiometer

Use the existing three-pin potentiometer:

- one outer pin to `3V3`;
- the other outer pin to `GND`;
- the center wiper to `GPIO1`.

A 10 kΩ potentiometer is preferred, but a typical potentiometer between roughly
5 kΩ and 100 kΩ is suitable for this bench input. Reversing the two outer pins
only reverses the direction in which temperature increases.

### LED Bar

Use four independent segments of the LED bar. Each segment requires its own
330 Ω to 1 kΩ series resistor; 470 Ω is the preferred starting value.

The connection for each segment is:

```text
ESP32-S3 GPIO -> series resistor -> LED anode
LED cathode -> GND
```

The LED bar's internal orientation is not assumed. Before final wiring, identify
each segment with `3V3 -> 1 kΩ resistor -> LED segment -> GND`. If it does not
light, remove power and reverse that segment's polarity. Never test a segment
without the resistor.

### Expected LED Sequence

For `FEED_NOW`:

1. pump-enable and pump-forward segments illuminate;
2. both pump segments turn off for the configured safety pause;
3. pump-enable and pump-reverse segments illuminate;
4. all pump segments turn off;
5. the cloud receives a signed `COMPLETED` result.

The cooling segment follows the existing automatic or forced cooling mode.

## Firmware Design

### Compile-Time Isolation

Add `FEEDER_BENCH_S3`, defaulting to `0`.

When it is `0`, the current DS18B20, classic ESP32 pin mapping, actuator state
machine, and production behavior remain unchanged.

When it is `1`:

- build for `esp32:esp32:esp32s3`;
- apply the bench GPIO mapping;
- initialize GPIO1 as the analog temperature input;
- skip DS18B20 initialization and reads;
- generate a valid temperature from the potentiometer;
- preserve the existing feeding, cleaning, cooling, MQTT, signing, replay
  protection, telemetry queue, and result-retry code.

No separate simplified MQTT client or second feeder state machine will be
created. Reusing the production command path is the point of this test.

### Bench Temperature Source

Every existing two-second sensor interval:

1. take a small fixed number of ADC samples;
2. average the samples to reduce visible jitter;
3. map the 12-bit average from `0..4095` to `2.0..8.0°C`;
4. clamp the result to that range;
5. pass it into the existing sensor-health, cooling, telemetry, and alert path.

The firmware should print one startup line identifying bench mode and the active
pin mapping. This prevents confusing a bench build with a physical-feeder build.

The existing cooling hysteresis remains unchanged:

- below `3.0°C`: automatic cooling turns off;
- exactly `5.0°C`: the previous cooling state is retained;
- above `5.0°C`: automatic cooling turns on.

### Device Identity and Secrets

Use the existing manufacturing and claim workflow to create a dedicated device,
for example `bench-feeder-s3-001`. Its bundle supplies:

- device UID;
- MQTT username and password;
- HMAC shared secret;
- verified MQTT/TLS host and root CA;
- one-time claim QR.

The generated `feeder_secrets.h` remains ignored and local. The public firmware
source contains no production endpoint password or device key.

Wi-Fi can be entered through the existing SoftAP provisioning page. The bench
profile does not add a second provisioning mechanism.

## Cloud Data Flow

```text
Dashboard
  -> HTTPS/JWT request
  -> FastAPI durable command record
  -> MQTT bridge
  -> authenticated MQTT/TLS broker
  -> ESP32-S3 verifies HMAC, expiry, and command ordering
  -> LED GPIO sequence
  -> ESP32-S3 signs command result and telemetry
  -> MQTT bridge
  -> FastAPI/SQLite
  -> Dashboard shows COMPLETED and updated telemetry
```

The test account can access only the claimed bench device. The existing public
demo account cannot send commands to it.

## Failure Behavior

- If the ESP32-S3 cannot join Wi-Fi, it remains in or returns to provisioning
  behavior and never receives a cloud command.
- If MQTT is unavailable, telemetry and terminal results use the existing
  bounded retry queues.
- Invalid, expired, replayed, or incorrectly signed commands do not change LED
  outputs.
- A reboot retains the accepted command watermark in NVS.
- If the potentiometer wire is disconnected, the bench input may settle at an
  endpoint or become noisy. This is a bench limitation and not a substitute for
  the DS18B20-disconnect safety test.
- All pump-related LED outputs must return low after completion or failure.

## Verification

### Automated

Add contract coverage for:

- the compile-time bench flag defaulting off;
- the ESP32-S3 pin mapping;
- the analog temperature range and bench-only read path;
- production DS18B20 behavior remaining present;
- the existing `FEED_NOW` phase order and terminal result path.

Compile both targets in CI:

1. the existing classic ESP32 production/Wokwi build;
2. the ESP32-S3 bench build with `FEEDER_BENCH_S3=1`.

Existing backend, dashboard, MQTT, Wokwi, formatting, typing, security, and
container checks remain required.

### Manual Acceptance

1. With USB disconnected, complete the wiring and inspect every rail.
2. Flash the ESP32-S3 bench build with the dedicated test-device bundle.
3. Provision Wi-Fi and claim the device with a verified customer account.
4. Confirm `ONLINE`, heartbeat, and potentiometer-derived temperature on the
   dashboard.
5. Set the potentiometer near 2.5°C, 5.0°C, and 6.0°C and verify cooling
   hysteresis and expected alerts.
6. Submit `FEED_NOW` from the dashboard and observe the complete LED sequence.
7. Confirm command history reaches `COMPLETED`.
8. Submit `CLEAN_PUMP` and confirm only enable and reverse-clean segments light.
9. Disconnect and restore Wi-Fi; confirm offline detection and reconnection.
10. Reboot the board and confirm it resumes telemetry without replaying the
    completed command.

## Non-Goals

- Driving the SG90 servo from the ESP32 board supply.
- Driving a pump, relay, Peltier device, motor driver, or other inductive load.
- Measuring actual liquid temperature or validating DS18B20 accuracy.
- Proving current capacity, electrical isolation, or production hardware safety.
- Changing dashboard navigation, API contracts, database schema, or production
  deployment.

This bench proves the authenticated software and GPIO-control loop. Physical
load commissioning remains a separate supervised test with an appropriate
driver and independent power supply.
