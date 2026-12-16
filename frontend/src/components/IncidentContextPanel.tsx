import { useEffect, useState } from 'react';
import { elapsedIncidentTime, incidentOriginLabels, type IncidentOrigin } from '../features/sos/incidentContext';

export function IncidentContextPanel({ origin, detectedAt, severity, status }: {
  origin: IncidentOrigin; detectedAt?: number; severity: string; status: string;
}) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  return <section aria-label="Incident context" className="mx-4 mt-4 rounded-2xl border border-amber-400/25 bg-amber-400/5 p-3 text-xs text-white/80">
    <div className="font-bold">{incidentOriginLabels[origin]}</div>
    <div className="mt-1">Severity indication: {severity} · {status}</div>
    <div className="mt-1">Elapsed since detection / initiation: {elapsedIncidentTime(detectedAt, now)}</div>
    <p className="mt-1 text-white/50">Elapsed time is not an ambulance ETA or a survival prediction. {origin === 'simulation' ? 'No real emergency dispatch in local demo mode.' : 'Emergency service dispatch is not verified.'}</p>
  </section>;
}
