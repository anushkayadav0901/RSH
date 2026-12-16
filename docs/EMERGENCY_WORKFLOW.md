# Emergency workflow and RSH changes

Manual button, voice command, simulation and helmet telemetry have distinct origin labels. Local demo always displays synthetic context. Existing hardware/mobile source fields remain compatible; optional origin and detection time are added. A route flag does not certify physical hardware.

Elapsed time uses the valid supplied detection timestamp or route initiation time. It is never a survival deadline or ambulance ETA. The watcher carries event time; critical live readings use detection time. Escalation now uses mapped timestamps instead of resetting its reference time every interval.

## Lifecycle

- Manual SOS starts the existing ten-second screen countdown; Send help now skips the delay.
- Helmet events must be fresh (0–60 seconds), not future-dated or repeated. Live critical readings retain the two-reading debounce.
- Countdown reuse now promotes the record to active; active records remain reused.
- Coordinates must be finite and within valid bounds. Zero is valid; absent/invalid coordinates remain null.
- Cancellation sets the synchronous guard before navigation and attempts configured request cancellation.
- Save failure is shown as failure. A saved record is not proof of accepted response.

## Demo

Use blank Firebase values and a synthetic profile. In /#/admin set impact 4.2 G and tilt 120 degrees, then start the engine. The simulator skips cloud writes locally and opens the existing SOS screen. Cancel and verify navigation. Repeat manually and allow the countdown to finish to inspect the synthetic state. Do not dial telephone links.

Hospital fixtures are independent synthetic examples. Buttons change prototype records, not real dispatch. Local SOS objects are transient. See [tests](TESTING.md).

## Remaining gaps

Duplicate prechecks are not atomic across devices. Cancellation during a remote create can race. Background tabs can pause timers. Cloud delivery, push and remote cancellation remain unverified. The inherited live-telemetry path needs timestamp/unit calibration and integration testing.
