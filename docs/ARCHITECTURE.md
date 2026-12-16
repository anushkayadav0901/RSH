# System architecture and workflows

These diagrams describe the code in this repository. A solid path means implemented application logic; external services require project credentials and live verification. The local simulator and synthetic demo store are explicitly separate from physical helmet telemetry and deployed Firebase.

## A. Complete system architecture

```mermaid
flowchart LR
  subgraph Clients
    Patient[Patient web app]
    Doctor[Doctor portal]
    Hospital[Hospital portal]
    Admin[Incident simulator]
  end
  subgraph Optional_Hardware
    Sensors[ESP32 helmet sensors] --> Bridge[Local Node bridge]
  end
  subgraph Firebase_Project
    Auth[Firebase Auth]
    Firestore[(Cloud Firestore)]
    Storage[(Cloud Storage)]
    Functions[Cloud Functions]
  end
  Vercel[Vercel static hosting] --> Patient
  Vercel --> Doctor
  Vercel --> Hospital
  Vercel --> Admin
  Patient --> Auth
  Doctor --> Auth
  Hospital --> Auth
  Patient <-->|SOS, care, records| Firestore
  Doctor <-->|Queue, consultations| Firestore
  Hospital <-->|Alerts, appointments| Firestore
  Patient <-->|Medical files| Storage
  Admin -->|Synthetic sensor data| Firestore
  Bridge -->|Hardware telemetry| Firestore
  Patient -->|Kaya and voice| Functions
  Functions -->|STT and TTS| ElevenLabs[ElevenLabs]
  Functions -->|Optional assistant| Gemini[Gemini API]
  Functions -->|Optional discovery| Maps[Maps API]
```

Vercel is a deployment target, not a verified HFG production URL yet. The app can also run as a local Vite build. The simulator works with synthetic data; no physical helmet has been verified for this HFG copy.

## B. Helmet and accident detection

```mermaid
flowchart TD
  A[ESP32 accelerometer and vitals] --> B[Local bridge]
  S[Admin sensor simulator] --> D[Firestore helmet document]
  B --> D
  D --> E[Client crash watcher]
  E --> F{Crash rule triggered?}
  F -->|No| G[Dashboard telemetry]
  F -->|Yes| H[SOS page with countdown]
  H -->|Cancel| I[No SOS request]
  H -->|Continue| J[Create SOS request]
  J --> K[Hospital and helper views]
  D -. optional .-> M[Python severity research service]
```

The simulator is a test path. The bridge requires a configured device and private service account. The optional Python service is research code, not a clinical severity certification.

## C. Emergency response sequence

```mermaid
sequenceDiagram
  actor User
  participant App as Patient app
  participant Logic as SOS logic
  participant DB as Firestore
  participant Staff as Hospital/helper views
  User->>App: Tap SOS or open crash route
  App->>Logic: Start cancellable countdown
  alt User cancels
    User->>Logic: Cancel
    Logic-->>App: Return without request
  else Countdown completes
    Logic->>DB: Create SOS request and timeline
    DB-->>Staff: Listener receives eligible incident
    Staff->>DB: Update assignment or status
    DB-->>App: Updated incident state
    App-->>User: Show tracking and messages
  end
```

This sequence is an application workflow. It is not a call to 112/108, and the live staff path depends on configured accounts and Firestore rules.

## D. Kaya voice architecture

```mermaid
flowchart LR
  User[User speaks] --> Mic[Browser microphone]
  Mic --> Fn[Authenticated voiceTranscribe function]
  Fn --> Scribe[ElevenLabs Scribe]
  Scribe --> Router[Validated Kaya intent routing]
  Typed[Typed request] --> Router
  Router -->|Read-only patient tools| Data[Existing Firebase services]
  Data --> Cards[Interactive healthcare cards]
  Router -->|Synthetic doctor discovery| Demo[Existing demo directory and slots]
  Demo --> Cards
  Router -->|SOS, hospital, appointment, vault| UI[Existing app routes]
  Router -->|General question| Kaya[Kaya assistant]
  Kaya --> Assistant[Assistant function or local fallback]
  Assistant --> Text[Readable answer]
  Text --> Speak[Authenticated voiceSpeak function]
  Speak --> TTS[ElevenLabs multilingual TTS]
  TTS --> Audio[Browser audio]
```

