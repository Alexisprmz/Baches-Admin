import { parseStatus, parseUrgency, ReportStatus, Urgency } from './report-enums';

export interface HeatPoint {
  id: string;
  latitude: number;
  longitude: number;
  urgency: Urgency;
  status: ReportStatus;
}

export function heatPointFromJson(json: Record<string, unknown>): HeatPoint {
  return {
    id: (json['id'] as string) ?? '',
    latitude: Number(json['latitude'] ?? 0),
    longitude: Number(json['longitude'] ?? 0),
    urgency: parseUrgency(json['urgency'] as string) ?? 'Media',
    status: parseStatus(json['status'] as string) ?? 'Nuevo',
  };
}
