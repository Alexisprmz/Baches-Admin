import { Injectable, computed, inject, signal } from '@angular/core';
import { Cuadrilla, CuadrillaStatus, ReportAssignment } from '../models/cuadrilla';
import { ReportsService } from './reports.service';
import { ReportsStore } from './reports-store';

const STORAGE_KEY_CUADRILLAS = 'baches_admin_cuadrillas_v2';
const STORAGE_KEY_ASSIGNMENTS = 'baches_admin_assignments_v2';

const INITIAL_CUADRILLAS: Cuadrilla[] = [
  // --- MUNICIPAL ---
  {
    id: 'cuad-1',
    name: 'Cuadrilla ZN-04 (Pavimento)',
    code: 'ZN-04',
    supervisor: 'Sup. C. Domínguez',
    specialty: 'Pavimento Asfáltico y Bacheo Profundo',
    status: 'disponible',
    operativesCount: 5,
    vehicle: 'Camión Volteo V-12',
    plateNumber: 'SMA-49102-GTO',
    jurisdiction: 'Municipal',
    currentLocation: 'Calzada Independencia Norte #1420',
    bachesAtendidosHoy: 14,
    compliancePercent: 98,
    phone: '415-152-9601',
    assignedReportId: null,
  },
  {
    id: 'cuad-2',
    name: 'Cuadrilla Centro #04 (Obras)',
    code: 'C-04',
    supervisor: 'Ing. Roberto Morales Cárdenas',
    specialty: 'Bacheo Rápido y Corte Perimetral',
    status: 'disponible',
    operativesCount: 4,
    vehicle: 'Camión Volteo V-12',
    plateNumber: 'SMA-49182-JAL',
    jurisdiction: 'Municipal',
    currentLocation: 'Calle Correo y Pila Seca, Zona Centro',
    bachesAtendidosHoy: 11,
    compliancePercent: 91,
    phone: '415-152-9604',
    assignedReportId: null,
  },
  {
    id: 'cuad-3',
    name: 'Brigada Alpha Periférico',
    code: 'ALFA-3',
    supervisor: 'Ing. Marcos Valdivia',
    specialty: 'Mezcla Asfáltica y Sellado de Vialidades',
    status: 'disponible',
    operativesCount: 4,
    vehicle: 'Camión Asfaltador 5T',
    plateNumber: 'SMA-38411-GTO',
    jurisdiction: 'Municipal',
    currentLocation: 'Base Norte km 4.2',
    bachesAtendidosHoy: 9,
    compliancePercent: 96,
    phone: '415-152-9610',
    assignedReportId: null,
  },
  {
    id: 'cuad-4',
    name: 'Brigada Rápida Centro',
    code: 'BR-02',
    supervisor: 'Téc. Alejandro Ruiz',
    specialty: 'Baches Emergentes',
    status: 'disponible',
    operativesCount: 3,
    vehicle: 'Unidad Ligera Pick-up V-04',
    plateNumber: 'SMA-12903-GTO',
    jurisdiction: 'Municipal',
    currentLocation: 'Zona Centro / Guardias Viales',
    bachesAtendidosHoy: 4,
    compliancePercent: 90,
    phone: '415-152-9612',
    assignedReportId: null,
  },
  {
    id: 'cuad-7',
    name: 'Cuadrilla ZC-01 (Bacheo)',
    code: 'ZC-01',
    supervisor: 'Sup. L. Villalobos',
    specialty: 'Zona Centro y Calles Empedradas',
    status: 'disponible',
    operativesCount: 4,
    vehicle: 'Camión Volteo V-08',
    plateNumber: 'SMA-44012-GTO',
    jurisdiction: 'Municipal',
    currentLocation: 'Base Centro / Obras Públicas',
    bachesAtendidosHoy: 10,
    compliancePercent: 93,
    phone: '415-152-9640',
    assignedReportId: null,
  },
  {
    id: 'cuad-8',
    name: 'Cuadrilla San Antonio #05',
    code: 'SA-05',
    supervisor: 'Téc. Hugo Estrada',
    specialty: 'Bacheo Urbano y Banquetas',
    status: 'disponible',
    operativesCount: 4,
    vehicle: 'Camión Ligero 3.5T',
    plateNumber: 'SMA-77210-GTO',
    jurisdiction: 'Municipal',
    currentLocation: 'Col. San Antonio',
    bachesAtendidosHoy: 7,
    compliancePercent: 92,
    phone: '415-152-9650',
    assignedReportId: null,
  },

  // --- ESTATAL ---
  {
    id: 'cuad-5',
    name: 'Brigada Pesada Lázaro Cárdenas',
    code: 'BP-12',
    supervisor: 'Ing. Fernando Soto',
    specialty: 'Fresado y Reencarpetado Mayor',
    status: 'disponible',
    operativesCount: 8,
    vehicle: 'Fresadora Wirtgen & Rodillo Doble',
    plateNumber: 'GTO-99201-EST',
    jurisdiction: 'Estatal',
    currentLocation: 'Boulevard de la Conspiración km 3.5',
    bachesAtendidosHoy: 6,
    compliancePercent: 88,
    phone: '415-152-9620',
    assignedReportId: null,
  },
  {
    id: 'cuad-9',
    name: 'Cuadrilla Estatal GTO-03',
    code: 'GTO-03',
    supervisor: 'Ing. Raúl Mendoza',
    specialty: 'Rutas Estatales Conexas y Bulevares',
    status: 'disponible',
    operativesCount: 5,
    vehicle: 'Camión Volteo 7T',
    plateNumber: 'GTO-55102-EST',
    jurisdiction: 'Estatal',
    currentLocation: 'Calzada de la Aurora km 2.1',
    bachesAtendidosHoy: 8,
    compliancePercent: 94,
    phone: '415-152-9625',
    assignedReportId: null,
  },
  {
    id: 'cuad-10',
    name: 'Brigada Enlace Dolores (GTO-53)',
    code: 'DOL-01',
    supervisor: 'Téc. Martín Rivas',
    specialty: 'Carretera Estatal San Miguel - Dolores',
    status: 'disponible',
    operativesCount: 4,
    vehicle: 'Unidad de Apoyo Vial',
    plateNumber: 'GTO-11203-EST',
    jurisdiction: 'Estatal',
    currentLocation: 'Carretera Estatal GTO-53 km 4',
    bachesAtendidosHoy: 3,
    compliancePercent: 85,
    phone: '415-152-9628',
    assignedReportId: null,
  },

  // --- FEDERAL ---
  {
    id: 'cuad-6',
    name: 'Cuadrilla SICT-02 (Federal)',
    code: 'SICT-02',
    supervisor: 'Coord: Ing. P. Alatorre',
    specialty: 'Carreteras Federales de Alta Velocidad',
    status: 'disponible',
    operativesCount: 6,
    vehicle: 'Camión Heavy Duty SICT #08',
    plateNumber: 'FED-55019-SCT',
    jurisdiction: 'Federal',
    currentLocation: 'Carretera Federal 51 (SMA - Celaya) KM 7',
    bachesAtendidosHoy: 8,
    compliancePercent: 95,
    phone: '415-152-9630',
    assignedReportId: null,
  },
  {
    id: 'cuad-11',
    name: 'Cuadrilla SICT-08 (Libramiento)',
    code: 'SICT-08',
    supervisor: 'Ing. Carlos Navarrete',
    specialty: 'Libramiento Zavala y Tramos Federales',
    status: 'disponible',
    operativesCount: 5,
    vehicle: 'Camión Bacheador Federal',
    plateNumber: 'FED-33201-SCT',
    jurisdiction: 'Federal',
    currentLocation: 'Libramiento José Manuel Zavala km 4.5',
    bachesAtendidosHoy: 7,
    compliancePercent: 92,
    phone: '415-152-9635',
    assignedReportId: null,
  },
  {
    id: 'cuad-12',
    name: 'Brigada Federal 111 (Querétaro)',
    code: 'FED-111',
    supervisor: 'Téc. Jaime Torres',
    specialty: 'Carretera Federal 111 SMA - Querétaro',
    status: 'disponible',
    operativesCount: 4,
    vehicle: 'Pick-up Supervisión SCT',
    plateNumber: 'FED-88012-SCT',
    jurisdiction: 'Federal',
    currentLocation: 'Carretera Federal 111 km 8',
    bachesAtendidosHoy: 2,
    compliancePercent: 80,
    phone: '415-152-9638',
    assignedReportId: null,
  },
];

