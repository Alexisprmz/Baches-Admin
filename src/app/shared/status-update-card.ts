import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { REPORT_STATUSES, STATUS_META, ReportStatus } from '../models/report-enums';
import { StatusChip } from './chips';

/** Formulario para cambiar el estatus de un reporte y registrar una nota técnica. */
@Component({
  selector: 'app-status-update-card',
  imports: [
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    StatusChip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-card status-card">
      <div class="card-title">
        <mat-icon>edit_note</mat-icon>
        Gestión de estatus
      </div>

      <div class="current-row">
        <span>Estatus actual:</span>
        <app-status-chip [status]="currentStatus()" />
      </div>

      @if (locked()) {
        <div class="locked-note">
          <mat-icon>lock_outline</mat-icon>
          <span>Este reporte ya fue reparado. Su estatus no puede modificarse.</span>
        </div>
      } @else {
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nuevo estatus</mat-label>
          <mat-icon matPrefix>flag</mat-icon>
          <mat-select
            [value]="selectedStatus()"
            [disabled]="saving()"
            (selectionChange)="statusChange.emit($event.value)"
          >
            @for (status of statuses; track status) {
              <mat-option [value]="status">{{ statusLabel(status) }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nota técnica (opcional)</mat-label>
          <textarea
            matInput
            rows="3"
            [value]="note()"
            [disabled]="saving()"
            (input)="noteChange.emit($any($event.target).value)"
          ></textarea>
        </mat-form-field>

        <div class="actions">
          <button mat-flat-button color="primary" [disabled]="!canSave()" (click)="save.emit()">
            @if (saving()) {
              <mat-spinner diameter="18" />
            } @else {
              <mat-icon>save</mat-icon>
            }
            Guardar cambio
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .status-card {
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .card-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 16px;
        font-weight: 600;
        color: var(--app-primary);
      }

      .current-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        font-size: 14px;
      }

      .locked-note {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px;
        border-radius: 12px;
        background: #eef2f5;
        color: var(--app-text-muted);
        font-size: 14px;
      }

      .full-width {
        width: 100%;
      }

      .actions {
        display: flex;
        justify-content: flex-end;
      }
    `,
  ],
})
export class StatusUpdateCard {
  readonly currentStatus = input.required<ReportStatus>();
  readonly selectedStatus = input.required<ReportStatus>();
  readonly saving = input(false);
  readonly locked = input(false);
  readonly note = input('');

  readonly statusChange = output<ReportStatus>();
  readonly noteChange = output<string>();
  readonly save = output<void>();

  protected readonly statuses = REPORT_STATUSES;

  protected readonly canSave = computed(() => {
    if (this.saving()) {
      return false;
    }
    return this.selectedStatus() !== this.currentStatus() || this.note().trim().length > 0;
  });

  protected statusLabel(status: ReportStatus): string {
    return STATUS_META[status].label;
  }
}
