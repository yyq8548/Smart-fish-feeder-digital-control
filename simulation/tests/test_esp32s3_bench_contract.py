import hashlib
import os
import re
import shutil
import ssl
import subprocess
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FIRMWARE = ROOT / "firmware" / "esp32_mqtt" / "esp32_mqtt.ino"
READINESS_POLICY = ROOT / "firmware" / "esp32_mqtt" / "sensor_readiness_policy.h"


def _native_cpp_compiler() -> str | None:
    for compiler_name in ("g++", "c++"):
        compiler = shutil.which(compiler_name)
        if compiler is not None:
            return compiler

    local_app_data = os.environ.get("LOCALAPPDATA")
    if local_app_data is None:
        return None

    winget_packages = Path(local_app_data) / "Microsoft" / "WinGet" / "Packages"
    for compiler in sorted(winget_packages.glob("BrechtSanders.WinLibs.POSIX.UCRT_*/mingw64/bin/g++.exe")):
        if compiler.is_file():
            return str(compiler)
    return None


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
    assert ("BENCH_TEMPERATURE_MIN_C + normalized * " "(BENCH_TEMPERATURE_MAX_C - BENCH_TEMPERATURE_MIN_C)") in source


def test_bench_mode_skips_ds18b20_initialization_and_prints_pin_map() -> None:
    source = _source()
    assert "#if !FEEDER_BENCH_S3\n  temperatureSensor.begin();" in source
    assert 'Serial.println("ESP32-S3 bench mode enabled");' in source
    assert 'Serial.printf("Bench pins: ADC=%u cooling=%u enable=%u forward=%u reverse=%u\\n"' in source


def test_native_cpp_compiler_resolves_winget_winlibs_without_path(monkeypatch, tmp_path: Path) -> None:
    managed_compiler = (
        tmp_path
        / "Microsoft"
        / "WinGet"
        / "Packages"
        / "BrechtSanders.WinLibs.POSIX.UCRT_test"
        / "mingw64"
        / "bin"
        / "g++.exe"
    )
    managed_compiler.parent.mkdir(parents=True)
    managed_compiler.touch()
    monkeypatch.setattr(shutil, "which", lambda _: None)
    monkeypatch.setenv("LOCALAPPDATA", str(tmp_path))

    assert _native_cpp_compiler() == str(managed_compiler)


def test_bench_profile_is_sensor_ready_before_first_command(tmp_path: Path) -> None:
    compiler = _native_cpp_compiler()
    assert compiler is not None, "native g++ is required for readiness-policy behavior coverage"
    compiler_environment = os.environ.copy()
    compiler_environment["PATH"] = f"{Path(compiler).parent}{os.pathsep}{compiler_environment['PATH']}"

    harness = tmp_path / "sensor_readiness_policy_harness.cpp"
    harness.write_text(
        textwrap.dedent(
            """
            #include <cassert>
            #include "sensor_readiness_policy.h"

            int main() {
              assert(feeder::canStartFeedCommand(false) == EXPECT_UNHEALTHY_ALLOWED);
              assert(feeder::canStartCleanCommand(false) == EXPECT_UNHEALTHY_ALLOWED);
              assert(feeder::canStartFeedCommand(true));
              assert(feeder::canStartCleanCommand(true));
              return 0;
            }
            """
        ),
        encoding="utf-8",
    )

    for bench_mode, unhealthy_allowed in ((0, 0), (1, 1)):
        executable = tmp_path / f"sensor_readiness_{bench_mode}.exe"
        compile_result = subprocess.run(
            [
                compiler,
                "-std=c++17",
                f"-DFEEDER_BENCH_S3={bench_mode}",
                f"-DEXPECT_UNHEALTHY_ALLOWED={unhealthy_allowed}",
                "-I",
                str(READINESS_POLICY.parent),
                str(harness),
                "-o",
                str(executable),
            ],
            text=True,
            capture_output=True,
        )
        assert compile_result.returncode == 0, compile_result.stderr
        run_result = subprocess.run([str(executable)], text=True, capture_output=True, env=compiler_environment)
        assert run_result.returncode == 0, run_result.stderr


def test_ci_compiles_the_esp32s3_bench_profile_with_the_pinned_esp32_core() -> None:
    workflow = (ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    assert "Compile ESP32-S3 bench firmware" in workflow
    assert "--fqbn esp32:esp32:esp32s3" in workflow
    assert "build.extra_flags=-DFEEDER_BENCH_S3=1" in workflow
    assert "--build-path /tmp/esp32s3-bench" in workflow
    assert workflow.count("arduino-cli core install esp32:esp32@2.0.17") == 2


def test_ci_compiles_the_esp32s3_bench_profile_with_tls_secrets() -> None:
    workflow = (ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    header_copy = "cp firmware/esp32_mqtt/feeder_secrets.example.h firmware/esp32_mqtt/feeder_secrets.h"
    step_name = "- name: Compile ESP32-S3 bench TLS firmware"
    assert header_copy in workflow
    assert step_name in workflow
    assert workflow.index(step_name) > workflow.index(header_copy)

    step = workflow.split(step_name, maxsplit=1)[1].split("\n      - name:", maxsplit=1)[0]
    assert "--fqbn esp32:esp32:esp32s3" in step
    assert "build.extra_flags=-DFEEDER_BENCH_S3=1" in step
    assert "--build-path /tmp/esp32s3-bench-tls" in step


def test_production_docs_use_the_isrg_root_x1_trust_anchor() -> None:
    certificate_path = ROOT / "firmware" / "certificates" / "isrg-root-x1.pem"
    certificate_pem = certificate_path.read_text(encoding="ascii")
    certificate_der = ssl.PEM_cert_to_DER_cert(certificate_pem)
    fingerprint = hashlib.sha256(certificate_der).hexdigest()
    assert fingerprint == "96bcec06264976f37460779acf28c5a7cfe8a3c0aae11a8ffcee05c0bddf08c6"

    production_argument = "--mqtt-root-ca-file firmware/certificates/isrg-root-x1.pem"
    test_broker_argument = "--mqtt-root-ca-file simulation/esp32-mqtt/amazon-root-ca-1.pem"
    for relative_path in ("README.md", "docs/esp32s3_bench_test.md"):
        documentation = (ROOT / relative_path).read_text(encoding="utf-8")
        assert production_argument in documentation
        assert test_broker_argument not in documentation
