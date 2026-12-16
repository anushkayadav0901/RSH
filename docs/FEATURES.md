> Historical prototype reference retained for provenance. Current RSH status, limitations and submission links are in [README](../README.md). Statements below are not new RSH validation results.

# Feature map

Status terms: **implemented** means a code path exists; **synthetic demo** uses local or seeded data; **integration unverified** means credentials, connected participants or physical equipment have not been exercised end to end for HFG. See [the audit](HFG_AUDIT.md) for source evidence.

| Feature | Problem and user | How it works | Enabler | Current status |
| --- | --- | --- | --- | --- |
| Patient dashboard | One place for patients to see care and safety actions | Mobile-oriented routes link profile, Medical ID, care, SOS and vault | React, TypeScript | Implemented; synthetic demo available |
| Manual SOS and incident tracking | Time-critical request for victims and family | Cancellable countdown, Firestore request, timeline, assignments and messages | React, Firestore | Implemented; live multi-party dispatch unverified |
| Smart Helmet | Hands-busy crash detection for riders | ESP32 sensor payload via local bridge to helmet document; client crash watcher opens SOS | ESP32 bridge, Firestore | Code exists; physical device unverified |
| Incident simulator | Rehearsal without hazardous hardware tests | Admin sensor controls and simulator loop feed test values | React, Firestore or demo | Synthetic demonstration |
| Hospital portal | Staff need incoming context and care queue | Alert and appointment interfaces use cloud data paths | React, Firestore | Implemented; live staff workflow unverified |
| Doctor portal | Clinician needs assigned queue and summary | Provisioned doctor ID selects appointments; consultation form updates care data | React, Firestore | Implemented; live provisioning unverified |
| Health Vault and Medical ID | Scattered patient context | Profile and medical records, owner-scoped file storage rules | Firestore, Storage | Implemented; use only synthetic information in demo |
| Kaya chat | Low-friction health and app guidance | Typed assistant uses server function or safe local fallback | Functions, optional Gemini | Implemented; no diagnostic claim |
| Kaya voice | Accessibility and hands-free navigation | Scribe transcription, explicit command routing, optional spoken response | ElevenLabs, Functions | Code and mocked tests; live API unverified |
| Care discovery and booking | Patients need care access | Hospital listing, departments, appointment booking | React, Firestore, optional Maps | Implemented; showcase/demo data included |
| Safety Circle and helper views | Contact and responder coordination | Contacts, helper alerts and SOS data paths | Firestore | Implemented; live responder network unverified |
| Offline/demo fallback | Present without cloud credentials | Local synthetic state and UI fallbacks | Browser storage | Synthetic demo; no real alert delivery |

The emergency flow never calls India's 112 or 108 services. In a real emergency, call the official number directly.
