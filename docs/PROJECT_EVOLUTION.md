# Project evolution and source audit

RSH continues the team's Aarogya Raksha SIH, college cloud-computing and Hack for Good prototype. The independent baseline is a source snapshot of HFG `3060b008773b92d591730e3bd447bd73f7cb7a43`. No HFG Git history was copied. Subsequent commits represent actual RSH work with normal Git timestamps.

The previously recorded Downloads/HFG-work checkout was unavailable during this audit. HFG main was inspected through a fresh read-only clone; it was clean. The earlier local voice adapter was uncommitted and is not part of this baseline. No credentials were recovered or copied. Historical successful ElevenLabs calls in the earlier session are not a verification result for RSH.

## Audit findings

- Patient, care, doctor, hospital, Medical ID, Vault, Safety Circle, Firebase, Kaya and voice code retained.
- ESP32 HTTP polling bridge exists, but its matching ESP32 HTTP firmware is absent. The supplied Arduino-style sketch outputs serial CSV and defaults to simulated MPU6050 values. They are separate paths.
- ML inference loads Random Forest joblib assets; older LSTM claims are inaccurate. Training data and reproducible validation splits are absent.
- SOS location parsing accepted nonfinite and out-of-range values; a save failure could say SOS sent. Countdown requests could be reused without promotion to active.
- Emergency collaboration rules grant broad signed-in access. Real medical data and live multi-party use are blocked pending a responder-membership security review and emulator tests.
- Existing screenshots are inherited synthetic local captures, not new RSH screenshots or evidence of live services.
- Dependencies were absent in the new snapshot; installation and validation are recorded in TESTING.md.

Old HFG pitch and scripts are historical artifacts only, not RSH submission materials. Current submission links remain pending. Current team roster must be confirmed independently.
