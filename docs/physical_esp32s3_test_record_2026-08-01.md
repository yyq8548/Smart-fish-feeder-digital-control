# Physical ESP32-S3 Cloud-Control Test Record

## Result

**PASS** on August 1, 2026 (America/New_York).

The no-load ESP32-S3 bench completed the production cloud-to-hardware loop:

```text
Dashboard -> HTTPS API -> database -> MQTT bridge -> MQTT/TLS broker
          -> physical ESP32-S3 -> GPIO sequence -> signed MQTT result
          -> backend -> Dashboard COMPLETED
```

## Test configuration

| Field | Value |
| --- | --- |
| Device UID | `esp32s3-80b54eead9c4` |
| Board | Freenove ESP32-S3 WROOM, ESP32-S3 revision 0.2 |
| Firmware profile | `FEEDER_BENCH_S3=1` |
| Firmware baseline | `4474060` |
| Network | 2.4 GHz WPA2 phone hotspot |
| Device IP during test | `172.20.10.4` |
| MQTT endpoint | `mqtt.smartfishfeeder.org:8883` |
| TLS trust anchor | `firmware/certificates/isrg-root-x1.pem` |
| Dashboard | `https://feeder.smartfishfeeder.org/` |
| Physical loads | Disconnected; LEDs represented cooling and pump outputs |
| Temperature input | Potentiometer on GPIO1, mapped to 2.0 through 8.0 degrees Celsius |

No Wi-Fi password, API key, MQTT password, HMAC secret, claim proof, or
manufacturing bundle is included in this record.

## Verified observations

1. The ESP32 started its password-protected SoftAP and accepted Wi-Fi
   configuration at `http://192.168.4.1/`.
2. Wi-Fi configuration survived restart, and the board automatically rejoined
   the 2.4 GHz hotspot.
3. The device synchronized time before opening a certificate-verified MQTT/TLS
   connection.
4. The broker authenticated the device-scoped account and accepted signed
   telemetry for `esp32s3-80b54eead9c4`.
5. The production backend ingested telemetry about every five seconds and the
   Dashboard reported the device online.
6. Turning the potentiometer changed the displayed temperature across the
   expected 2.0 through 8.0 degree range.
7. The cooling LED responded to the temperature thresholds and matched the
   cooling state shown by the Dashboard.
8. A verified customer account consumed the one-time claim proof and became
   the device owner.
9. At `2026-08-02T02:08:06Z`, the Dashboard submitted a 1,000 ms `FEED_NOW`
   command.
10. The physical outputs ran enable plus forward, paused, ran enable plus
    reverse, and returned to idle.
11. The ESP32 published the signed terminal result
    `feeding_and_cleaning_completed`.
12. Command history advanced from `PENDING` to `CLAIMED` to `COMPLETED`, and
    the Dashboard returned to pump state `IDLE`.

## Bench GPIO evidence

| GPIO | Bench signal | Observed result |
| --- | --- | --- |
| GPIO1 | Analog temperature input | Dashboard temperature updated correctly |
| GPIO5 | Cooling LED | Followed automatic temperature control |
| GPIO6 | Pump-enable LED | Active during forward and reverse phases |
| GPIO7 | Feed/forward LED | Active during the forward phase |
| GPIO15 | Clean/reverse LED | Active during the reverse-clean phase |

## Scope and limitations

This test validates production account ownership, Wi-Fi provisioning, verified
MQTT/TLS, signed telemetry, remote commands, GPIO sequencing, signed results,
and Dashboard state transitions on a physical ESP32-S3.

It does not validate a powered pump, motor driver, Peltier cooler, DS18B20
sensor, food tubing, or long-duration unattended operation. Those loads must be
commissioned separately with a fused external supply and the
[physical acceptance checklist](physical_acceptance_checklist.md).

## TLS certificate verification

The production MQTT endpoint uses a Let's Encrypt certificate chain. The
physical firmware trusted the repository copy of the self-signed
**ISRG Root X1** certificate:

```text
SHA-256: 96:BC:EC:06:26:49:76:F3:74:60:77:9A:CF:28:C5:A7:
         CF:E8:A3:C0:AA:E1:1A:8F:FC:EE:05:C0:BD:DF:08:C6
Valid:   2015-06-04 through 2035-06-04
```

Before manufacturing later devices, verify the certificate currently served
by `mqtt.smartfishfeeder.org:8883` and confirm that its chain still terminates
at the trust anchor embedded in the firmware. Certificate rotation must never
be handled by enabling insecure TLS.
