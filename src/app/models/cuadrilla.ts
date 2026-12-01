export type CuadrillaStatus = 'disponible' | 'no_disponible' | 'asignada';

export interface Cuadrilla {
  id: string;
  name: string;
  code: string;
  supervisor: string;
  specialty: string;
  status: CuadrillaStatus;
  operativesCount: number;
  vehicle: string;
  plateNumber: string;
  jurisdiction: 'Municipal' | 'Estatal' | 'Federal';
  currentLocation: string;
  bachesAtendidosHoy: number;
  compliancePercent: number;
  phone: string;
  assignedReportId?: string | null;
}

export interface ReportAssignment {
  reportId: string;
  cuadrillaId: string;
  assignedAt: string;
  status: 'asignada' | 'en_proceso' | 'completado';
  materialType?: string;
  volumeM3?: number;
  areaM2?: number;
  estimatedCost?: number;
  budgetCode?: string;
  technicalObservations?: string;
}
