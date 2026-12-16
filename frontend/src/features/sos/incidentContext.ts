export type IncidentOrigin = 'manual' | 'voice' | 'simulation' | 'helmet';
export type IncidentLocation = { lat: number; lon: number };

export function validIncidentLocation(value: unknown): value is IncidentLocation {
  if (!value || typeof value !== 'object') return false;
  const { lat, lon } = value as IncidentLocation;
  return typeof lat === 'number' && typeof lon === 'number' &&
    Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

export function incidentOrigin(params: URLSearchParams, demo: boolean): IncidentOrigin {
  if (demo || params.get('simulation') === '1') return 'simulation';
  if (params.get('voice') === '1') return 'voice';
  if (params.get('crash') === '1') return 'helmet';
  return 'manual';
}

export function acceptCrashEvent(at: number, now: number, previous: number | null): boolean {
  return Number.isFinite(at) && at > 0 && at !== previous && at <= now && now - at <= 60_000;
}

export function elapsedIncidentTime(at: number | undefined, now: number): string {
  if (!at || !Number.isFinite(at) || at > now) return 'Unavailable';
  const seconds = Math.floor((now - at) / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
}

/** Reusing an incident must not leave an expired countdown stuck before activation. */
export function shouldActivateExisting(existing: string, requested: string): boolean {
  return existing === 'countdown' && requested === 'active';
}

export const incidentOriginLabels: Record<IncidentOrigin, string> = {
  manual: 'Manual SOS', voice: 'Voice SOS', simulation: 'Synthetic demonstration',
  helmet: 'Helmet telemetry trigger (not independently verified)',
};
