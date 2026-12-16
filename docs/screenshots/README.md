> Inherited genuine local captures from HFG using synthetic data. These are not RSH deployment, hardware or new integration evidence. See [current README](../../README.md).

# Running application captures

These JPEGs were taken from the local Vite app on 3 December 2026 using a synthetic `Demo Patient` profile and no Firebase `.env.local`. They show rendered UI states, not a deployed backend or real patient data. The [capture script](../../tools/capture_docs_screenshots.mjs) uses Chrome DevTools Protocol against a running local server. The SOS timer was captured before any request could be sent; demo mode cannot dispatch a real alert. The staff screens use the application's demonstration access path, which is not proof of cloud role enforcement.

| Capture | What it shows |
| --- | --- |
| [Landing](landing.jpg) | Public project entry and helmet image |
| [Patient dashboard](patient-dashboard.jpg) | Emergency and care actions, unpaired helmet state |
| [Kaya voice](kaya-voice.jpg) | Existing assistant and Talk to Kaya control; no live API call shown |
| [Kaya doctor discovery](kaya-doctor-discovery.jpg) | Typed Hinglish request showing a synthetic dermatologist and demo slots |
| [Kaya booking handoff](kaya-booking.jpg) | Existing booking screen opened from a Kaya slot card |
| [SOS countdown](sos-countdown.jpg) | Cancellable local-demo countdown |
| [Health Vault](health-vault.jpg) | Empty synthetic vault state |
| [Care discovery](care-discovery.jpg) | Care route |
| [Hospital portal](hospital-portal.jpg) | Demo hospital overview, no incoming alerts |
| [Doctor portal](doctor-portal.jpg) | Explicitly labelled synthetic consultation queue |
| [Incident simulator](incident-simulator.jpg) | Sensor controls with engine off |
| [Mobile dashboard](mobile-dashboard.jpg) | 390×844 responsive layout |
