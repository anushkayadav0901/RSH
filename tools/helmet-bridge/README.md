# Helmet HTTP to Firestore bridge

This adapter polls an external ESP32 JSON endpoint, default http://192.168.4.1/data, every two seconds and writes helmets/{ownerUid}. Its matching HTTP firmware is **not included**. The supplied serial sketch is a separate path. [Hardware audit](../../docs/IOT_AND_SMART_HELMET.md).

## Setup (isolated test project only)

From repository root:

```powershell
npm ci --prefix tools/helmet-bridge
$env:HELMET_OWNER_UID='YOUR_TEST_FIREBASE_UID'
cd tools/helmet-bridge
node helmet-bridge.mjs
```

Before running, place your test-project Admin service-account file at `tools/helmet-bridge/serviceAccountKey.json` (ignored). Never commit it. Confirm HELMET_URL in the script against your actual device endpoint. The host needs both device network access and internet, e.g. device Wi-Fi plus another uplink. Do not run this against production or generate real alerts during evaluation.

The bridge normalizes bpm/spo2/vibration/ultrasonic/GPS/accel/gyro fields and writes crashEvent when the device accident field is nonempty and not Safe, with a 30-second cooldown. Its severity is a vibration heuristic, not calibrated medical triage. The battery 90 field is an inherited placeholder. Partial nested sensor fields and unknown accident strings need validation before physical use. Cloud write failures are logged; there is no durable offline queue.

The Admin SDK bypasses Firestore rules. A permission error concerns credential/IAM/project configuration, not client rules. No SMS ingestion endpoint or government dispatch integration is implemented here. Missing device and credentials mean hardware testing remains unverified.
