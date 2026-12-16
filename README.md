![Aarogya Raksha](assets/documentation/banner.svg)

# Aarogya Raksha

**Care when every second counts.**

An intelligent IoT and AI-powered road accident detection and emergency response ecosystem — an engineering prototype for **Theme 3 — Emergency Care that Saves Crash Victims**, Road Safety Innovation Challenge and Hackathon 2027, IIT Madras.

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore%20%7C%20Functions-ffca28?logo=firebase&logoColor=black) ![Prototype](https://img.shields.io/badge/status-engineering%20prototype-c75b39)

[![CI](https://github.com/anushkayadav0901/RSH/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/anushkayadav0901/RSH/actions/workflows/ci.yml)

**Reviewer starting point:** run the credential-free demo, inspect [testing evidence](docs/TESTING.md), then review [hardware boundaries](docs/IOT_AND_SMART_HELMET.md). Real dispatch, physical crash validation and clinical effectiveness are not established.

## Contents

[01 Theme and Problem](#01-theme-and-problem) · [02 Solution Overview](#02-solution-overview) · [03 How It Works](#03-how-it-works) · [04 Setup and Run](#04-setup-and-run) · [05 Data or Components](#05-data-or-components) · [06 Results, Testing and Limitations](#06-results-testing-and-limitations) · [07 Demo and Pitch Links](#07-demo-and-pitch-links) · [08 Team](#08-team) · [Novelty](#novelty-and-innovation) · [Impact](#road-safety-impact) · [Evidence](#problem-evidence) · [Pilot](#feasibility-and-adoption) · [Scale](#scalability) · [Safety](#safety-privacy-and-reliability) · [Evolution](#project-evolution)

## 01. Theme and Problem

**Theme 3 — Emergency Care that Saves Crash Victims.** A rider may be unable to report a crash, explain their location or communicate essential medical information. Delayed detection and fragmented handoffs between bystanders, emergency contacts and receiving teams can delay timely care, particularly on highways and rural roads.

Primary users are two-wheeler riders and crash victims, highway and rural travellers, bystanders, emergency contacts, hospital emergency teams and first responders. The prototype explores the information handoff after a possible crash; it does not establish a mortality reduction.

## 02. Solution Overview

Aarogya Raksha connects possible crash input, an interruptible SOS flow, available location, medical information and hospital-side coordination records. Optional Kaya voice interaction supports users who cannot easily navigate a screen. General healthcare discovery, appointments and records remain supporting capabilities.

**Intended journey:** crash detection → incident verification → cancellable SOS → authorized emergency information sharing → hospital and responder coordination. Verification currently means user review/cancellation and basic signal checks, not independent confirmation of a real accident.

| Capability | Source evidence | Implementation / verification boundary |
| --- | --- | --- |
| Manual SOS and cancellation | [SOS screen](frontend/src/screens/app/SosPage.tsx) | Existing countdown and manual controls; local demo sends no real alerts |
| Crash classification and simulation | [Rules](frontend/src/features/sos/crashRules.ts), [simulator](frontend/src/screens/admin/AdminPanel.tsx) | Synthetic scenarios; not measured road-crash accuracy |
| Helmet-to-SOS path | [Watcher](frontend/src/shell/HelmetCrashWatcher.tsx), [bridge](tools/helmet-bridge/helmet-bridge.mjs) | HTTP bridge and Firestore listener implemented; matching ESP32 HTTP firmware absent |
| Incident context | [Helpers](frontend/src/features/sos/incidentContext.ts) | RSH adds origin, detection time, elapsed time, coordinate checks and honest save status |
| Hospital / responder workflow | [Portal](frontend/src/screens/portals/HospitalPortalPage.tsx), [alerts](frontend/src/data/hospitalAlerts.ts) | Synthetic portal and configured cloud data paths; no confirmed institutional integration |
| Medical ID, Vault, Safety Circle, contacts | [App screens](frontend/src/screens/app), [Storage rules](firebase/storage.rules) | Retained; use synthetic records until access-control gaps are addressed |
| Kaya / voice | [Widget](frontend/src/components/AssistantWidget.tsx), [Functions](backend/functions/src/index.ts) | Authenticated ElevenLabs Scribe and multilingual TTS code; no paid API verification for RSH |
| Doctor and patient care | [Doctor portal](frontend/src/screens/portals/DoctorPortalPage.tsx), [care](frontend/src/screens/app/care) | Demo queue, discovery, appointment review and consultation flows retained |
| ML research | [ML guide](ml_service/README.md) | Random Forest assets and injury research retained; accuracy not reproduced |
| Firebase / local demo | [Client](frontend/src/firebase/client.ts), [environment](frontend/src/app/env.ts) | Local fallback without Firebase values; live multi-user services unverified here |

### Application screenshots

These are genuine **inherited local application captures with synthetic data**. They show retained screens, not new RSH validation or live cloud/hardware operation. New incident labels are described in the source and test report.

| Rider dashboard | Cancellable SOS | Hospital view |
| :---: | :---: | :---: |
| ![Synthetic dashboard](docs/screenshots/patient-dashboard.jpg) | ![Earlier local SOS countdown](docs/screenshots/sos-countdown.jpg) | ![Synthetic hospital portal](docs/screenshots/hospital-portal.jpg) |

| Kaya voice controls | Medical records | Simulator |
| :---: | :---: | :---: |
| ![Kaya controls](docs/screenshots/kaya-voice.jpg) | ![Synthetic Health Vault](docs/screenshots/health-vault.jpg) | ![Synthetic sensor controls](docs/screenshots/incident-simulator.jpg) |

[Capture provenance and gallery](docs/screenshots/README.md).

## 03. How It Works

```mermaid
flowchart LR
  H[ESP32 HTTP device - firmware not supplied] --> B[Node helmet bridge]
  B --> F[(Firestore helmet document)]
  F --> W[Browser helmet watcher]
  W --> SOS[Existing SOS route]
  S[Synthetic simulator] --> SOS
  U[Manual button or Kaya command] --> SOS
  SOS --> C[Cancellable countdown]
  C --> R[(SOS and coordination records)]
  R --> P[Patient and responder views]
  R --> T[Hospital portal]
  A[Firebase Auth] --> P
  A --> T
  V[Microphone recording] --> FN[Authenticated Functions]
  FN --> E[ElevenLabs Scribe and TTS]
  FN --> G[Gemini - optional general assistance]
  E --> U
```

React/TypeScript renders the responsive app. Firebase Auth identifies configured users, Firestore carries records/listeners, Storage holds files and Functions keep voice API secrets server-side. The browser participates in helmet-triggered SOS and must remain open. Firebase alone does not guarantee end-to-end availability.

The ESP32 bridge polls an external JSON endpoint and writes `helmets/{ownerUid}`. The supplied `.ino` instead emits serial CSV with optional MPU6050 readings; its Python bridge is a separate research path, not the firmware required by the HTTP bridge.

Kaya uses ElevenLabs Scribe for recordings, deterministic commands for supported actions and ElevenLabs multilingual TTS for spoken chat responses. Gemini is optional for general questions. Hindi, English and Hinglish patterns exist; quality across accents is unmeasured. Voice SOS opens the existing countdown without waiting for Gemini. Typed commands and manual SOS remain available after voice failure.

[Architecture and access boundaries](docs/ARCHITECTURE.md) · [Emergency sequence](docs/EMERGENCY_WORKFLOW.md) · [Kaya details](docs/AI_AND_VOICE.md) · [Hardware and wiring](docs/IOT_AND_SMART_HELMET.md).

## 04. Setup and Run

**Prerequisites:** Git, Node.js 22.12+ and npm. Python and Firebase CLI are optional. The core demo needs no cloud credentials or paid service. Microphone access requires localhost or HTTPS.

```powershell
git clone https://github.com/anushkayadav0901/RSH.git
cd RSH
npm ci --prefix frontend
npm ci --prefix backend/functions
Copy-Item frontend/.env.example frontend/.env.local
npm run dev --prefix frontend -- --host 127.0.0.1
```

Open the localhost URL printed by Vite. Keep all `VITE_FIREBASE_*` values blank for **local synthetic mode**. Sign up as `Synthetic Demo Rider` with a synthetic phone such as `9999999999` and synthetic contacts; follow the demo OTP screen. No real OTP or notifications are sent in this mode. Use a fresh browser profile to separate demo records from older projects.

Routes: `/#/app` for the rider, `/#/admin` for simulated sensors, `/#/hospital` for synthetic hospital controls. To simulate a crash, set impact to 4.2 G and tilt to 120°, start the engine, inspect the synthetic incident label and cancel the countdown. These are test inputs, not validated collision physics.

```powershell
npm test --prefix frontend
npm run build --prefix frontend
npm run build --prefix backend/functions
```

**Configured Firebase:** supply your own isolated project's browser identifiers, enable phone authentication and authorized domains, and provision staff roles/doctor IDs/hospital IDs through trusted administration. `VITE_FUNCTIONS_ORIGIN` selects the authenticated Functions endpoint. Existing emergency rules have access-control gaps; do not use real patient data. No deployment is required for the blank-config demo.

**Optional Functions emulator**, with Firebase CLI installed, from repository root:

```powershell
npm run build --prefix backend/functions
firebase emulators:start --only functions --config firebase/firebase.json --project demo-rsh
```

This starts Functions only, **not** a complete Auth/Firestore emulator setup. The frontend does not automatically connect its other Firebase clients to emulators. Authenticated voice needs a configured identity, server-side `ELEVENLABS_API_KEY` and an account-authorized `ELEVENLABS_VOICE_ID`. Put private emulator secrets in `backend/functions/.secret.local` and server settings in `.env.local`. Never put private keys in `VITE_*` variables. External API calls can incur cost and are opt-in. The previous uncommitted local voice adapter is not included; this snapshot retains authenticated Firebase voice.

**Helmet bridge:** `npm ci --prefix tools/helmet-bridge`, then follow [bridge setup](tools/helmet-bridge/README.md). It requires an HTTP device, private service account and `HELMET_OWNER_UID`. Do not run an evaluation against production.

**Optional ML:** create a virtual environment in `ml_service`, install `requirements.txt`, then run `python -m uvicorn main:app --host 127.0.0.1 --port 8001`. Set `VITE_ML_SEVERITY_URL=http://127.0.0.1:8001/predict/severity` only if needed. [Research setup and limits](ml_service/README.md).

**Troubleshooting:** finish `npm ci` before building; use Vite's printed port; leave Firebase fields blank for demo mode; denied microphone permission leaves manual controls; missing GPS remains unavailable; model loading requires compatible Python/library versions. [Expanded setup notes](docs/DEPLOYMENT.md).

## 05. Data or Components

| Component | Actual evidence / role | Cost or dependency |
| --- | --- | --- |
| ESP32-class device | Expected by HTTP bridge; variant/HTTP firmware absent | Planning allowance ₹400–900 |
| MPU6050 accelerometer / gyroscope | Conditional `USE_MPU6050` in serial sketch | Planning allowance ₹150–300; physical build unverified |
| GPS receiver | TinyGPS++ / SoftwareSerial; exact model unspecified | Planning allowance ₹500–1,000 |
| Laptop / serial / Wi-Fi + internet | Local transport host | Existing host assumed; laptop and data cost excluded |
| Power, enclosure, wiring | Final design and battery measurements absent | Planning reserve ₹500–1,000 |
| HR, SpO₂, ultrasonic, vibration, GSM fields | HTTP adapter supports these readings | Exact hardware unconfirmed; excluded from minimum BOM |
| React, TypeScript, Vite, Tailwind, Capacitor | Frontend / retained mobile wrappers | Lockfiles included; native builds unverified |
| Firebase | Identity, records, files, Functions | Usage-dependent; credential-free demo available |
| ElevenLabs Scribe v2 / multilingual v2; Gemini | Optional voice / general assistance | Account, quota, permissions and internet needed |
| NumPy, pandas, scikit-learn, joblib, FastAPI | Python research and model loading | Requirements unpinned; reproducibility gap |

**Planning electronics subtotal ₹1,550–3,200**, excluding helmet, computer/phone, optional sensors, cellular service, labour, tax/shipping uncertainty and certification. This is an engineering allowance, not a purchased BOM. [Cost basis, power and wiring gaps](docs/IOT_AND_SMART_HELMET.md).

`ml_service/model/` retains accident/severity Random Forest joblib assets, injury KDE assets and metadata. Runtime inference is **not an LSTM**. SisFall fall/ADL data is referenced by training scripts; optional NHTSA CRSS inputs exist. PhysioNet is referenced in research comments, but use in supplied models is unestablished. Training data and validation splits are absent. Historical metadata scores are not reproduced road-crash accuracy. [Dataset credits](ml_service/README.md).

Synthetic schedules, hospital fixtures and sensor scenarios live in application data modules. Hardware photographs and a verified as-built circuit are **pending**; the helmet illustration is not a build photograph.

## 06. Results, Testing and Limitations

[Testing evidence](docs/TESTING.md) separates local checks from unverified cloud/hardware paths. The Node suite covers crash classification, origin labels, coordinate validation, timestamp freshness, duplicate rejection, countdown promotion, cancellation signals, language routing, mocked voice failures and denied microphone access. Builds verify compilation/bundling, not dispatch.

No ambulance response times, lives saved, mortality reduction, physical crash accuracy, uptime or hospital participation are claimed. Rain, darkness, rural connectivity, mounting drift, vibration false positives, battery exhaustion and browser background suspension remain untested. Elapsed time is neither a survival deadline nor an ambulance ETA.

Known gaps: broad signed-in collaboration rules, non-atomic multi-device duplication checks, browser-dependent escalation, missing HTTP helmet firmware and transient local SOS records. The seeded hospital queue is a separate demonstration, not proof of a live patient-to-hospital connection. [Safety limits](docs/SECURITY.md).

## 07. Demo and Pitch Links

| Artifact | Status |
| --- | --- |
| Road safety demo, maximum 2 minutes | **Pending — final Google Drive URL required** |
| Road Safety Hackathon pitch deck | **Pending — final Google Drive URL required** |
| Idea submission document | **Pending — team-reviewed document / URL required** |
| Repository ZIP | `git archive --format=zip --output=../RSH-submission.zip HEAD`; upload URL **pending** |

The old HFG pitch/script are historical artifacts, not this event's submission. No new deck or video was created. [Submission checklist](docs/submission-checklist.md).

## 08. Team

Repository owner: [anushkayadav0901](https://github.com/anushkayadav0901). Current RSH member names, roles, individual contributions and LinkedIn links are **pending team confirmation**. Previous event membership is not assumed to carry over. Complete this section before submission.

## Novelty and Innovation

The contribution is the connected workflow: IoT-triggered incident input, accessible voice, cancellable automation, emergency medical context and hospital-side visibility. Individual technologies are established. The hypothesis is that connected handoffs reduce interaction friction and information loss compared with separate tools; no comparative user study has been conducted.

## Road Safety Impact

Measure event-to-SOS latency, SOS-to-record latency, cancellation success, information completeness, location availability and emergency task completion under network loss. Record scenario denominators, median/p95 and failures; separate same-device monotonic timing from cross-device timestamps. These are pilot measures, not achieved outcomes. [Measurement methods](docs/road-safety-impact.md).

## Problem Evidence

The [organizer's statement](https://coers.iitm.ac.in/road-safety-hackathon-2027/) reports 2024 road-death shares of **46.2% two-wheeler occupants**, **20.6% pedestrians**, **70.8% rural areas**, and severity of **36.3 deaths per 100 accidents**, versus **21.6 in 2005**. The indexed executive summary of [MoRTH Road Accidents in India 2024](https://morth.gov.in/backend/documents/uploaded/Road%20Accidents%20in%20India%20-%202024.pdf) corroborates the road-user shares. Direct PDF retrieval failed during the audit; the rural/historical figures retain organizer attribution rather than a claim of independent table verification. These national statistics are not prototype outcomes.

## Feasibility and Adoption

Begin with consenting riders, a stationary rig/controlled site, synthetic identities and a hospital observer. Validate mounting, power, cancellation and network failure before supervised riding; never induce a real crash. Hospitals/trauma centres, road-safety authorities, highway operators, delivery fleets, rider communities and emergency-response organizations are possible stakeholders, not confirmed partners. Training, consent, incident ownership, connectivity and an operating budget are prerequisites. [Staged pilot and costs](docs/feasibility-and-pilot.md).

## Scalability

Per-user helmet documents and modular views could support expansion, but two-second polling means approximately **1,800 writes per rider-hour** before other activity. Subscriber reads, bandwidth, browser lifecycle, query limits, concurrency and staff authorization must be measured. District/state expansion needs institution onboarding, jurisdiction-aware routing and language/accessibility testing. Unlimited scale and multi-region availability are not demonstrated.

## Safety, Privacy and Reliability

Auth and owner-scoped patient/storage rules exist; emergency collaboration rules need participant membership and emulator tests. Use synthetic medical information only. Voice secrets stay server-side; third-party audio processing needs user awareness. Manual SOS, cancellation and emergency-call controls remain available when AI/voice fails. The app does not automatically call government services. It is not a certified dispatch or diagnostic system. [Security review](docs/SECURITY.md).

## Project Evolution

RSH continues the team's earlier SIH, college cloud-computing and HFG prototype. The independent baseline came from HFG `3060b00`; subsequent commits record actual adaptations, not a claim that inherited work was developed during this challenge. [Provenance audit](docs/PROJECT_EVOLUTION.md).

Credits: React, TypeScript, Vite, Tailwind, Firebase, Capacitor, ElevenLabs, Google Gemini/Maps and Python dependencies retain upstream licences. Dataset credits are in the ML guide. AI coding assistance was used with source/test review. The baseline has no project licence; confirm team distribution rights before submission.
