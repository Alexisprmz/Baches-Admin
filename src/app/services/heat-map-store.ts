import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { toApiException } from '../core/api-exception';
import { HeatPoint } from '../models/heat-point';
import { ReportsService } from './reports.service';
import { ZoneService } from './zone.service';

/** Estado del mapa de calor (puntos filtrados por la jurisdicción activa). */
@Injectable({ providedIn: 'root' })
export class HeatMapStore {
  private readonly service = inject(ReportsService);
  private readonly zoneService = inject(ZoneService);

  private readonly _points = signal<HeatPoint[]>([]);
  private readonly _loading = signal(false);
  private readonly _hasLoaded = signal(false);
  private readonly _error = signal<string | null>(null);

  constructor() {
    effect(() => {
      const zone = this.zoneService.currentZone();
      if (this._hasLoaded()) {
        void this.load(true);
      }
    });
  }

  readonly points = this._points.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly hasLoaded = this._hasLoaded.asReadonly();
  readonly error = this._error.asReadonly();

  readonly countByUrgency = computed(() => {
    const counts: Record<string, number> = {};
    for (const point of this._points()) {
      counts[point.urgency] = (counts[point.urgency] ?? 0) + 1;
    }
    return counts;
  });

  async load(force = false): Promise<void> {
    if (this._loading() || (this._hasLoaded() && !force)) {
      return;
    }

    this._loading.set(true);
    this._error.set(null);

    try {
      const zone = this.zoneService.currentZone();
      this._points.set(await firstValueFrom(this.service.fetchHeatMap(zone)));
      this._hasLoaded.set(true);
    } catch (error) {
      this._error.set(toApiException(error).message);
    } finally {
      this._loading.set(false);
    }
  }
}
