> Historical prototype reference retained for provenance. Current RSH status, limitations and submission links are in [README](../README.md). Statements below are not new RSH validation results.

# Hack for Good live presentation

## Five-minute run of show

For the Kaya segment, type “Mujhe skin specialist chahiye” with a synthetic account, ask “Is that doctor available tomorrow?”, then select a time and review the populated booking screen. Confirm explicitly using synthetic data. Ask “Meri next appointment kab hai?” to see the resulting appointment card. Repeat by voice only after checking live ElevenLabs credentials. Use the regular SOS cancel flow for the emergency segment.

**0:00-0:50. Problem.** An accident can leave a person unable to type or coordinate help. Aarogya Raksha puts SOS, location context and everyday care in the same patient app. This is our original SIH project, now developed further for Hack for Good.

**0:50-1:45. Existing ecosystem.** Show dashboard, Medical ID, Safety Circle, care and Health Vault. Point out that cloud-backed information requires an authenticated, configured Firebase project. Use synthetic data.

**1:45-2:45. Helmet and emergency.** Show a synthetic incident or actual ESP32 bridge only if hardware is connected and tested. Explain the impact/tilt rule, debounce and cancellable countdown. If the app is connected to a real Firebase project, cancel before the countdown finishes to avoid unwanted alerts.

**2:45-3:35. Voice.** With configured ElevenLabs key and voice ID, tap Talk to Kaya, grant microphone access and say “SOS”. Show that the command opens the existing SOS route, then cancel. Say “find nearby hospital” to open care. If live voice credentials are unavailable, show the microphone error state, typed command alternative, and the server integration code rather than implying that ElevenLabs responded.

**3:35-4:25. Coordination.** Show the hospital view and a synthetic appointment. Explain that Firestore listeners connect data paths. Do not claim actual ambulance dispatch or clinical use. The doctor portal supports a provisioned queue and consultation summary in code; live staff account provisioning remains to be tested.

**4:25-5:00. Evidence and impact.** The automated suite covers transcript routing, crash classification and voice failure handling. State separately which voice checks succeeded in the configured recording project. Mention the server-side key and manual SOS fallback. See the [voice recording setup](DEPLOYMENT.md#record-kaya-with-elevenlabs).

## Likely judge questions

**What is new for Hack for Good?** The independent HFG copy integrates authenticated ElevenLabs speech input/output into Kaya, connects spoken commands to existing actions, adds a conditional helmet safety prompt, improves role/medical-file rules, restores the doctor queue, and adds tests and documentation.

**Does voice initiate an ambulance call?** No. “SOS” opens the app's cancellable emergency workflow. It does not dial 112 or 108. The app displays official emergency numbers.

**Does it work when the app is closed?** Browser microphone capture does not. A separately running helmet bridge can write a crash event to Firebase, but closed-app native escalation has not been verified.

**Is ElevenLabs live?** Only after an API key, voice ID and Firebase Functions deployment are configured and a real call is tested. The code is present; no live call is claimed in the unconfigured HFG copy.

**What was validated?** Unit tests for crash classification and voice command classification; TypeScript and production builds. Firebase multi-user access and physical hardware require a controlled pilot and emulator tests.
