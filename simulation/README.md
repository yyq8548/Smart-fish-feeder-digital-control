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
