> Historical prototype reference retained for provenance. Current RSH status, limitations and submission links are in [README](../README.md). Statements below are not new RSH validation results.

# Data architecture

Firestore uses top-level collections for `users`, `patients`, `hospitals`, `doctors`, `appointments`, `medicalRecords`, `sosRequests`, `sosAssignments`, `sosMessages`, `timelineEvents`, `helmets`, `hospitalAlerts`, `helpers`, and point/coin ledger data. `phoneIndex` supports phone lookup. These are document references and IDs, not relational foreign keys. The conceptual relationships appear in [diagram F](ARCHITECTURE.md). The earlier [Firebase schema](firebase-schema.md) describes more fields; source types and rules are authoritative if they differ.

Files use Cloud Storage's `medical-records/{patientId}/{recordId}/{fileName}` path. Current storage rules limit access to the patient owner and constrain MIME type and size. Do not infer application-level end-to-end encryption from cloud provider encryption at rest. Consult [rules](../firebase/storage.rules) and [security review](SECURITY.md).

Live listeners support client updates for SOS and portal views when the same Firebase project is configured. Demo mode persists synthetic state in browser storage and is not a cloud synchronisation test.
