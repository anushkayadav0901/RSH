> RSH retains authenticated ElevenLabs and Kaya code. No paid API calls were run for this adaptation. Manual SOS and text fallback remain the credential-free evaluator path. [Setup](DEPLOYMENT.md).

# Kaya and voice interaction

## Action tools

Kaya classifies supported text and ElevenLabs transcripts into a fixed set of typed intents before general chat. Application code chooses the service and derives the identity from the current Firebase session. The model cannot execute tools or supply a user ID. Doctor context remembers up to five result IDs for five minutes and resets when the signed-in user changes. Ordinal follow-ups outside that list ask for clarification.

| Intent | Result |
| --- | --- |
| Doctor search and availability | Filter the existing showcase directory and preview generated demo times. Choosing a time opens the existing booking screen. |
| Upcoming appointment | Read the current patient's appointments and show the next scheduled visit. |
| Health Vault and Medical ID | Read the current patient's record count and link to the existing screens. |
| Helmet and hospital discovery | Link to the existing dashboard and discovery screens. |
| SOS | Read the user's active status or open the existing cancellable workflow. |

Cards stay in the browser. The general chat request no longer gets the user's prescription context. The typed intent pipeline does not require Gemini or ElevenLabs. Live Firebase, microphone and ElevenLabs verification still requires configured services. Booking rechecks time validity and the patient's existing appointment list. That check does not lock a slot across accounts or devices.

Kaya is the existing in-app health companion. The HFG work adds a voice input/output path to the same widget, rather than introducing a second assistant. Users can type or tap **Talk to Kaya**. Explicit commands such as “SOS” navigate to the existing SOS countdown; hospital, appointment and vault commands open the corresponding application routes. General questions stay in Kaya's chat path. The assistant is guidance and navigation, not diagnosis or prescribing.

## Request path

1. The user grants browser microphone permission and records a short message while the page is open.
2. The authenticated `voiceTranscribe` Firebase function sends the audio to ElevenLabs Scribe. Its key is a server secret.
3. The client classifies only explicit navigation and emergency commands; other text goes to Kaya.
4. The existing assistant function may call Gemini when configured or use its local fallback. The answer remains readable as text.
5. `voiceSpeak` can produce multilingual audio via ElevenLabs. The client omits prescription context before this request.

Example: “Kaya, SOS” → transcription → explicit SOS route → visible cancellable countdown → request creation only if the countdown completes and Firebase is configured. No emergency phone call is made by the app.

The voice layer matters because it can reduce taps when a user cannot easily operate a touchscreen. It still requires a visible browser page, microphone permission, network access, valid ElevenLabs credentials and deployed functions. Live ElevenLabs calls have **not** been verified in this HFG repository. If transcription, speech playback or microphone access fails, text chat and manual SOS remain available. On helmet crash routes, a recent voice session can enable a spoken check without delaying the SOS timer.

See [architecture diagrams D and E](ARCHITECTURE.md), [tests](TESTING.md), [security](SECURITY.md) and [deployment](DEPLOYMENT.md).
