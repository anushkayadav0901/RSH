# Security and privacy review

The live path uses Firebase Auth, server-side Functions secrets for ElevenLabs, Firestore rules and owner-scoped Storage rules. Browser `VITE_*` variables contain public client configuration only. Private Gemini, Maps server and ElevenLabs credentials must remain outside the frontend and Git history. The helmet bridge service account is private and gitignored.

Current boundaries are suitable for a prototype review, **not** for real patient records. Staff identities require trusted provisioning. SOS assignments, messages, timeline and hospital alert rules still allow broader signed-in collaboration than a production responder-membership model should permit. `phoneIndex` lookup also warrants privacy review. Demo authentication and local storage are for synthetic demonstrations only. The duplicate active-request check is not a transaction across devices. There is no demonstrated penetration test, medical compliance certification, or measured availability guarantee.

Before real-world use: narrow every SOS read/write by incident membership and role, add server-side provisioning and audit logs, protect phone discovery, rate-limit endpoints, test rules in the Firebase emulator, obtain consent and clinical review, and create incident operations procedures. Do not upload identifiable records during hackathon demos.

See [Firestore rules](../firebase/firestore.rules), [Storage rules](../firebase/storage.rules), and [testing](TESTING.md).
