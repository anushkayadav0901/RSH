> Historical prototype reference retained for provenance. Current RSH status, limitations and submission links are in [README](../README.md). Statements below are not new RSH validation results.

# Restoration audit for Hack for Good

Evidence checked on 3 December 2026: original `anushkayadav0901/ArogyaRaksha` main branch, the current independent HFG baseline, and the later `anshikagarg0410/ArogyaRaksha` cloud-computing fork. Historical conversations were not directly accessible; conclusions below rely on source and documentation, not recalled discussion.

## Original SIH baseline

The source already had a React/Vite patient app, Firebase Auth and Firestore paths, SOS countdown, helper assignment and hospital alert models, Health Vault, care booking, first-aid, medical ID, responsive mobile UI, ESP32 bridge, a Python accident/severity service, Kaya assistant with Gemini and local fallback, and browser SpeechRecognition wake phrases for SOS. It included an extensive hospital portal. The doctor route was a placeholder. The original interface used dark panels with red emergency accents and teal/emerald care accents. Original trained model assets were imported into HFG; bulk training data was excluded to keep the repository practical.

Several original descriptions outpaced implementation. Browser voice wake phrases depended on browser support and an open page. In Firebase mode, phone login UI used Firebase OTP, while legacy helper methods could create a deterministic password. Firestore SOS collections had public read/write rules. The original Firebase config referenced a missing Storage rules file and paths that did not match this repository layout. Existing Gemini function returned a deterministic fallback without a key. Physical hardware, full responder dispatch and AI API calls were not verified in this copy.

## Later CCSA adaptation

The cloud fork added Vercel configs, Storage rules, a much larger doctor portal, an architecture/status modal, incident simulator, multi-tab cache, cloud health endpoint and an academic report. These were primarily for the college cloud presentation. The cloud fork's doctor UI offered a selectable fictional doctor identity and a “RBAC” badge, but selecting a name was not an authenticated role check. Its Storage rules allowed any signed-in user to read patient files, and its status UI used demonstration latency values. Therefore those files were not copied blindly into HFG.

Useful ideas retained or reimplemented: Storage rules now scoped to the patient owner; route-level role checks for staff pages; real-time Firestore paths retained from the SIH project. The independent HFG source restores original SIH branding and removes Solution Challenge material from the application. The cloud provider itself remains because it supports the original emergency concept.

## HFG changes and known limits

ElevenLabs was absent from both original app and the examined cloud fork. HFG adds server-side Scribe transcription and multilingual speech, with Firebase token checks and microphone controls in existing Kaya. Voice commands route to real app pages, including the cancellable SOS flow. A recent voice session can attempt a spoken safety check when a hardware crash enters SOS, without delaying escalation. It does not silently send an SOS from a chatbot answer. Direct keyless text and manual controls remain available.

HFG also replaces the doctor placeholder with a queue keyed to a provisioned doctor ID, and replaces the duplicate-SOS behaviour that cancelled an active request with reuse of that request. It restricts public SOS access to authenticated clients, prevents self-promotion of user roles, disables legacy deterministic-password phone helpers in Firebase mode, and supplies the missing Storage rules. These rules are still a prototype: signed-in users have broad read/write collaboration access to assignment, message, timeline and hospital alert collections. A production rollout needs per-incident membership, server-side validation, abuse controls and emulator tests.

Unverified: live ElevenLabs credentials, Firebase project deployment, physical helmet, native mobile background operation, medical safety review, hospital and doctor provisioning, and an HFG-specific public URL. The new doctor portal needs a provisioned account and live testing. The existing ML service is research/prototype code; its predictions are not clinical decisions. Demo sensor values and local synthetic records are not physical measurements.
