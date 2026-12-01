import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';

import { CuadrillasService } from '../services/cuadrillas.service';
import { ReportsStore } from '../services/reports-store';
import { ZoneService } from '../services/zone.service';
import { Cuadrilla } from '../models/cuadrilla';

export interface AssignCuadrillaDialogData {
  reportId: string;
  folio?: string;
  address?: string;
  urgency?: string;
  jurisdiction?: 'Municipal' | 'Estatal' | 'Federal';
  currentCuadrillaId?: string | null;
}

@Component({
  selector: 'app-assign-cuadrilla-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-icon-box">
          <mat-icon>engineering</mat-icon>
        </div>
        <div>
          <h2 mat-dialog-title class="dialog-title">
            Asignar Cuadrilla a este Bache
          </h2>
          <p class="dialog-subtitle">
            Folio {{ data.folio || 'REP-2024' }} &middot; {{ data.address || 'Ubicación georreferenciada' }}
          </p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <!-- Jurisdicción requerida y regla de 1 cuadrilla por bache -->
        <div class="jurisdiction-banner">
          <mat-icon class="jur-badge-icon">verified_user</mat-icon>
          <div class="jur-banner-text">
            <span>Jurisdicci&oacute;n Asignada: <strong>{{ targetJurisdiction() }}</strong></span>
            <small>Regla: Cada cuadrilla solo puede atender 1 bache activo a la vez.</small>
          </div>
        </div>

        <form [formGroup]="form" class="assign-form">
          <!-- Selector de Cuadrilla -->
          <div class="form-group">
            <label class="field-label">
              <mat-icon class="label-icon">groups</mat-icon>
              Cuadrilla de la Jurisdicci&oacute;n {{ targetJurisdiction() }} *
            </label>
            <div class="custom-select-box">
              <select formControlName="cuadrillaId" class="native-select">
                <option value="" disabled>Selecciona una cuadrilla...</option>
                @for (c of availableCuadrillas(); track c.id) {
                  <option
                    [value]="c.id"
                    [disabled]="c.status !== 'disponible' && c.id !== data.currentCuadrillaId"
                  >
                    {{ c.name }} ({{ c.jurisdiction }}) &middot; {{ c.supervisor }} — {{ statusLabel(c.status) }}
                    {{ c.status === 'asignada' && c.id !== data.currentCuadrillaId ? ' (Ocupada en otro reporte)' : '' }}
                  </option>
                }
              </select>
            </div>
            @if (availableCuadrillas().length === 0) {
              <p class="no-cuadrillas-hint">
                No hay cuadrillas registradas para la jurisdicci&oacute;n {{ targetJurisdiction() }}.
              </p>
            }
          </div>

          <!-- Cuadrilla seleccionada info preview -->
          @if (selectedCuadrilla; as sel) {
            <div class="cuadrilla-preview-card">
              <div class="preview-header">
                <span
                  class="preview-badge"
                  [class.badge-available]="sel.status === 'disponible'"
                  [class.badge-assigned]="sel.status === 'asignada'"
                  [class.badge-busy]="sel.status === 'no_disponible'"
                >
                  ● {{ statusLabel(sel.status) }}
                </span>
                <span class="preview-code">{{ sel.code }} &middot; {{ sel.jurisdiction }}</span>
              </div>
              <div class="preview-body">
                <div><strong>Supervisor:</strong> {{ sel.supervisor }}</div>
                <div><strong>Vehículo:</strong> {{ sel.vehicle }} ({{ sel.plateNumber }})</div>
                <div><strong>Especialidad:</strong> {{ sel.specialty }}</div>
                <div><strong>Ubicación actual:</strong> {{ sel.currentLocation }}</div>
              </div>
            </div>
          }
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-actions">
        <button mat-button type="button" (click)="cancel()">Cancelar</button>
        <button
          mat-flat-button
          color="primary"
          type="button"
          class="submit-dispatch-btn"
          [disabled]="form.invalid || !canAssignSelected()"
          (click)="confirm()"
        >
          <mat-icon>send</mat-icon>
          Asignar Cuadrilla
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [
    `
      .dialog-container {
        padding: 24px;
        min-width: 500px;
        max-width: 600px;
      }

      .dialog-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 16px;

        .header-icon-box {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #1d4ed8;
          flex-shrink: 0;

          mat-icon {
            font-size: 26px;
            width: 26px;
            height: 26px;
          }
        }

        .dialog-title {
          font-size: 17px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
        }

        .dialog-subtitle {
          font-size: 12px;
          color: #64748b;
          margin: 4px 0 0 0;
        }
      }

      .jurisdiction-banner {
        display: flex;
        align-items: center;
        gap: 10px;
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        border-radius: 8px;
        padding: 10px 14px;
        margin-bottom: 16px;

        .jur-badge-icon {
          font-size: 22px;
          width: 22px;
          height: 22px;
          color: #16a34a;
        }

        .jur-banner-text {
          display: flex;
          flex-direction: column;

          span {
            font-size: 12.5px;
            color: #166534;

            strong {
              font-weight: 700;
            }
          }

          small {
            font-size: 10.5px;
            color: #15803d;
          }
        }
      }

      .assign-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .form-group {
        display: flex;
        flex-direction: column;
        gap: 6px;

        .field-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          color: #334155;

          .label-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
            color: #2563eb;
          }
        }

        .no-cuadrillas-hint {
          font-size: 11px;
          color: #dc2626;
          margin: 4px 0 0 0;
        }
      }

      .custom-select-box {
        border: 1.5px solid #cbd5e1;
        border-radius: 8px;
        background: #ffffff;
        padding: 2px 8px;
        transition: border-color 0.15s;

        &:focus-within {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        .native-select {
          width: 100%;
          border: none;
          outline: none;
          padding: 8px 0;
          font-size: 13px;
          color: #0f172a;
          background: transparent;
          font-weight: 500;
          cursor: pointer;

          option {
            padding: 6px;
          }
        }
      }

      .cuadrilla-preview-card {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 12px 14px;

        .preview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          padding-bottom: 6px;
          border-bottom: 1px solid #e2e8f0;

          .preview-badge {
            font-size: 11px;
            font-weight: 700;
            padding: 2px 8px;
            border-radius: 4px;

            &.badge-available {
              background: #dcfce7;
              color: #15803d;
            }

            &.badge-assigned {
              background: #dbeafe;
              color: #1d4ed8;
            }

            &.badge-busy {
              background: #fee2e2;
              color: #dc2626;
            }
          }

          .preview-code {
            font-size: 11px;
            font-weight: 700;
            color: #64748b;
          }
        }

        .preview-body {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px 14px;
          font-size: 11.5px;
          color: #334155;

          strong {
            color: #0f172a;
          }
        }
      }

      .dialog-actions {
        padding-top: 14px;
        border-top: 1px solid #f1f5f9;
        margin-top: 16px;
      }

      .submit-dispatch-btn {
        background: #1d4ed8 !important;
        color: #ffffff !important;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 6px;
      }
    `,
  ],
})
export class AssignCuadrillaDialog {
  protected readonly data = inject<AssignCuadrillaDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<AssignCuadrillaDialog>);
  private readonly cuadrillasService = inject(CuadrillasService);
  private readonly reportsStore = inject(ReportsStore);
  private readonly zoneService = inject(ZoneService);
  private readonly fb = inject(FormBuilder);

  protected readonly targetJurisdiction = computed<'Municipal' | 'Estatal' | 'Federal'>(() => {
    if (this.data.jurisdiction) {
      return this.data.jurisdiction;
    }
    const found = this.reportsStore
      .reports()
      .find((r) => r.id === this.data.reportId);
    if (found?.jurisdiction) {
      return found.jurisdiction;
    }
    return this.zoneService.currentZone();
  });

  protected readonly availableCuadrillas = computed(() => {
    const list = this.cuadrillasService.cuadrillas();
    const jur = this.targetJurisdiction();
    // Filtro estricto: solo cuadrillas de la misma jurisdicción del reporte
    return list.filter((c) => c.jurisdiction === jur);
  });

  protected readonly form = this.fb.nonNullable.group({
    cuadrillaId: ['', [Validators.required]],
  });

  constructor() {
    const validCurrent = this.availableCuadrillas().find(
      (c) => c.id === this.data.currentCuadrillaId,
    )?.id;
    const initial =
      validCurrent ||
      this.availableCuadrillas().find((c) => c.status === 'disponible')?.id ||
      this.availableCuadrillas()[0]?.id ||
      '';
    this.form.controls.cuadrillaId.setValue(initial);
  }

  protected get selectedCuadrilla(): Cuadrilla | null {
    const id = this.form.controls.cuadrillaId.value;
    return this.cuadrillasService.getCuadrilla(id);
  }

  protected canAssignSelected(): boolean {
    const sel = this.selectedCuadrilla;
    if (!sel) return false;
    if (sel.jurisdiction !== this.targetJurisdiction()) return false;
    if (this.cuadrillasService.getCuadrillaForReport(this.data.reportId, this.targetJurisdiction())) {
      return false;
    }
    return sel.status === 'disponible';
  }

  protected statusLabel(status: string): string {
    return status === 'asignada' ? 'Asignada a Reporte' : 'Disponible';
  }

  protected cancel(): void {
    this.dialogRef.close(null);
  }

  protected confirm(): void {
    if (this.form.invalid || !this.canAssignSelected()) return;
    const { cuadrillaId } = this.form.getRawValue();
    const assignment = this.cuadrillasService.assignCuadrilla(
      this.data.reportId,
      cuadrillaId,
      this.targetJurisdiction(),
    );
    this.dialogRef.close(assignment);
  }
}
