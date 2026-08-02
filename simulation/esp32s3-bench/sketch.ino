// Smart Fish Feeder ESP32-S3 no-load Wokwi preview.
// This public sketch contains no Wi-Fi, MQTT, device, or signing credentials.

constexpr uint8_t TEMPERATURE_ADC_PIN = 1;
constexpr uint8_t COOLING_LED_PIN = 5;
constexpr uint8_t PUMP_ENABLE_LED_PIN = 6;
constexpr uint8_t FEED_FORWARD_LED_PIN = 7;
constexpr uint8_t CLEAN_REVERSE_LED_PIN = 15;
constexpr uint8_t LOCAL_FEED_BUTTON_PIN = 18;

constexpr float MIN_TEMPERATURE_C = 2.0F;
constexpr float MAX_TEMPERATURE_C = 8.0F;
constexpr float COOLING_ON_C = 5.0F;
constexpr float COOLING_OFF_C = 3.0F;

// Short preview timings keep the sequence visible even when Wokwi runs slower
// than real time. Production durations remain in firmware/esp32_mqtt.
constexpr unsigned long FORWARD_DURATION_MS = 150;
constexpr unsigned long PAUSE_DURATION_MS = 50;
constexpr unsigned long REVERSE_DURATION_MS = 150;
constexpr unsigned long TELEMETRY_INTERVAL_MS = 100;

enum class CycleState {
  IDLE,
  FEED_FORWARD,
  FEED_PAUSE,
  FEED_REVERSE,
  CLEAN_REVERSE
};

CycleState cycleState = CycleState::IDLE;
unsigned long stateStartedAt = 0;
unsigned long lastTelemetryAt = 0;
bool coolingOn = false;
bool previousButtonHigh = true;

void setPumpOutputs(bool enabled, bool forward, bool reverse) {
  digitalWrite(PUMP_ENABLE_LED_PIN, enabled ? HIGH : LOW);
  digitalWrite(FEED_FORWARD_LED_PIN, forward ? HIGH : LOW);
  digitalWrite(CLEAN_REVERSE_LED_PIN, reverse ? HIGH : LOW);
}

void enterState(CycleState nextState) {
  cycleState = nextState;
  stateStartedAt = millis();

  switch (cycleState) {
    case CycleState::IDLE:
      setPumpOutputs(false, false, false);
      Serial.println("RESULT COMPLETED | outputs idle");
      break;
    case CycleState::FEED_FORWARD:
      setPumpOutputs(true, true, false);
      Serial.println("STATE FEED_FORWARD | enable + green");
      break;
    case CycleState::FEED_PAUSE:
      setPumpOutputs(false, false, false);
      Serial.println("STATE FEED_PAUSE | outputs idle");
      break;
    case CycleState::FEED_REVERSE:
      setPumpOutputs(true, false, true);
      Serial.println("STATE FEED_REVERSE | enable + red");
      break;
    case CycleState::CLEAN_REVERSE:
      setPumpOutputs(true, false, true);
      Serial.println("STATE CLEAN_REVERSE | enable + red");
      break;
  }
}

void startFeedCycle() {
  if (cycleState != CycleState::IDLE) {
    Serial.println("COMMAND REJECTED | cycle already running");
    return;
  }
  Serial.println("COMMAND FEED_NOW | accepted");
  enterState(CycleState::FEED_FORWARD);
}

void startCleanCycle() {
  if (cycleState != CycleState::IDLE) {
    Serial.println("COMMAND REJECTED | cycle already running");
    return;
  }
  Serial.println("COMMAND CLEAN_PUMP | accepted");
  enterState(CycleState::CLEAN_REVERSE);
}

float readTemperatureC() {
  const int raw = analogRead(TEMPERATURE_ADC_PIN);
  const float normalized = static_cast<float>(raw) / 4095.0F;
  return MIN_TEMPERATURE_C + normalized * (MAX_TEMPERATURE_C - MIN_TEMPERATURE_C);
}

void updateCooling(float temperatureC) {
  if (!coolingOn && temperatureC > COOLING_ON_C) {
    coolingOn = true;
  } else if (coolingOn && temperatureC < COOLING_OFF_C) {
    coolingOn = false;
  }
  digitalWrite(COOLING_LED_PIN, coolingOn ? HIGH : LOW);
}

void updateCycle() {
  const unsigned long elapsed = millis() - stateStartedAt;
  switch (cycleState) {
    case CycleState::FEED_FORWARD:
      if (elapsed >= FORWARD_DURATION_MS) {
        enterState(CycleState::FEED_PAUSE);
      }
      break;
    case CycleState::FEED_PAUSE:
      if (elapsed >= PAUSE_DURATION_MS) {
        enterState(CycleState::FEED_REVERSE);
      }
      break;
    case CycleState::FEED_REVERSE:
    case CycleState::CLEAN_REVERSE:
      if (elapsed >= REVERSE_DURATION_MS) {
        enterState(CycleState::IDLE);
      }
      break;
    case CycleState::IDLE:
      break;
  }
}

void readSerialCommand() {
  if (!Serial.available()) {
    return;
  }

  String command = Serial.readStringUntil('\n');
  command.trim();
  command.toUpperCase();
  if (command == "FEED_NOW") {
    startFeedCycle();
  } else if (command == "CLEAN_PUMP") {
    startCleanCycle();
  } else if (command.length() > 0) {
    Serial.println("Use FEED_NOW or CLEAN_PUMP");
  }
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);

  pinMode(TEMPERATURE_ADC_PIN, INPUT);
  pinMode(COOLING_LED_PIN, OUTPUT);
  pinMode(PUMP_ENABLE_LED_PIN, OUTPUT);
  pinMode(FEED_FORWARD_LED_PIN, OUTPUT);
  pinMode(CLEAN_REVERSE_LED_PIN, OUTPUT);
  pinMode(LOCAL_FEED_BUTTON_PIN, INPUT_PULLUP);

  digitalWrite(COOLING_LED_PIN, LOW);
  setPumpOutputs(false, false, false);

  Serial.println("Smart Fish Feeder | ESP32-S3 bench preview");
  Serial.println("Turn the potentiometer or enter FEED_NOW / CLEAN_PUMP.");
  Serial.println("Press F (green button) for a local feed cycle.");
}

void loop() {
  const float temperatureC = readTemperatureC();
  updateCooling(temperatureC);
  updateCycle();
  readSerialCommand();

  const bool buttonHigh = digitalRead(LOCAL_FEED_BUTTON_PIN) == HIGH;
  if (previousButtonHigh && !buttonHigh) {
    startFeedCycle();
  }
  previousButtonHigh = buttonHigh;

  if (millis() - lastTelemetryAt >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryAt = millis();
    Serial.print("TELEMETRY temperature=");
    Serial.print(temperatureC, 2);
    Serial.print("C cooling=");
    Serial.print(coolingOn ? "ON" : "OFF");
    Serial.print(" state=");
    Serial.println(static_cast<int>(cycleState));
  }

  delay(10);
}
