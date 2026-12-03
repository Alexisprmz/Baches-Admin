import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ApiException, toApiException } from '../core/api-exception';
import { SessionStorage } from '../core/session-storage';
import { PagedResult } from '../models/paged-result';
import { ReportDetail, ReportListItem } from '../models/report';
import { DEFAULT_FILTERS, ReportFilters } from '../models/report-filters';
import { EMPTY_SUMMARY, ReportSummary } from '../models/report-summary';
import { ReportsService } from './reports.service';
import { ZoneService } from './zone.service';

/** Estado de la bandeja de reportes: filtros, página actual y resumen. */
@Injectable({ providedIn: 'root' })
export class ReportsStore {
  private readonly service = inject(ReportsService);
  private readonly zoneService = inject(ZoneService);
  private readonly sessionStorage = inject(SessionStorage);

  private readonly _filters = signal<ReportFilters>({
    ...DEFAULT_FILTERS,
    jurisdiction: this.zoneService.currentZone(),
  });
  private readonly _page = signal<PagedResult<ReportListItem> | null>(null);
  private readonly _summary = signal<ReportSummary>({ ...EMPTY_SUMMARY });
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  constructor() {
    effect(() => {
      const currentZone = this.zoneService.currentZone();
      if (this._filters().jurisdiction !== currentZone) {
        this._filters.update((f) => ({ ...f, jurisdiction: currentZone, page: 1 }));
        if (this.sessionStorage.readToken()) {
          void this.load(false);
        }
      }
    });

    if (typeof window !== 'undefined') {
      window.setInterval(() => {
        if (!this._loading() && this.sessionStorage.readToken()) {
          void this.load(false);
        }
      }, 8000);

      window.addEventListener('focus', () => {
        if (!this._loading() && this.sessionStorage.readToken()) {
          void this.load(false);
        }
      });
    }
  }

  readonly filters = this._filters.asReadonly();
  readonly page = this._page.asReadonly();
  readonly summary = this._summary.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly reports = computed(() => this._page()?.items ?? []);
  readonly hasLoadedOnce = computed(() => this._page() !== null);

  /** Carga la página actual de reportes y el resumen en paralelo. */
  async load(showSpinner = true): Promise<void> {
    if (showSpinner) {
      this._loading.set(true);
      this._error.set(null);
    }

    try {
      const jur = this._filters().jurisdiction ?? this.zoneService.currentZone();
      const [page, summary] = await Promise.all([
        firstValueFrom(this.service.fetchReports(this._filters())),
        firstValueFrom(this.service.fetchSummary(jur)),
      ]);
      this._page.set(page);
      this._summary.set(summary);
      this._error.set(null);
    } catch (error) {
      this._error.set(toApiException(error).message);
    } finally {
      this._loading.set(false);
    }
  }

  refresh(): Promise<void> {
    return this.load(false);
  }

  async applyFilters(filters: ReportFilters): Promise<void> {
    this._filters.set({ ...filters, page: 1 });
    await this.load();
  }

  async clearFilters(): Promise<void> {
    this._filters.set({ ...DEFAULT_FILTERS });
    await this.load();
  }

  async goToPage(page: number): Promise<void> {
    if (page < 1 || page === this._filters().page) {
      return;
    }
    this._filters.update((filters) => ({ ...filters, page }));
    await this.load();
  }

  nextPage(): Promise<void> {
    const current = this._page();
    if (!current) {
      return Promise.resolve();
    }
    return this.goToPage(this._filters().page + 1);
  }

  previousPage(): Promise<void> {
    return this.goToPage(this._filters().page - 1);
  }

  /** Reutiliza el detalle devuelto por la API para refrescar un elemento de la lista. */
  patchFromDetail(detail: ReportDetail): void {
    const current = this._page();
    if (!current) {
      return;
    }

    const items = current.items.map((item) =>
      item.id === detail.id
        ? {
          ...item,
          description: detail.description,
          latitude: detail.latitude,
          longitude: detail.longitude,
          address: detail.address,
          photoUrl: detail.photoUrl,
          status: detail.status,
          urgency: detail.urgency,
          jurisdiction: detail.jurisdiction,
          createdAt: detail.createdAt,
          updatedAt: detail.updatedAt,
          assignedCrew: detail.assignedCrew,
          citizenName: detail.citizenName,
          citizenEmail: detail.citizenEmail,
          citizenPhone: detail.citizenPhone,
          damageType: detail.damageType,
          references: detail.references,
        }
        : item,
    );

    this._page.set({ ...current, items });
  }
}
