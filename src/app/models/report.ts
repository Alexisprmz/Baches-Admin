import { environment } from '../../environments/environment';
import { Jurisdiction, parseJurisdiction, parseStatus, parseUrgency, ReportStatus, Urgency } from './report-enums';

export interface ReportListItem {
  id: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string | null;
  photoUrl: string | null;
  status: ReportStatus;
  urgency: Urgency;
  jurisdiction: Jurisdiction;
  createdAt: Date;
  updatedAt: Date;
  assignedCrew: string | null;
  citizenName: string | null;
  citizenEmail: string | null;
  citizenPhone: string | null;
  damageType: string | null;
  references: string | null;
}

export interface ReportNote {
  id: string;
  text: string;
  statusAtTime: ReportStatus | null;
  adminName: string;
  createdAt: Date;
}

export interface ReportDetail {
  id: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string | null;
  photoUrl: string | null;
  status: ReportStatus;
  urgency: Urgency;
  jurisdiction: Jurisdiction;
  createdAt: Date;
  updatedAt: Date;
  updatedByAdminName: string | null;
  notes: ReportNote[];
  assignedCrew: string | null;
  citizenName: string | null;
  citizenEmail: string | null;
  citizenPhone: string | null;
  damageType: string | null;
  references: string | null;
}

export function formatReportFolio(id: string | null | undefined): string {
  const clean = (id ?? '').replace(/-/g, '').toUpperCase();
  const suffix = clean.length >= 4 ? clean.substring(0, 4) : '0891';
  return `#REP-SMA-${suffix}`;
}

function parseDate(value: unknown): Date {
  if (typeof value === 'string') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

function normalizePhotoUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const uploadsIdx = url.indexOf('/uploads/');
  if (uploadsIdx !== -1) {
    return `${environment.apiBaseUrl}${url.substring(uploadsIdx)}`;
  }
  return url
    .replace('http://localhost:5109', environment.apiBaseUrl)
    .replace('http://127.0.0.1:5109', environment.apiBaseUrl)
    .replace('http://10.0.2.2:5109', environment.apiBaseUrl);
}

export function reportListItemFromJson(json: Record<string, unknown>): ReportListItem {
  return {
    id: (json['id'] as string) ?? '',
    description: (json['description'] as string) ?? '',
    latitude: Number(json['latitude'] ?? 0),
    longitude: Number(json['longitude'] ?? 0),
    address: (json['address'] as string | null) ?? null,
    photoUrl: normalizePhotoUrl(json['photoUrl'] as string | null),
    status: parseStatus(json['status'] as string) ?? 'Nuevo',
    urgency: parseUrgency(json['urgency'] as string) ?? 'Media',
    jurisdiction: parseJurisdiction(json['jurisdiction'] as string) ?? 'Municipal',
    createdAt: parseDate(json['createdAt']),
    updatedAt: parseDate(json['updatedAt']),
    assignedCrew: (json['assignedCrew'] as string | null) ?? null,
    citizenName: (json['citizenName'] as string | null) ?? null,
    citizenEmail: (json['citizenEmail'] as string | null) ?? null,
    citizenPhone: (json['citizenPhone'] as string | null) ?? null,
    damageType: (json['damageType'] as string | null) ?? null,
    references: (json['references'] as string | null) ?? null,
  };
}

export function reportNoteFromJson(json: Record<string, unknown>): ReportNote {
  return {
    id: (json['id'] as string) ?? '',
    text: (json['text'] as string) ?? '',
    statusAtTime: parseStatus(json['statusAtTime'] as string),
    adminName: (json['adminName'] as string) ?? 'Sistema',
    createdAt: parseDate(json['createdAt']),
  };
}

export function reportDetailFromJson(json: Record<string, unknown>): ReportDetail {
  const rawNotes = (json['notes'] as Record<string, unknown>[] | undefined) ?? [];
  return {
    id: (json['id'] as string) ?? '',
    description: (json['description'] as string) ?? '',
    latitude: Number(json['latitude'] ?? 0),
    longitude: Number(json['longitude'] ?? 0),
    address: (json['address'] as string | null) ?? null,
    photoUrl: normalizePhotoUrl(json['photoUrl'] as string | null),
    status: parseStatus(json['status'] as string) ?? 'Nuevo',
    urgency: parseUrgency(json['urgency'] as string) ?? 'Media',
    jurisdiction: parseJurisdiction(json['jurisdiction'] as string) ?? 'Municipal',
    createdAt: parseDate(json['createdAt']),
    updatedAt: parseDate(json['updatedAt']),
    updatedByAdminName: (json['updatedByAdminName'] as string | null) ?? null,
    notes: rawNotes.map(reportNoteFromJson),
    assignedCrew: (json['assignedCrew'] as string | null) ?? null,
    citizenName: (json['citizenName'] as string | null) ?? null,
    citizenEmail: (json['citizenEmail'] as string | null) ?? null,
    citizenPhone: (json['citizenPhone'] as string | null) ?? null,
    damageType: (json['damageType'] as string | null) ?? null,
    references: (json['references'] as string | null) ?? null,
  };
}
