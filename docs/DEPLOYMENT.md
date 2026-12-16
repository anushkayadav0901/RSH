# Local setup and optional services

RSH adaptation is local-only: no Vercel, Firebase Hosting, Functions or rules deployment. Follow [README setup](../README.md#04-setup-and-run). Existing deployment manifests are retained, not instructions to deploy.

Use Node 22.12+, install lockfiles, leave Firebase values blank, and run Vite on loopback. Keep synthetic records in a fresh browser profile. Do not copy another project's private environments.

## Functions development

From root: `npm ci --prefix backend/functions`, `npm run build --prefix backend/functions`. With Firebase CLI installed: `firebase emulators:start --only functions --config firebase/firebase.json --project demo-rsh`. Frontend Auth/Firestore/Storage are not automatically emulator-connected. This is a Functions harness, not a verified complete emulator environment.

Private emulator secret: `backend/functions/.secret.local`, containing ELEVENLABS_API_KEY. Server environment `.env.local`: ELEVENLABS_VOICE_ID. The key must allow speech-to-text and text-to-speech; the voice must be usable under the account plan. Retained frontend calls require Firebase identity and VITE_FUNCTIONS_ORIGIN. RSH paid API calls were not tested. Local text/manual SOS need neither service.

Keep private Gemini keys server-side and legacy VITE_GEMINI_API_KEY blank. Restrict browser Maps identifiers. Optional VITE_ML_SEVERITY_URL points to the local Python service.

Troubleshooting: finish npm ci before builds; API 401 can mean missing identity/permissions; API 402 can mean voice-plan restrictions. Do not replace ElevenLabs with browser synthesis and call it verified. Missing GPS stays unavailable or manually selected. Hospital fixtures do not mirror transient local SOS. Unpinned Python versions can prevent joblib loading.
