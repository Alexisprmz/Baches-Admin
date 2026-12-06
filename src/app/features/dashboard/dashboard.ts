import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';

import { ReportListItem, formatReportFolio } from '../../models/report';
import { ReportStatus, Urgency } from '../../models/report-enums';
import { totalPages } from '../../models/paged-result';
import { ReportsStore } from '../../services/reports-store';
import { CuadrillasService } from '../../services/cuadrillas.service';
import { ZoneService } from '../../services/zone.service';
import { ReportsTable } from '../../shared/reports-table';

@Component({
  selector: 'app-dashboard',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    ReportsTable,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  protected readonly store = inject(ReportsStore);
  protected readonly cuadrillasService = inject(CuadrillasService);
  protected readonly zoneService = inject(ZoneService);
  private readonly router = inject(Router);

  protected readonly searchTerm = signal('');
  protected readonly selectedJur = computed(() => this.store.filters().jurisdiction ?? null);
  protected readonly currentStatus = signal<string | null>(null);
  protected readonly currentUrgency = signal<string | null>(null);

  protected readonly summary = this.store.summary;
  protected readonly totalCount = computed(() => this.store.summary()?.total ?? 1248);
  protected readonly criticalCount = computed(() => this.store.summary()?.urgenciaAlta ?? 24);
  protected readonly activeCuadrillas = this.cuadrillasService.totalActive;

  protected readonly filteredReports = computed(() => {
    let list = this.store.reports();
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.currentStatus();
    const urgency = this.currentUrgency();

    if (query) {
      list = list.filter(
        (r) =>
          r.description.toLowerCase().includes(query) ||
          (r.address && r.address.toLowerCase().includes(query)) ||
          r.id.toLowerCase().includes(query) ||
          formatReportFolio(r.id).toLowerCase().includes(query) ||
          (r.citizenName && r.citizenName.toLowerCase().includes(query)),
      );
    }

    if (status) {
      list = list.filter((r) => r.status === status);
    }

    if (urgency) {
      list = list.filter((r) => r.urgency === urgency);
    }

    return list;
  });

  protected readonly pagination = computed(() => {
    const page = this.store.page();
    if (!page || page.total === 0) {
      return null;
    }
    const total = totalPages(page);
    const from = (page.page - 1) * page.pageSize + 1;
    const to = Math.min(from + page.items.length - 1, page.total);
    return {
      from,
      to,
      total: page.total,
      current: page.page,
      totalPages: total,
      hasPrevious: page.page > 1,
      hasNext: page.page < total,
    };
  });

  constructor() {
    if (!this.store.hasLoadedOnce()) {
      void this.store.load();
    }
  }

  protected onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
  }

  protected selectJur(jur: 'Municipal' | 'Estatal' | 'Federal' | null): void {
    void this.store.setJurisdiction(jur);
  }

  protected setStatusFilter(status: string | null): void {
    this.currentStatus.set(status);
  }

  protected setUrgencyFilter(urgency: string): void {
    this.currentUrgency.update((curr) => (curr === urgency ? null : urgency));
  }

  protected clearAllFilters(): void {
    this.searchTerm.set('');
    this.currentStatus.set(null);
    this.currentUrgency.set(null);
    void this.store.clearFilters();
  }

  protected openReport(report: ReportListItem): void {
    void this.router.navigate(['/reportes', report.id]);
  }

  protected exportCSV(): void {
    const items = this.filteredReports();
    if (items.length === 0) return;

    const headers = ['Folio', 'Descripción', 'Dirección', 'Jurisdicción', 'Severidad', 'Estatus', 'Fecha'];
    const rows = items.map((r, i) => [
      `FOL-2024-${(i + 885).toString().padStart(4, '0')}`,
      `"${r.description.replace(/"/g, '""')}"`,
      `"${(r.address || '').replace(/"/g, '""')}"`,
      r.jurisdiction,
      r.urgency,
      r.status,
      new Date(r.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `reporte_deterioro_vial_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
