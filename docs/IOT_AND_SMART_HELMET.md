# Smart Helmet: supplied code, wiring and missing evidence

## Two different paths — do not conflate them

| Path | Supplied | Missing / unverified |
| --- | --- | --- |
| ESP32 HTTP → Node → Firestore → browser | tools/helmet-bridge/helmet-bridge.mjs; owner document listener; SOS watcher | Matching ESP32 HTTP firmware, board variant, as-built wiring and physical test |
| Serial sensor sketch → Python → ML API | iot/smart_helmet_sos.ino; ml_service/arduino_bridge.py; FastAPI and joblib assets | Tested board compatibility, reliable sample rate, GPS forwarding, road-crash validation |

The HTTP adapter expects bpm, spo2, vibrationValue, ultrasonic, lat/lng with gps_valid, accident, accel/gyro, gsm and relay fields. Supporting a field is not proof of the corresponding sensor or modem. The adapter's battery value of 90 is a legacy placeholder, not measured battery telemetry. Firmware for that JSON endpoint is not included.

## Wiring inferred from the supplied serial sketch

```mermaid
flowchart LR
  GPS[GPS receiver - model unspecified] -->|SoftwareSerial 9600 baud| MCU[Arduino-style sketch]
  IMU[MPU6050 - optional] -->|I2C address 0x68| MCU
  MCU -->|USB serial CSV 9600 baud| HOST[Python bridge]
  HOST --> API[FastAPI research model]
  API --> URL[Printed SOS URL]
```

`SoftwareSerial gpsSerial(4, 3)` means receive pin 4 and transmit pin 3 under that library's constructor convention; the sketch's comments disagree. I2C comments mention A4/A5, which are Arduino-style board pins, not a verified ESP32 pin map. `Wire.begin()` uses board defaults. Do not blindly wire an ESP32 from these comments. Confirm board/library support and logic levels before connecting hardware.

`USE_MPU6050` is commented out. Default firmware emits simulated normal values and periodic crash spikes. With the flag enabled it reads MPU6050 acceleration/gyro, using 16384 LSB/g and 131 LSB/(degree/second). GPS values are read but not included in the six-field CSV. The nominal 20 ms loop plus 9600-baud text output may not achieve 50 Hz; actual timing is unmeasured. No modem SMS firmware or verified gsmIngest endpoint is supplied.

## Hardware inventory and planning costs

| Part | Confirmed from source | Rough INR allowance |
| --- | --- | ---: |
| ESP32-class development board | HTTP bridge expectation only; variant pending | 400–900 |
| MPU6050 module | Explicit conditional code; default simulated | 150–300 |
| GPS receiver | TinyGPS++ integration; model unknown | 500–1,000 |
| Power, cables, enclosure | Final electrical/mechanical design absent | 500–1,000 |
| Additional vitals/vibration/ultrasonic/GSM parts | Data fields only; models unconfirmed | Not included |

Subtotal ₹1,550–3,200 is a planning reserve, not an as-built bill. ESP32 allowance is informed by [Indian board listings](https://findmychips.com/c/development-boards/esp32-esp8266-boards/esp32-development-boards); remaining ranges are unquoted engineering allowances. Excludes protective helmet, host laptop/phone, optional sensors, labour, mobile data, shipping/taxes and certification. Obtain actual quotes after selecting compatible parts.

Power voltage/current, regulator, battery capacity, protection/charging design and runtime are not established. Do not infer them from branding. No build photographs or verified circuit CAD are in this snapshot. `frontend/public/helmet.png` is an illustration, not hardware evidence.

## Bridge setup

See [bridge commands](../tools/helmet-bridge/README.md). It uses a privileged Admin credential and must target an isolated test project. A browser must remain open for its current crash-to-SOS path. Test heartbeat freshness, GPS loss, repeated impacts and units before any rider pilot. Do not induce a real crash or compromise a certified helmet shell.
