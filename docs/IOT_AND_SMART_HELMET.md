# Smart Helmet and incident simulation

The repository includes an ESP32-oriented helmet data path, a local Node bridge in [`tools/helmet-bridge`](../tools/helmet-bridge), a Firestore helmet listener and a client crash rule. An optional Python ML severity service exists in [`ml_service`](../ml_service), but its predictions are research demonstrations and are not a clinical assessment.

The admin simulator changes sensor values through an application-controlled test path. It is useful for a safe presentation but does **not** prove a physical helmet, emergency dispatch or sensor accuracy. The actual bridge requires a configured device, running local bridge process, Firebase service account and network. None of these hardware conditions has been verified for the HFG copy.

On a detected crash, the client opens the SOS route. The SOS countdown can be cancelled as a false alarm. A voice prompt is conditional on a recent voice session and a visible page; audio failure does not block the timer. See [diagram B](ARCHITECTURE.md) and [emergency flow](EMERGENCY_WORKFLOW.md).
