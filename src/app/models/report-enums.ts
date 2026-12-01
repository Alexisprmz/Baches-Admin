export type Jurisdiction = 'Municipal' | 'Estatal' | 'Federal';
export type ReportStatus = 'Nuevo' | 'EnRevision' | 'Reparado';
export type Urgency = 'Baja' | 'Media' | 'Alta';

export const JURISDICTIONS: Jurisdiction[] = ['Municipal', 'Estatal', 'Federal'];
export const REPORT_STATUSES: ReportStatus[] = ['Nuevo', 'EnRevision', 'Reparado'];
export const URGENCIES: Urgency[] = ['Baja', 'Media', 'Alta'];

export interface EnumMeta {
  label: string;
  color: string;
  icon: string;
}

export const STATUS_META: Record<ReportStatus, EnumMeta> = {
  Nuevo: { label: 'Nuevo', color: '#f57c00', icon: 'fiber_new' },
  EnRevision: { label: 'En revisión', color: '#1976d2', icon: 'build' },
  Reparado: { label: 'Reparado', color: '#2e7d32', icon: 'check_circle' },
};

export const URGENCY_META: Record<Urgency, EnumMeta> = {
  Baja: { label: 'Baja', color: '#2e7d32', icon: 'priority_high' },
  Media: { label: 'Media', color: '#f9a825', icon: 'priority_high' },
  Alta: { label: 'Alta', color: '#c62828', icon: 'priority_high' },
};

export const JURISDICTION_META: Record<Jurisdiction, EnumMeta> = {
  Municipal: { label: 'Municipal', color: '#1565c0', icon: 'account_balance' },
  Estatal: { label: 'Estatal', color: '#6a1b9a', icon: 'account_balance' },
  Federal: { label: 'Federal', color: '#00695c', icon: 'account_balance' },
};

function normalize(value: string | null | undefined): string {
  return (value ?? '').toLowerCase().replaceAll('_', '');
}

export function parseJurisdiction(value: string | null | undefined): Jurisdiction | null {
  const target = normalize(value);
  return JURISDICTIONS.find((item) => item.toLowerCase() === target) ?? null;
}

export function parseStatus(value: string | null | undefined): ReportStatus | null {
  const target = normalize(value);
  return REPORT_STATUSES.find((item) => item.toLowerCase() === target) ?? null;
}

export function parseUrgency(value: string | null | undefined): Urgency | null {
  const target = normalize(value);
  return URGENCIES.find((item) => item.toLowerCase() === target) ?? null;
}
