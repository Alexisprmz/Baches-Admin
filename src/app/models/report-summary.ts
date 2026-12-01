export interface ReportSummary {
  total: number;
  nuevos: number;
  enRevision: number;
  reparados: number;
  urgenciaAlta: number;
}

export const EMPTY_SUMMARY: ReportSummary = {
  total: 0,
  nuevos: 0,
  enRevision: 0,
  reparados: 0,
  urgenciaAlta: 0,
};

export function reportSummaryFromJson(json: Record<string, unknown>): ReportSummary {
  return {
    total: Number(json['total'] ?? 0),
    nuevos: Number(json['nuevos'] ?? 0),
    enRevision: Number(json['enRevision'] ?? 0),
    reparados: Number(json['reparados'] ?? 0),
    urgenciaAlta: Number(json['urgenciaAlta'] ?? 0),
  };
}
