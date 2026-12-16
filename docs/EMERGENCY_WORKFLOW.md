# Emergency workflow

The patient may tap SOS, say an explicit SOS command to Kaya, or arrive from the helmet crash watcher. All three reach the existing SOS page. It starts a cancellable countdown; cancellation returns without creating a request. If the countdown finishes, the app attempts to create a Firestore SOS request and associated timeline/alert records. Helper and hospital views can observe and update incident state through their configured data paths.

The app shows location, Medical ID, status, tracking and messaging controls where data is available. Actual response depends on live authenticated participants, location permission, a configured Firebase project and deployed rules. The project does not place a 112/108 phone call or guarantee ambulance/hospital acknowledgement. The active-request check is not an atomic cross-device lock. Avoid using real patient data or sending test alerts to real responders.

See [sequence diagram C](ARCHITECTURE.md), [security limitations](SECURITY.md) and the [demo script](HFG_DEMO_SCRIPT.md).
