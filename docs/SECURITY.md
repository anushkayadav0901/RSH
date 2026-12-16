# Safety, privacy and reliability

Engineering prototype, not certified dispatch or diagnosis. Use synthetic identities, contacts, medical fields and incidents. Do not evaluate against production data.

| Boundary | Existing controls | Gap |
| --- | --- | --- |
| Identity | Firebase Auth; voice Functions verify ID token | Identity alone does not authorize emergency participants |
| Patient/files | Owner-scoped patient and Storage paths | Responder/hospital sharing needs consent and membership design |
| Appointments | Patient/provisioned doctor/hospital checks | Multi-user emulator verification pending |
| Emergency collections | Signed-in checks and some owner-write checks | Broad access to SOS, assignments, chat, timelines and hospital alerts |
| Phone index | Pre-login lookup | Registration-state privacy concern |
| Bridge | Private Admin credential; owner UID environment variable | Admin bypasses rules; least privilege and rotation required |
| Voice | Server-side secret, authenticated requests, body limits | Rate limits, retention and device/language testing pending |
| Reliability | Freshness checks, cancellation, coordinate validation, duplicate precheck | Non-atomic races and browser lifecycle |

The new context panel adds no medical disclosure: origin, timestamp, severity indication and response status only. Existing medical snippets must not be used with real people before participant-scoped authorization is designed and tested. No rules were deployed or modified.

Microphone audio goes to ElevenLabs through the configured voice path. Optional Gemini receives assistant content. Leave the legacy direct-development VITE_GEMINI_API_KEY blank because VITE variables are public. Severity/injury outputs are research indications, not diagnoses. Voice failure never replaces manual controls.

No government dispatch is integrated. Telephone links require user action; never click them during synthetic testing. Ambulance status fields are internal coordination records.

Untested: rain/water ingress, darkness, rural coverage, GPS obstruction, sensor saturation/mounting drift, road vibration, charging/battery safety, crash survivability and background browser/mobile suspension. No measured uptime, accuracy or survival benefit. The serial sketch defaults to simulation; 9600 baud versus nominal 50 Hz and sensor units need bench validation.

Use git archive from a reviewed commit for ZIP submission. It excludes untracked environments and dependencies. Pattern scans do not prove every secret or personal detail is absent; review contents before sharing.
