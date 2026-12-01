import { Injectable, signal } from '@angular/core';

export type AdminZone = 'Municipal' | 'Estatal' | 'Federal';

const STORAGE_KEY_ZONE = 'baches_admin_active_zone_v1';

@Injectable({ providedIn: 'root' })
export class ZoneService {
  private readonly _zone = signal<AdminZone>(this.loadZone());
  readonly currentZone = this._zone.asReadonly();

  private loadZone(): AdminZone {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ZONE);
      if (saved === 'Municipal' || saved === 'Estatal' || saved === 'Federal') {
        return saved;
      }
    } catch {
      // Ignorado
    }
    return 'Municipal';
  }

  setZone(zone: AdminZone): void {
    if (this._zone() !== zone) {
      this._zone.set(zone);
      try {
        localStorage.setItem(STORAGE_KEY_ZONE, zone);
      } catch {
        // Ignorado
      }
    }
  }
}
