![Aarogya Raksha — care when every second counts](assets/documentation/banner.svg)

# Aarogya Raksha

**Care when every second counts. AI × IoT × Connected Healthcare.**

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore%20%7C%20Functions%20%7C%20Storage-ffca28?logo=firebase&logoColor=black) ![Status](https://img.shields.io/badge/status-prototype-f25d65)

[![CI](https://github.com/anushkayadav0901/HFG/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/anushkayadav0901/HFG/actions/workflows/ci.yml)

**Navigate:** [Features](#what-the-prototype-contains) · [Architecture](docs/ARCHITECTURE.md) · [Screenshots](#application-screenshots) · [Setup](#run-locally) · [Demo](docs/HFG_DEMO_SCRIPT.md) · [Pitch PDF](docs/HFG_Pitch_Deck.pdf) · [Deployment](docs/DEPLOYMENT.md)

**Health domain | Hack for Good, IBS Hyderabad | Emergency help and everyday care in one place**

Aarogya Raksha began as our Smart India Hackathon healthcare project. This repository is a fresh, independent Hack for Good development copy. It preserves the original mobile-first emergency, care and Smart Helmet vision, then adds a voice path through ElevenLabs. The earlier SIH and college cloud-computing work is acknowledged; the Git history here starts with a new baseline import, not a claim that the project was built from scratch for this event.

## The problem and users

In an accident, a bystander or injured person may struggle to request help, communicate location and medical context, and find a responding hospital quickly. Routine care is also fragmented across booking, records and emergency contacts. Aarogya Raksha serves patients, family contacts, volunteer responders and hospital teams. A low-friction voice interface is especially useful when hands are occupied or the user has limited digital literacy.

The need is real, while this prototype's impact is unmeasured. The [WHO road traffic injuries fact sheet (2026)](https://www.who.int/news-room/fact-sheets/detail/road-traffic-injuries) estimates 1.16 million road deaths globally each year and identifies road injuries as the leading cause of death among ages 5–29. India's [Ministry of Road Transport and Highways, Road Accidents in India 2022](https://morth.nic.in/sites/default/files/RA_2022_30_Oct.pdf) records 4,61,312 reported crashes and 1,68,491 deaths in 2022. These are population-level figures, not outcomes attributable to this app. WHO's [Global report on health equity for persons with disabilities (2022)](https://www.who.int/publications/i/item/9789240063600) estimates 1.3 billion people experience significant disability, reinforcing the value of accessible interaction.

**Vision:** make essential emergency and routine care information easier to reach for patients, families and care teams. **Mission:** demonstrate a connected path from sensor or manual incident input through a safe SOS flow, cloud records and optional voice access. Single-purpose tools address parts of this journey; the gap here is the handoff across them. This is a student engineering prototype, not a clinical system or emergency service.

## What the prototype contains

| Area | Implementation | Status |
| --- | --- | --- |
| Patient app | Dashboard, SOS countdown, care search and appointments, Medical ID, Health Vault, Safety Circle, first-aid content | Implemented; live services require Firebase configuration |
| Emergency coordination | Firestore SOS request, assignment, timeline, hospital alert and chat data paths | Implemented; end-to-end live dispatch needs configured users and deployment verification |
| Smart Helmet | ESP32 data bridge, Firestore helmet document listener, crash rule and optional Python ML severity service | Implemented in code; physical hardware has not been verified in this HFG copy |
| Hospital portal | Alert and appointment UI with demonstration data path | Implemented; staff provisioning and live workflow need verification |
| Doctor portal | New provisioned-doctor queue and consultation summary; synthetic demo queue | Implemented in code; live staff provisioning needs verification |
| Kaya assistant | Gemini server function and local safe-response fallback | Implemented; Gemini requires a server key |
| Aarogya voice | ElevenLabs Scribe transcription and multilingual speech via authenticated Firebase functions; voice SOS and navigation in Kaya | Implemented in code; live ElevenLabs call needs credentials and deployment verification |
| Offline/demo | Local data fallback when Firebase is unconfigured | For synthetic demonstrations only; it does not send real alerts |

The [feature map](docs/FEATURES.md) records each feature's problem, users, enabling technology and verification status.

### Kaya and ElevenLabs

For recording with live voice and synthetic doctors, use the [isolated Firebase and ElevenLabs setup](docs/DEPLOYMENT.md#record-kaya-with-elevenlabs).

**Action-oriented Kaya.** Ask for a dermatologist, follow up with “Is that doctor available tomorrow?”, and open the existing booking screen from a result card. The current bookable directory and generated times are synthetic. Kaya also opens Medical ID, hospital discovery and helmet status, and reads the signed-in user's upcoming appointment, Vault count and active SOS through existing data services. [Kaya’s tool boundaries](docs/AI_AND_VOICE.md) · [Doctor discovery screenshot](docs/screenshots/kaya-doctor-discovery.jpg).

Kaya is the existing health companion. ElevenLabs Scribe transcription and multilingual speech run through authenticated Functions. For example, a user can tap **Talk to Kaya**, say “SOS”, review the existing cancellable SOS countdown and cancel a false alarm. Explicit commands also open hospital discovery, appointments and Health Vault; general questions remain in Kaya. This voice layer can reduce taps when a screen is difficult to use. It requires an open page, microphone permission, a network connection and valid deployed credentials. [Voice design](docs/AI_AND_VOICE.md).

### Emergency and IoT

The Smart Helmet code path is **ESP32 sensors → local bridge → Firestore helmet document → crash watcher → SOS countdown**. The admin simulator is a separate synthetic test path. The optional Python severity model is research code, not certified clinical triage. [Smart Helmet](docs/IOT_AND_SMART_HELMET.md) · [Emergency workflow](docs/EMERGENCY_WORKFLOW.md).

When a recent voice session exists and the page is visible, a helmet crash route attempts a spoken safety check while the original SOS countdown continues. The user can cancel a false alarm manually. Speech or autoplay failure never blocks the countdown. The browser microphone works only while the page is open and permission is granted. A Smart Helmet bridge can operate separately when its hardware, laptop bridge and Firebase service account are configured. The browser voice feature does not monitor a closed app.

## Architecture

The [architecture guide](docs/ARCHITECTURE.md) contains eight source-aligned Mermaid diagrams: complete system, helmet detection, emergency sequence, Kaya pipeline, voice emergency, Firestore data model, access boundaries and patient journey. See also [database](docs/DATABASE.md) and [security](docs/SECURITY.md).

```mermaid
flowchart LR
  H[ESP32 Smart Helmet] --> B[Local Node bridge]
  B --> F[(Firebase Firestore)]
  P[Patient web / Capacitor app] --> A[Firebase Auth]
  P --> F
  P --> S[Firebase Storage]
  P --> C[Firebase Cloud Functions]
  C --> E[ElevenLabs STT and TTS]
  C --> G[Gemini, optional]
  F --> R[Responder and hospital views]
  P --> M[Python ML service, optional]
```

Voice request: user taps **Talk to Kaya**, grants microphone access, stops recording, and the authenticated function submits the short recording to ElevenLabs Scribe. Explicit commands route to the existing SOS countdown, hospital search, appointments or vault. General questions go to Kaya, which may use Gemini or its local fallback. ElevenLabs generates optional spoken guidance. The manual SOS button and typed chat remain usable if voice, network or microphone access fails. Voice responses omit prescription context before speech is sent to ElevenLabs.

The SOS route starts a cancellation countdown; it is **not** a call to India's 112 or 108 service. In a real emergency, call the official emergency number directly. The app's own helper and hospital alerts depend on configured Firebase data and active participants. Demo mode stores synthetic data locally and must not be presented as a live emergency dispatch.

## Application screenshots

Captures in [`docs/screenshots`](docs/screenshots) show the running local app with synthetic demo data. They are not mockups or evidence of live cloud deployment. Use synthetic profiles only.

| Patient dashboard | Kaya voice controls | SOS countdown |
| :---: | :---: | :---: |
| ![Patient dashboard in local demo](docs/screenshots/patient-dashboard.jpg) | ![Kaya widget with Talk to Kaya control](docs/screenshots/kaya-voice.jpg) | ![Cancellable SOS countdown in local demo](docs/screenshots/sos-countdown.jpg) |

| Hospital portal | Doctor portal | Mobile dashboard |
| :---: | :---: | :---: |
| ![Hospital demo portal](docs/screenshots/hospital-portal.jpg) | ![Doctor synthetic queue](docs/screenshots/doctor-portal.jpg) | ![Mobile patient dashboard](docs/screenshots/mobile-dashboard.jpg) |

[View all ten captures, including the landing page, Health Vault, care discovery and simulator](docs/screenshots/README.md).

## Technology and project layout

The UI uses React 19, TypeScript, Vite, Tailwind CSS and optional Capacitor. Firebase provides the configured Auth, Firestore, Storage and Functions paths. ElevenLabs supplies the implemented voice API integration; Gemini and Maps are optional. `frontend/` holds the app and tests; `backend/functions/` holds server endpoints; `firebase/` holds rules and indexes; `tools/helmet-bridge/` holds the device adapter; `ml_service/` holds research code. Vercel is the intended frontend host, with a new HFG deployment still pending.

## Run locally

Requirements: Node.js 22+, npm, and optionally Python 3.11+ for the ML service.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Without Firebase values, the web app runs in a local demo mode. For live Firebase use, fill the `VITE_FIREBASE_*` values in `frontend/.env.local`, enable Firebase phone authentication and authorised domains, deploy Firestore and Storage rules, and point `VITE_FUNCTIONS_ORIGIN` to the Functions base URL. Do not put private Gemini or ElevenLabs credentials in any `VITE_*` variable.

For Functions:

```powershell
cd backend/functions
npm install
npm run build
```

Set `ELEVENLABS_API_KEY` as a Firebase Functions secret (`firebase functions:secrets:set ELEVENLABS_API_KEY`). Set `ELEVENLABS_VOICE_ID` in the Functions environment to a voice authorised in your ElevenLabs account. `GEMINI_API_KEY` and `MAPS_API_KEY` are optional server-side values for the existing assistant and hospital search proxy. The ElevenLabs API calls use [Scribe transcription](https://elevenlabs.io/docs/api-reference/speech-to-text/convert) and [multilingual text to speech](https://elevenlabs.io/docs/api-reference/text-to-speech/convert/). Neither key is committed.

`frontend/.env.example` lists browser configuration. The helmet bridge needs a private Firebase service account in `tools/helmet-bridge/serviceAccountKey.json`; it is gitignored. Follow [helmet setup](tools/helmet-bridge/README.md). The Python ML service and trained model files are in `ml_service/`; its large training datasets are intentionally excluded from this HFG copy. Read its documentation before using model predictions as anything beyond research demonstration.

## Testing and deployment

[GitHub Actions CI](.github/workflows/ci.yml) runs frontend tests, frontend build and Functions build on Node 22. It does not verify hardware, live Firebase, ElevenLabs or actual emergency response. See the [testing scope](docs/TESTING.md) and [deployment checklist](docs/DEPLOYMENT.md).

```powershell
cd frontend
npm test
npm run build
```

The current native Node test suite covers voice routing, crash classification, voice server errors, network failure and microphone permission denial. These are deterministic unit tests with mocked network behaviour, not a live ElevenLabs, hardware, Firebase or dispatch certification. Run `npm run build` in `backend/functions` before deployment. Deploy the `frontend/` directory to Vercel (using its `vercel.json`) or Firebase Hosting, and the backend functions, rules and indexes to the **same Firebase project**. The Firebase configuration lives in `firebase/firebase.json`; verify its paths and your target project before running `firebase deploy --config firebase/firebase.json`. Set `VITE_FUNCTIONS_ORIGIN` and Firebase browser values on the Vercel project before building. No new HFG deployment is claimed until its URL and services are tested.

The [earlier SIH prototype](https://res-q-med-hospital-emergency.vercel.app) is a reference deployment and may not include the changes in this repository. [HFG source repository](https://github.com/anushkayadav0901/HFG).

## Five-minute judge demo

1. Explain the gap in emergency coordination and show patient dashboard and Medical ID.
2. Show a synthetic crash or the existing helmet data path, clearly labelling simulated sensor values.
3. Tap **Talk to Kaya** and say “SOS”; show the existing cancellable countdown. Cancel this demonstration before any configured alert is sent.
4. Say “find nearby hospital” and show the care route. Show typed chat fallback and first-aid guidance.
5. Explain Firestore alert/assignment paths and the current limits of staff and live hardware verification.

Use synthetic profiles only. Never test by generating real emergency alerts or contacting real services. The [16:9 pitch PDF](docs/HFG_Pitch_Deck.pdf) has a cover plus nine content slides; the [presenter script](docs/HFG_DEMO_SCRIPT.md) gives timing and candid answers for the two-minute questions.

## Safety, feasibility and limits

The cloud architecture supports hosted clients, real-time listeners and server functions, but no measured availability, latency, scale or health outcome is claimed. A realistic next phase would test those properties with staged participants and controlled load. The potential social benefit is a clearer emergency handoff; user and provider evaluation remains future work.

- Firebase Auth protects the voice endpoints; the key stays in a server secret. Storage rules restrict medical files to their owner. The demo mode is local and cannot validate cloud access controls.
- Kaya is general guidance, not a clinician. It must not diagnose or prescribe. The app shows 112 and 108 for urgent care.
- Staff roles require trusted provisioning. The original doctor placeholder has been replaced with a queue tied to a provisioned doctor ID, but its live multi-user workflow is unverified. Some SOS collaboration rules are broader than patient-only access and need a dedicated responder membership model before real patient use. The active-request check reduces duplicate alerts but is not an atomic multi-device lock.
- The original phone OTP UI uses Firebase phone verification when configured. Demo mode accepts synthetic OTP input only and should never be used for real patient records.
- ElevenLabs calls, mobile microphone behaviour, physical helmet data and the new HFG deployment have not yet been verified with production credentials. API and network failures show text/manual alternatives.
- Future work: responder-scoped Firestore policies, end-to-end emulator tests, rate limits on voice calls, clinical review, verified multilingual voice quality, and a consented mobile background service for hardware alerts.

## Roadmap

1. Tighten responder membership, staff provisioning and phone lookup privacy; test rules in Firebase emulators.
2. Verify live ElevenLabs, Firebase and hospital/doctor workflows with consented test accounts.
3. Test physical helmet telemetry and mobile background behaviour safely, including false positives.
4. Conduct accessibility, language quality, usability and clinical safety reviews.
5. Add observability, rate limits and measured reliability before any real-world pilot.

## Attribution and submission

This is a continuation of the team's earlier Aarogya Raksha work for SIH, with a subsequent college CCSA adaptation. Hack for Good work in this repository includes the independent baseline, authenticated ElevenLabs voice layer, command routing, security corrections, tests and this documentation. See [development audit](docs/HFG_AUDIT.md) for the evidence and remaining gaps. Git commit dates are the actual HFG work dates. The code uses Firebase, React, Vite, Google Maps, Gemini, ElevenLabs, Capacitor and Python ML libraries. AI coding assistance was used for implementation and review; generated code was checked against source and tests.

Team names and LinkedIn profile links must be provided by the team before final hackathon submission; they are intentionally not invented here. No licence file was present in the original source snapshot; reuse rights should be confirmed by the original team before third-party distribution.
