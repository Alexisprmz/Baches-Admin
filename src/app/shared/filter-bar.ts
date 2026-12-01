import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { REPORT_STATUSES, STATUS_META, URGENCIES, URGENCY_META, ReportStatus, Urgency } from '../models/report-enums';
import { ReportFilters, hasActiveFilters } from '../models/report-filters';

/** Barra de filtros de la bandeja (fecha, estado y urgencia). */
@Component({
  selector: 'app-filter-bar',
  imports: [MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filter-bar">
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Desde</mat-label>
        <input matInput type="date" [value]="dateValue(filters().from)" (change)="onFrom($event)" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Hasta</mat-label>
        <input matInput type="date" [value]="dateValue(filters().to)" (change)="onTo($event)" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Estado</mat-label>
        <mat-icon matPrefix>flag</mat-icon>
        <mat-select [value]="filters().status" (selectionChange)="onStatus($event.value)">
          <mat-option [value]="null">Todos</mat-option>
          @for (status of statuses; track status) {
            <mat-option [value]="status">{{ statusLabel(status) }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Urgencia</mat-label>
        <mat-icon matPrefix>priority_high</mat-icon>
        <mat-select [value]="filters().urgency" (selectionChange)="onUrgency($event.value)">
          <mat-option [value]="null">Todas</mat-option>
          @for (urgency of urgencies; track urgency) {
            <mat-option [value]="urgency">{{ urgencyLabel(urgency) }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      @if (active()) {
        <button mat-button class="clear-button" (click)="clear.emit()">
          <mat-icon>filter_alt_off</mat-icon>
          Limpiar filtros
        </button>
      }
    </div>
  `,
  styles: [
    `
      .filter-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
      }

      .filter-field {
        width: 190px;
        font-size: 14px;
      }

      .filter-field:first-child,
      .filter-field:nth-child(2) {
        width: 165px;
      }

      .clear-button {
        color: var(--app-primary);
      }
    `,
  ],
})
export class FilterBar {
  readonly filters = input.required<ReportFilters>();
  readonly filtersChange = output<ReportFilters>();
  readonly clear = output<void>();

  protected readonly statuses = REPORT_STATUSES;
  protected readonly urgencies = URGENCIES;

  protected active(): boolean {
    return hasActiveFilters(this.filters());
  }

  protected statusLabel(status: ReportStatus): string {
    return STATUS_META[status].label;
  }

  protected urgencyLabel(urgency: Urgency): string {
    return URGENCY_META[urgency].label;
  }

  protected dateValue(date: Date | null): string {
    if (!date) {
      return '';
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  protected onFrom(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.filtersChange.emit({ ...this.filters(), from: this.parse(value, false), page: 1 });
  }

  protected onTo(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.filtersChange.emit({ ...this.filters(), to: this.parse(value, true), page: 1 });
  }

  protected onStatus(status: ReportStatus | null): void {
    this.filtersChange.emit({ ...this.filters(), status, page: 1 });
  }

  protected onUrgency(urgency: Urgency | null): void {
    this.filtersChange.emit({ ...this.filters(), urgency, page: 1 });
  }

  private parse(value: string, endOfDay: boolean): Date | null {
    if (!value) {
      return null;
    }
    const [year, month, day] = value.split('-').map(Number);
    if (!year || !month || !day) {
      return null;
    }
    return endOfDay
      ? new Date(year, month - 1, day, 23, 59, 59)
      : new Date(year, month - 1, day, 0, 0, 0);
  }
}
