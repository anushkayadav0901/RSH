# Road safety evidence and measurement

The [organizer](https://coers.iitm.ac.in/road-safety-hackathon-2027/) reports 2024 road-death shares of 46.2% two-wheeler occupants, 20.6% pedestrians and 70.8% rural areas, plus severity of 36.3 deaths per 100 accidents versus 21.6 in 2005. Checked 16 December 2026. The indexed executive summary of [MoRTH 2024](https://morth.gov.in/backend/documents/uploaded/Road%20Accidents%20in%20India%20-%202024.pdf) corroborates the road-user shares. Direct PDF retrieval failed; remaining figures retain organizer attribution pending page-level cross-check. These are population statistics, not our outcomes.

| Proposed metric | Method | Evidence / target |
| --- | --- | --- |
| Event to SOS initiation | Detector monotonic time to countdown render; repeated scenarios, median/p95 | Not measured; establish baseline first |
| SOS to record creation | Request start to acknowledged write; separate countdown delay | Not measured |
| Cancellation success | Cancelled scenarios with no subsequent active record / attempts; include in-flight writes | Signal unit test only; cloud rate unmeasured |
| Information transfer | Received required fields / expected fields; separate missing data and transport failure | Schema review only |
| Location availability | Valid fresh fixes / incidents; GPS/manual/approximate/absent separately | Coordinate unit tests only |
| Emergency task completion | Completed tasks / attempts by language and accessibility need | User study pending |
| Network-loss behavior | Interrupt each stage; observe failure message, manual controls and recovery | Mocked voice-network rejection tested; cloud outage pending |

Use synthetic scenario IDs, synchronized clocks for cross-device comparison and anonymized logs. Report all failures and denominators. Do not combine unit, physical and field results into one accuracy claim. Set pilot targets with stakeholders after measuring the baseline.