@Injectable({ providedIn: 'root' })
export class CuadrillasService {
  private readonly reportsService = inject(ReportsService);
  private readonly reportsStore = inject(ReportsStore);

  private readonly _cuadrillas = signal<Cuadrilla[]>(this.loadCuadrillas());
  private readonly _assignments = signal<Record<string, ReportAssignment>>(this.loadAssignments());

  readonly cuadrillas = this._cuadrillas.asReadonly();
  readonly assignments = this._assignments.asReadonly();

  readonly totalActive = computed(
    () => this._cuadrillas().filter((c) => c.status === 'disponible' || c.status === 'asignada').length,
  );
  readonly disponiblesCount = computed(
    () => this._cuadrillas().filter((c) => c.status === 'disponible').length,
  );
  readonly asignadasCount = computed(
    () => this._cuadrillas().filter((c) => c.status === 'asignada').length,
  );
  readonly noDisponiblesCount = computed(
    () => this._cuadrillas().filter((c) => c.status === 'no_disponible').length,
  );

  // Alias retrocompatible
  readonly enSitioCount = this.asignadasCount;
  readonly recargaCount = this.noDisponiblesCount;

  private loadCuadrillas(): Cuadrilla[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_CUADRILLAS);
      if (data) {
        const parsed: Cuadrilla[] = JSON.parse(data);
        return parsed.map((c) => {
          const isAssigned =
            c.status === 'asignada' ||
            (c.status as string) === 'en_sitio' ||
            Boolean(c.assignedReportId);
          return {
            ...c,
            status: isAssigned ? 'asignada' : 'disponible',
          };
        });
      }
    } catch {
      // Ignorar errores de storage
    }
    return INITIAL_CUADRILLAS;
  }

  private loadAssignments(): Record<string, ReportAssignment> {
    try {
      const data = localStorage.getItem(STORAGE_KEY_ASSIGNMENTS);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Ignorar errores de storage
    }
    return {};
  }

  private saveCuadrillas(): void {
    try {
      localStorage.setItem(STORAGE_KEY_CUADRILLAS, JSON.stringify(this._cuadrillas()));
    } catch {
      // Ignorado
    }
  }

  private saveAssignments(): void {
    try {
      localStorage.setItem(STORAGE_KEY_ASSIGNMENTS, JSON.stringify(this._assignments()));
    } catch {
      // Ignorado
    }
  }

  getCuadrilla(id: string): Cuadrilla | null {
    return this._cuadrillas().find((c) => c.id === id) ?? null;
  }

  getAssignment(reportId: string): ReportAssignment | null {
    return this._assignments()[reportId] ?? null;
  }

  getCuadrillaForReport(
    reportId: string,
    expectedJurisdiction?: 'Municipal' | 'Estatal' | 'Federal',
  ): Cuadrilla | null {
    const repInStore = this.reportsStore.reports().find((r) => r.id === reportId);
    const reportJur = expectedJurisdiction ?? repInStore?.jurisdiction;

    const asgn = this._assignments()[reportId];
    if (asgn) {
      const cuadrilla = this.getCuadrilla(asgn.cuadrillaId);
      if (cuadrilla && (!reportJur || cuadrilla.jurisdiction === reportJur)) {
        return cuadrilla;
      }
    }

    if (repInStore?.assignedCrew) {
      const byName = this._cuadrillas().find(
        (c) =>
          c.name.toLowerCase() === repInStore.assignedCrew!.toLowerCase() &&
          (!reportJur || c.jurisdiction === reportJur),
      );
      if (byName) return byName;
    }

    return null;
  }

  /**
   * Asigna una cuadrilla a un bache (relación estricta 1 a 1, de la misma jurisdicción,
   * y sin permitir reasignar si el reporte ya cuenta con una cuadrilla asignada).
   */
  assignCuadrilla(
    reportId: string,
    cuadrillaId: string,
    reportJurisdiction?: 'Municipal' | 'Estatal' | 'Federal',
  ): ReportAssignment | null {
    const currentCuadrilla = this.getCuadrilla(cuadrillaId);
    if (!currentCuadrilla) return null;

    const expectedJur =
      reportJurisdiction ??
      this.reportsStore.reports().find((r) => r.id === reportId)?.jurisdiction;

    // Validar que la cuadrilla pertenezca estrictamente a la misma jurisdicción del reporte
    if (expectedJur && currentCuadrilla.jurisdiction !== expectedJur) {
      return null;
    }

    // No permitir reasignar si este reporte ya tiene una cuadrilla válida asignada
    const existingCuadrilla = this.getCuadrillaForReport(reportId, expectedJur);
    if (existingCuadrilla) {
      return null;
    }

    // No permitir asignar una cuadrilla que ya está ocupada en otro reporte
    if (currentCuadrilla.status === 'asignada' || currentCuadrilla.assignedReportId) {
      return null;
    }

    const assignment: ReportAssignment = {
      reportId,
      cuadrillaId,
      assignedAt: new Date().toISOString(),
      status: 'asignada',
    };

    this._assignments.update((map) => ({ ...map, [reportId]: assignment }));
    this.saveAssignments();

    // Actualizar estado de cuadrilla a asignada vinculado a este reporte único
    this.updateCuadrillaStatus(cuadrillaId, 'asignada', reportId);

    // Actualizar en automático el reporte a "En Reparación" (EnRevision/EnReparacion en backend) y persistir la cuadrilla asignada
    try {
      this.reportsService
        .updateStatus(
          reportId,
          'EnRevision',
          `Cuadrilla ${currentCuadrilla?.name || ''} asignada. Estatus cambiado a En Reparación.`,
          currentCuadrilla?.name ?? null,
        )
        .subscribe({
          next: (updated) => {
            this.reportsStore.patchFromDetail(updated);
          },
          error: () => {},
        });
    } catch {
      // Ignorado
    }

    return assignment;
  }

  /**
   * Cuando un reporte es marcado como Reparado, se libera su cuadrilla a 'disponible'.
   */
  onReportReparado(reportId: string): void {
    const asgn = this.getAssignment(reportId);
    if (asgn) {
      this.updateCuadrillaStatus(asgn.cuadrillaId, 'disponible', null);
    }
  }

  unassignCuadrilla(reportId: string): void {
    const asgn = this.getAssignment(reportId);
    if (asgn) {
      this.updateCuadrillaStatus(asgn.cuadrillaId, 'disponible', null);
    }
    this._assignments.update((map) => {
      const copy = { ...map };
      delete copy[reportId];
      return copy;
    });
    this.saveAssignments();
  }

  updateBitacora(reportId: string, data: Partial<ReportAssignment>): void {
    const current = this.getAssignment(reportId);
    if (!current) return;
    const updated = { ...current, ...data };
    this._assignments.update((map) => ({ ...map, [reportId]: updated }));
    this.saveAssignments();
  }

  updateCuadrillaStatus(
    cuadrillaId: string,
    status: CuadrillaStatus,
    assignedReportId?: string | null,
  ): void {
    this._cuadrillas.update((list) =>
      list.map((c) =>
        c.id === cuadrillaId
          ? {
              ...c,
              status,
              assignedReportId:
                assignedReportId !== undefined
                  ? assignedReportId
                  : status === 'asignada'
                    ? c.assignedReportId
                    : null,
            }
          : c,
      ),
    );
    this.saveCuadrillas();
  }
}
