# ESP32-S3 Wokwi bench preview

[Run the public simulation](https://wokwi.com/projects/470590144176819201).

This public-safe preview mirrors the physical no-load circuit:

- GPIO1 potentiometer: simulated 2.0–8.0°C
- GPIO5 blue LED: cooling
- GPIO6 yellow LED: pump enable
- GPIO7 green LED: feed/forward
- GPIO15 red LED: clean/reverse
- GPIO18 green button: local feed

Start the simulation, rotate the potentiometer, press `F`, or enter
`FEED_NOW` / `CLEAN_PUMP` in the serial monitor.

The preview deliberately contains no production credentials. It validates the
bench wiring and state sequence, while the private repository test validates
the authenticated Dashboard → MQTT → ESP32 → signed completion path.
