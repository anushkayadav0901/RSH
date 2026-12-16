# Deployment checklist

There is no verified new HFG live URL yet. The earlier [SIH prototype](https://res-q-med-hospital-emergency.vercel.app) may not have HFG code. Never label that URL as the new deployment.

1. Create or select one Firebase project. Enable phone authentication and authorised domains; create Firestore and Cloud Storage.
2. Review and deploy [`firebase/firestore.rules`](../firebase/firestore.rules), indexes and [`firebase/storage.rules`](../firebase/storage.rules) using [`firebase/firebase.json`](../firebase/firebase.json). Verify the project ID and paths first.
3. Set `ELEVENLABS_API_KEY` with `firebase functions:secrets:set ELEVENLABS_API_KEY`. Configure an authorised `ELEVENLABS_VOICE_ID`. Optional Gemini and Maps keys remain server-side.
4. Install/build `backend/functions` and deploy the Functions to the same Firebase project. Verify authenticated `assistant`, `voiceTranscribe`, `voiceSpeak` and `nearbyHospitals` paths.
5. Configure Vercel with `frontend/` as root, `npm run build`, `dist/` output, the public `VITE_FIREBASE_*` browser values and `VITE_FUNCTIONS_ORIGIN`. Its `vercel.json` handles SPA routes.
6. On the new URL, test sign-in, one synthetic patient, Kaya text and live voice with consent, manual SOS cancellation, one test Firestore incident in a controlled environment, staff portal updates and medical file permissions. Check mobile layout and browser console.
7. Add the verified URL to README and GitHub About only after these checks pass. Do not use real medical data for the smoke test.

No cloud service-level uptime or auto-scaling performance figure has been measured for this project. Firebase/Vercel provide cloud deployment patterns; the team's operational claim should be limited to what it tested.

## Record Kaya with ElevenLabs

1. In a separate HFG Firebase project on Blaze, register a Web app, enable Phone Authentication, and create Firestore. Add the Vercel hostname or `localhost` to Firebase Auth's authorized domains. Under Phone Authentication, configure a fictional phone number and a test verification code. Sign up in the app as a synthetic patient using that number and code.
2. Create an ElevenLabs API key with Speech to Text and Text to Speech access and available quota. Copy the Voice ID of an available voice. The key goes in Firebase Secret Manager. Set `ELEVENLABS_VOICE_ID=<voice ID>` in the gitignored `backend/functions/.env.<PROJECT_ID>`.
3. With Node 22 and the Firebase CLI installed, run these from the HFG repository root. Enter the API key only when prompted.

   ```powershell
   firebase login
   npm ci --prefix backend/functions
   npm run build --prefix backend/functions
   firebase functions:secrets:set ELEVENLABS_API_KEY --project PROJECT_ID
   firebase deploy --config firebase/firebase.json --project PROJECT_ID --only "functions:voiceTranscribe,functions:voiceSpeak,firestore:rules,firestore:indexes"
   ```

4. Map the six values from the Firebase Web app config to the corresponding `VITE_FIREBASE_*` keys in `frontend/.env.example`. Set `VITE_FUNCTIONS_ORIGIN=https://asia-south1-PROJECT_ID.cloudfunctions.net` and `VITE_KAYA_SHOWCASE_DOCTORS=true`. For a local recording use `frontend/.env.local` and run `npm run dev` from `frontend`. For a public demo, set the same public values in the HFG Vercel project and redeploy. Keep the ElevenLabs key out of the frontend and Vercel browser variables. Gemini and Maps are optional for these Kaya recording steps.
5. Grant microphone permission in Chrome. Say “Mujhe skin specialist chahiye”, stop recording and check the synthetic doctor card and audible response. Open a slot to verify the existing booking screen. For the next-appointment card, first create a synthetic booking via **Pay at hospital**. Then try Medical ID, Health Vault and helmet status. Record SOS last and cancel during the existing countdown. Use synthetic records and no real responder accounts for the recording.

Kaya's bundled doctors and generated times are synthetic, even when Firebase and ElevenLabs are live. In offline demo mode, typed Kaya actions work but ElevenLabs requires a real Firebase session and the deployed voice endpoints. See [Firebase phone authentication](https://firebase.google.com/docs/auth/web/phone-auth) and [Functions secrets](https://firebase.google.com/docs/functions/config-env).