The browser microphone needs permission and an open page. Server functions hold the ElevenLabs key; live calls have not been verified with an account in this repository.

## E. Voice assisted emergency

```mermaid
sequenceDiagram
  actor User
  participant Kaya as Kaya widget
  participant Voice as Voice functions
  participant App as SOS page
  participant DB as Firestore
  User->>Kaya: Tap Talk to Kaya and say SOS
  Kaya->>Voice: Send recorded audio
  Voice-->>Kaya: Transcribed command
  Kaya->>App: Navigate to existing SOS route
  App-->>User: Show countdown and cancel option
  alt Cancelled
    User->>App: Cancel false alarm
  else Confirmed by countdown
    App->>DB: Create request if cloud configured
    DB-->>App: Incident state
  end
```

Speech, network and microphone errors leave the manual SOS control available. A helmet crash can attempt a spoken check only when a recent voice session and visible page permit it; the countdown proceeds independently.

## F. Firestore data model

```mermaid
erDiagram
  USERS ||--o{ PATIENTS : profile
  PATIENTS ||--o{ MEDICAL_RECORDS : owns
  PATIENTS ||--o{ APPOINTMENTS : books
  DOCTORS ||--o{ APPOINTMENTS : attends
  HOSPITALS ||--o{ DOCTORS : employs
  HOSPITALS ||--o{ APPOINTMENTS : hosts
  PATIENTS ||--o{ SOS_REQUESTS : creates
  SOS_REQUESTS ||--o{ SOS_ASSIGNMENTS : assigns
  SOS_REQUESTS ||--o{ SOS_MESSAGES : contains
  SOS_REQUESTS ||--o{ TIMELINE_EVENTS : records
  HOSPITALS ||--o{ HOSPITAL_ALERTS : receives
  PATIENTS ||--o{ HELMETS : connects
```

These are conceptual relationships across top-level collections, not enforced relational foreign keys. See [database map](DATABASE.md) and [Firestore rules](../firebase/firestore.rules).

## G. Access boundaries

```mermaid
flowchart LR
  Guest[Unauthenticated visitor] --> Public[Public landing and sign in]
  Patient[Authenticated patient] --> Own[Own profile, SOS and medical files]
  Doctor[Provisioned doctor] --> Queue[Assigned clinical queue]
  Hospital[Provisioned hospital staff] --> Alerts[Hospital alerts and appointments]
  Admin[Admin/demo route] --> Simulator[Sensor simulation]
  Rules[Firestore and Storage rules] --> Own
  Rules --> Queue
  Rules --> Alerts
  Rules --> Simulator
```

This is the intended role model, not a claim of complete production isolation. Current SOS collaboration rules allow broader signed-in access than a patient-only design; staff provisioning and responder membership need tightening before real patient use. The local demo auth path is not a security boundary.

## H. Patient journey

```mermaid
flowchart LR
  Discover[Open app] --> SignIn[Sign in or synthetic demo]
  SignIn --> Dashboard[Patient dashboard]
  Dashboard --> Care[Find hospital and book]
  Dashboard --> Vault[Review Medical ID and vault]
  Dashboard --> Kaya[Ask or speak to Kaya]
  Dashboard --> SOS[Manual SOS]
  Kaya -->|Explicit SOS command| SOS
  Helmet[Helmet crash event] --> SOS
  SOS --> Cancel{Cancel countdown?}
  Cancel -->|Yes| Dashboard
  Cancel -->|No| Tracking[Incident tracking and response]
```

## Deployment boundaries

The browser build can be hosted on Vercel; Firebase serves authentication, data, file storage and server functions. Static hosting/CDN and Firestore listeners are scalable cloud patterns, but the project has no measured load test, availability SLO or certified emergency response time. See [deployment](DEPLOYMENT.md), [security](SECURITY.md) and [testing](TESTING.md).
