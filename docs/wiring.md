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

## No-load ESP32-S3 bench circuit

The Freenove ESP32-S3 test circuit uses a different, S3-safe pin map and
simulates temperature with a potentiometer. It does not replace the production
DS18B20 or actuator-driver wiring.

Follow [ESP32-S3 Bench-to-Dashboard Test](esp32s3_bench_test.md).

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
