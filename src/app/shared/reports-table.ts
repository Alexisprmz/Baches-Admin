import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';

import { ReportListItem, formatReportFolio } from '../models/report';
import { CuadrillasService } from '../services/cuadrillas.service';
import { AssignCuadrillaDialog } from './assign-cuadrilla-dialog';
import { formatDateTime } from './format';

@Component({
  selector: 'app-reports-table',
  imports: [MatIconModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="reports-table-container">
      <table class="custom-reports-table">
        <thead>
          <tr>
            <th class="col-check">
              <input type="checkbox" class="table-check" />
            </th>
            <th class="col-folio">FOLIO</th>
            <th class="col-evidence">EVIDENCIA</th>
            <th class="col-location">UBICACI&Oacute;N &amp; GPS</th>
            <th class="col-jurisdiction">JURISDICCI&Oacute;N</th>
            <th class="col-severity">SEVERIDAD</th>
            <th class="col-status">ESTATUS</th>
            <th class="col-date">FECHA REPORTE</th>
            <th class="col-cuadrilla">CUADRILLA ASIGNADA</th>
          </tr>
        </thead>
        <tbody>
          @for (report of reports(); track report.id; let i = $index) {
            @let cuadrilla = cuadrillasService.getCuadrillaForReport(report.id, report.jurisdiction);
            <tr class="report-row" (click)="open.emit(report)">
              <!-- Checkbox -->
              <td class="col-check" (click)="$event.stopPropagation()">
                <input type="checkbox" class="table-check" />
              </td>

              <!-- Folio -->
              <td class="col-folio">
                <span class="folio-code">{{ formatFolio(report) }}</span>
                <span class="citizen-id">{{ report.citizenName || 'Ciudadano SMA' }}</span>
              </td>

              <!-- Evidencia -->
              <td class="col-evidence">
                <div class="evidence-thumb-box">
                  @if (report.photoUrl) {
                    <img [src]="report.photoUrl" alt="Evidencia" class="evidence-img" />
                  } @else {
                    <div class="evidence-placeholder">
                      <mat-icon>photo_camera</mat-icon>
                    </div>
                  }
                  <span class="thumb-count-badge">x1</span>
                </div>
              </td>

              <!-- Ubicación & GPS -->
              <td class="col-location">
                <div class="street-line">{{ report.address || report.description }}</div>
                <div class="neighborhood-line">San Miguel de Allende, Gto.</div>
                <div class="gps-coords">
                  <mat-icon class="pin-mini-icon">location_on</mat-icon>
                  <span>{{ report.latitude.toFixed(4) }}&deg; N, {{ report.longitude.toFixed(4) }}&deg; W</span>
                </div>
              </td>

              <!-- Jurisdicción -->
              <td class="col-jurisdiction">
                <span class="jur-badge" [class]="'jur-' + report.jurisdiction.toLowerCase()">
                  {{ report.jurisdiction }}
                </span>
              </td>

              <!-- Severidad -->
              <td class="col-severity">
                <span class="severity-pill" [class]="'sev-' + report.urgency.toLowerCase()">
                  <span class="sev-bullet"></span>
                  <span>{{ severityLabel(report.urgency) }}</span>
                </span>
              </td>

              <!-- Estatus -->
              <td class="col-status">
                <span class="status-pill" [class]="'st-' + report.status.toLowerCase()">
                  <span class="st-bullet"></span>
                  <span>{{ statusLabel(report.status, cuadrilla !== null) }}</span>
                </span>
              </td>

              <!-- Fecha Reporte -->
              <td class="col-date">
                <div class="date-line">{{ formatDate(report.createdAt) }}</div>
                <div class="time-line">{{ formatTime(report.createdAt) }} hrs</div>
              </td>

              <!-- Cuadrilla Asignada -->
              <td class="col-cuadrilla" (click)="$event.stopPropagation()">
                @if (cuadrilla) {
                  <div class="assigned-cuadrilla-box">
                    <div class="cuadrilla-name-row">
                      <span class="cuadrilla-dot"></span>
                      <strong class="cuadrilla-name">{{ cuadrilla.name }}</strong>
                    </div>
                    <span class="cuadrilla-resp">Resp: {{ cuadrilla.supervisor }}</span>
                  </div>
                } @else {
                  <div class="unassigned-box">
                    @if (report.urgency === 'Alta') {
                      <div class="urgent-alert">
                        <mat-icon class="alert-icon">warning</mat-icon>
                        <span>Despacho Urgente</span>
                      </div>
                    } @else {
                      <span class="pending-text">Sin Asignaci&oacute;n</span>
                    }
                    <button
                      type="button"
                      class="btn-assign-action"
                      (click)="openAssignDialog(report, null)"
                    >
                      <mat-icon>add_task</mat-icon>
                      Asignar Cuadrilla
                    </button>
                  </div>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: [
    `
      .reports-table-container {
        width: 100%;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        overflow-x: auto;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      }

      .custom-reports-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12.5px;
        color: #1e293b;
        text-align: left;

        thead tr {
          background: #f8fafc;
          border-bottom: 1.5px solid #e2e8f0;
        }

        th {
          padding: 12px 14px;
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          white-space: nowrap;
        }

        tbody tr.report-row {
          border-bottom: 1px solid #f1f5f9;
          transition: background 0.15s;
          cursor: pointer;

          &:hover {
            background: #f8fafc;
          }
        }

        td {
          padding: 14px;
          vertical-align: middle;
        }
      }

      .table-check {
        cursor: pointer;
        width: 15px;
        height: 15px;
        accent-color: #1d4ed8;
      }

      .col-folio {
        white-space: nowrap;

        .folio-code {
          display: block;
          font-weight: 700;
          color: #1d4ed8;
          font-family: monospace;
          font-size: 12.5px;
        }

        .citizen-id {
          display: block;
          font-size: 10px;
          color: #94a3b8;
          margin-top: 2px;
        }
      }

      .col-evidence {
        .evidence-thumb-box {
          position: relative;
          width: 48px;
          height: 48px;
          border-radius: 8px;
          overflow: hidden;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;

          .evidence-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .evidence-placeholder {
            color: #94a3b8;
            display: flex;
            align-items: center;
            justify-content: center;

            mat-icon {
              font-size: 24px;
            }
          }

          .thumb-count-badge {
            position: absolute;
            bottom: 2px;
            right: 2px;
            background: rgba(15, 23, 42, 0.75);
            color: #ffffff;
            font-size: 9px;
            font-weight: 700;
            padding: 1px 4px;
            border-radius: 4px;
          }
        }
      }

      .col-location {
        max-width: 240px;

        .street-line {
          font-weight: 600;
          color: #0f172a;
          line-height: 1.3;
          margin-bottom: 2px;
        }

        .neighborhood-line {
          font-size: 11px;
          color: #64748b;
          margin-bottom: 3px;
        }

        .gps-coords {
          display: flex;
          align-items: center;
          gap: 3px;
          font-size: 10.5px;
          color: #0284c7;
          font-family: monospace;

          .pin-mini-icon {
            font-size: 13px;
            width: 13px;
            height: 13px;
          }
        }
      }

      .jur-badge {
        font-size: 10.5px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 6px;
        border: 1px solid #bae6fd;
        background: #f0f9ff;
        color: #0369a1;

        &.jur-estatal {
          border-color: #fbcfe8;
          background: #fdf2f8;
          color: #be185d;
        }

        &.jur-federal {
          border-color: #ccfbf1;
          background: #f0fdf4;
          color: #047857;
        }
      }

      .severity-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 6px;

        .sev-bullet {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }

        &.sev-alta {
          background: #fee2e2;
          color: #b91c1c;

          .sev-bullet {
            background: #dc2626;
          }
        }

        &.sev-media {
          background: #fef3c7;
          color: #b45309;

          .sev-bullet {
            background: #d97706;
          }
        }

        &.sev-baja {
          background: #f1f5f9;
          color: #475569;

          .sev-bullet {
            background: #64748b;
          }
        }
      }

      .status-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 6px;

        .st-bullet {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }

        &.st-nuevo {
          background: #eff6ff;
          color: #1d4ed8;

          .st-bullet {
            background: #2563eb;
          }
        }

        &.st-enrevision {
          background: #fef3c7;
          color: #b45309;

          .st-bullet {
            background: #f59e0b;
          }
        }

        &.st-reparado {
          background: #dcfce7;
          color: #15803d;

          .st-bullet {
            background: #16a34a;
          }
        }
      }

      .col-date {
        white-space: nowrap;

        .date-line {
          font-weight: 600;
          color: #334155;
          font-size: 11.5px;
        }

        .time-line {
          font-size: 10.5px;
          color: #94a3b8;
          margin-top: 2px;
        }
      }

      .col-cuadrilla {
        min-width: 190px;

        .assigned-cuadrilla-box {
          display: flex;
          flex-direction: column;
          gap: 2px;

          .cuadrilla-name-row {
            display: flex;
            align-items: center;
            gap: 6px;

            .cuadrilla-dot {
              width: 7px;
              height: 7px;
              border-radius: 50%;
              background: #2563eb;
              flex-shrink: 0;
            }

            .cuadrilla-name {
              font-size: 12px;
              color: #0f172a;
              font-weight: 700;
            }
          }

          .cuadrilla-resp {
            font-size: 10.5px;
            color: #64748b;
            padding-left: 13px;
          }

          .btn-reassign-link {
            padding-left: 13px;
            font-size: 10.5px;
            color: #2563eb;
            font-weight: 600;
            background: transparent;
            border: none;
            cursor: pointer;
            text-align: left;

            &:hover {
              text-decoration: underline;
            }
          }
        }

        .unassigned-box {
          display: flex;
          flex-direction: column;
          gap: 4px;

          .urgent-alert {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 11px;
            font-weight: 700;
            color: #c2410c;

            .alert-icon {
              font-size: 14px;
              width: 14px;
              height: 14px;
            }
          }

          .pending-text {
            font-size: 11px;
            color: #94a3b8;
            font-style: italic;
          }

          .btn-assign-action {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 11px;
            font-weight: 700;
            color: #1d4ed8;
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            border-radius: 6px;
            padding: 3px 8px;
            cursor: pointer;
            transition: all 0.15s;

            mat-icon {
              font-size: 13px;
              width: 13px;
              height: 13px;
            }

            &:hover {
              background: #1d4ed8;
              color: #ffffff;
            }
          }
        }
      }
    `,
  ],
})
export class ReportsTable {
  readonly reports = input.required<ReportListItem[]>();
  readonly open = output<ReportListItem>();

  protected readonly cuadrillasService = inject(CuadrillasService);
  private readonly dialog = inject(MatDialog);

  protected formatFolio(report: ReportListItem): string {
    return formatReportFolio(report.id);
  }

  protected formatDate(iso: string | Date): string {
    const d = new Date(iso);
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  protected formatTime(iso: string | Date): string {
    const d = new Date(iso);
    const hours = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    return `${hours}:${mins}`;
  }

  protected severityLabel(urgency: string): string {
    switch (urgency) {
      case 'Alta':
        return 'Crítica (S4)';
      case 'Media':
        return 'Media (S2)';
      case 'Baja':
        return 'Baja (S1)';
      default:
        return urgency;
    }
  }

  protected statusLabel(status: string, hasCuadrilla: boolean): string {
    if (status === 'EnRevision' && hasCuadrilla) {
      return 'En Reparación';
    }
    switch (status) {
      case 'Nuevo':
        return 'Nuevo';
      case 'EnRevision':
        return 'En Revisión';
      case 'Reparado':
        return 'Reparado / Cerrado';
      default:
        return status;
    }
  }

  protected openAssignDialog(report: ReportListItem, currentCuadrillaId: string | null): void {
    if (this.cuadrillasService.getCuadrillaForReport(report.id, report.jurisdiction)) {
      return;
    }
    const dialogRef = this.dialog.open(AssignCuadrillaDialog, {
      data: {
        reportId: report.id,
        folio: formatReportFolio(report.id),
        address: report.address || report.description,
        urgency: report.urgency,
        jurisdiction: report.jurisdiction,
        currentCuadrillaId,
      },
      width: '560px',
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        // Asignación guardada en cuadrillasService
      }
    });
  }
}
