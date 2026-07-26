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
