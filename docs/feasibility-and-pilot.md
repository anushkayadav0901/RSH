# Feasibility and pilot strategy

## Proposed stages

1. Bench review: confirm firmware, pinout, units, mounting and power using a stationary fixture and synthetic data.
2. Controlled simulations: cancellation, repeated events, missing GPS, denied permission, network and power loss. Investigate both false alarms and missed events.
3. Consent/institutional review: small consenting rider cohort and nominated hospital observer; define retention, contact and escalation procedures. No confirmed partners.
4. Supervised non-crash riding at a controlled site after safety review. Never induce a crash or compromise helmet structure.
5. Field pilot only after authorization rules, concurrency, firmware, power and response responsibilities are validated.

Potential stakeholders: hospitals/trauma centres, road safety authorities, highway operators, delivery/logistics fleets, rider communities and emergency organizations. These are potential adopters, not endorsements.

## Cost basis

Minimal electronics planning budget: ESP32 ₹400–900; MPU6050 ₹150–300; unspecified GPS ₹500–1,000; power/cables/enclosure ₹500–1,000. Total ₹1,550–3,200. ESP32 allowance was sanity-checked against [Indian board listings](https://findmychips.com/c/development-boards/esp32-esp8266-boards/esp32-development-boards); other amounts are unquoted engineering reserves requiring vendor selection. No purchased BOM is available. Excludes helmet, optional physiological/GSM sensors, computer/phone, data plan, labour, tax/shipping uncertainty and certification.

Local demo needs no external API. Cloud storage, reads/writes, Maps/Gemini and ElevenLabs costs depend on usage and plan. Two-second telemetry polling is about 1,800 writes/rider-hour. Model event-driven sampling, listeners and fanout before fleet expansion.

Training: cancellation, synthetic/live labels, unavailable location, manual calling and record-versus-response distinction. A named operator, maintenance, battery checks, incident ownership and fallback procedures are operational dependencies. Rural offline use cannot promise remote alert delivery.
