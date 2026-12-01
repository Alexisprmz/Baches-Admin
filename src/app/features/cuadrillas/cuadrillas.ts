import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

import { CuadrillasService } from '../../services/cuadrillas.service';
import { CuadrillaStatus } from '../../models/cuadrilla';
import { ZoneService } from '../../services/zone.service';

@Component({
  selector: 'app-cuadrillas',
  imports: [FormsModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cuadrillas.html',
  styleUrl: './cuadrillas.scss',
})
export class CuadrillasPage {
  protected readonly cuadrillasService = inject(CuadrillasService);
  protected readonly zoneService = inject(ZoneService);
  private readonly router = inject(Router);

  protected readonly cuadrillas = this.cuadrillasService.cuadrillas;
  protected readonly disponiblesCount = this.cuadrillasService.disponiblesCount;
  protected readonly asignadasCount = this.cuadrillasService.asignadasCount;

  protected readonly selectedStatus = signal<CuadrillaStatus | null>(null);
  protected readonly selectedJur = signal<string>(this.zoneService.currentZone());

  constructor() {
    effect(() => {
      const activeZone = this.zoneService.currentZone();
      this.selectedJur.set(activeZone);
    });
  }

  protected readonly filteredCuadrillas = computed(() => {
    let list = this.cuadrillas();
    const st = this.selectedStatus();
    const jur = this.selectedJur();

    if (st) {
      list = list.filter((c) => c.status === st);
    }
    if (jur && jur !== 'Todos') {
      list = list.filter((c) => c.jurisdiction === jur);
    }
    return list;
  });

  protected filterStatus(st: CuadrillaStatus | null): void {
    this.selectedStatus.set(st);
  }

  protected onJurisdictionChange(jur: string): void {
    this.selectedJur.set(jur);
    if (jur === 'Municipal' || jur === 'Estatal' || jur === 'Federal') {
      this.zoneService.setZone(jur);
    }
  }

  protected statusLabel(status: CuadrillaStatus): string {
    return status === 'asignada' ? 'Asignada a Reporte' : 'Disponible';
  }

  protected formatAssignedFolio(reportId: string | null | undefined): string {
    if (!reportId) return 'activo';
    const clean = reportId.replace(/-/g, '').toUpperCase();
    return `#REP-SMA-${clean.substring(0, 4)}`;
  }

  protected goToMap(): void {
    void this.router.navigate(['/mapa']);
  }
}
