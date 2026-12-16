# Architecture — source-aligned paths

See the [README](../README.md) for implementation status. Edges describe code paths, not verified service integrations. Cloud paths require configured identities/services; demo paths use local data.

## System and access boundaries

```mermaid
flowchart TB
  subgraph Client[Browser - untrusted client]
    UI[React patient and staff screens]
    K[Kaya routing]
    CW[Helmet watcher]
  end
  UI --> AUTH[Firebase Auth]
  UI --> DB[(Firestore)]
  UI --> ST[(Storage)]
  K --> VF[Functions - verify ID token]
  VF --> EL[ElevenLabs STT and TTS]
  K --> GF[Assistant Function - Gemini optional]
  BR[Node bridge - privileged service account] --> DB
  DB --> CW
  UI --> ML[Optional Python research service]
  RULES[Access rules] -. authorize client operations .-> DB
  RULES -. owner file access .-> ST
```

Auth establishes identity, not healthcare authorization by itself. Patient/Storage owner checks exist. SOS, assignments, hospital alerts, chat and timeline still permit broad signed-in access. Admin SDK writes bypass client rules. Role-based routes are not a substitute for tested backend authorization.

## Smart Helmet HTTP pipeline

```mermaid
flowchart LR
  HW[ESP32 HTTP endpoint - firmware absent] -->|poll every 2 seconds| BR[helmet-bridge.mjs]
  BR -->|Admin SDK| F[(helmets / owner UID)]
  F -->|onSnapshot| W[HelmetCrashWatcher]
  W -->|fresh event or critical readings| SOS[SOS countdown record]
  SOS --> G[GlobalSosWatcher]
  G --> UI[SOS screen]
```

Separate supplied path: serial sketch → six-axis CSV → Python bridge → FastAPI → printed SOS URL. It is not the HTTP firmware. Sensor models beyond MPU6050 and unspecified GPS are unconfirmed.

## Crash, cancellation and response

```mermaid
sequenceDiagram
  participant Input as Rider or sensor
  participant App as Browser
  participant DB as Firestore or local demo
  participant Staff as Hospital or responder
  Input->>App: Possible incident
  App->>App: Validate origin, freshness and coordinates
  App->>App: Show cancellable countdown
  alt User cancels
    App->>App: Signal cancellation before navigation
    App->>DB: Cancel existing requests when configured
  else Countdown completes
    App->>DB: Create active request or activate existing countdown
    alt Save fails
      App->>Input: Alert not saved; manual calling available
    else Save succeeds
      DB-->>App: Record identifier
      DB-->>Staff: Configured subscription or subsequent hospital alert
    end
  end
```

Demo SOS objects are transient; synthetic hospital alerts are separately seeded. The cloud path is not a local end-to-end dispatch guarantee. Cancellation during an in-flight write and concurrent tabs remains a race requiring integration tests.

## Kaya emergency voice

```mermaid
flowchart TD
  MIC[User starts and stops microphone] --> FN[Authenticated transcription Function]
  FN --> S[ElevenLabs Scribe v2]
  S --> I[Deterministic intent routing]
  I --> SOS[Existing cancellable SOS]
  I --> NAV[Hospital discovery or app action]
  I --> CHAT[General answer - Gemini or fallback]
  CHAT --> TTS[Authenticated ElevenLabs multilingual v2]
  TTS --> AUDIO[Browser playback]
  FN -. failure .-> FAIL[Permission or API failure]
  TTS -. failure .-> FAIL
  FAIL --> MAN[Typed input and manual SOS]
```

Spoken crash checks require a recent voice session and visible page. API/autoplay failure never blocks the countdown. Emergency commands do not depend on Gemini.

## Hospital and patient communication

```mermaid
flowchart LR
  P[Patient] --> SOS[(sosRequests)]
  R[Responder] --> AS[(sosAssignments)]
  R --> HA[(hospitalAlerts)]
  HA --> H[Hospital portal]
  H -->|acknowledge or record vehicle status| HA
  HA --> P
  P --> CHAT[(sosMessages)]
  R --> CHAT
  P --> MED[(patients and medicalRecords)]
  MED --> OWN[Owner access - authorization required]
```

Ambulance fields are internal records, not an external dispatch API. Hospital access to owner-only patient/helmet documents needs an authorized sharing design and emulator tests before real use.
