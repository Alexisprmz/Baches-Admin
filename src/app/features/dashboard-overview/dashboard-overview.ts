import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ReportsStore } from '../../services/reports-store';
import { CuadrillasService } from '../../services/cuadrillas.service';
import { ZoneService } from '../../services/zone.service';
import { ReportListItem, formatReportFolio } from '../../models/report';
import { AssignCuadrillaDialog } from '../../shared/assign-cuadrilla-dialog';
import { formatDateTime } from '../../shared/format';
import { createTileLayer, getMapPreset } from '../../shared/map/map-presets';

@Component({
  selector: 'app-dashboard-overview',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-overview.html',
  styleUrl: './dashboard-overview.scss',
})
export class DashboardOverview implements AfterViewInit, OnDestroy {
  protected readonly auth = inject(AuthService);
  protected readonly reportsStore = inject(ReportsStore);
  protected readonly cuadrillasService = inject(CuadrillasService);
  protected readonly zoneService = inject(ZoneService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  @ViewChild('mapEl', { static: false }) private mapEl?: ElementRef<HTMLDivElement>;

  protected readonly user = this.auth.user;
  protected readonly jurisdiction = this.zoneService.currentZone;

  protected readonly totalReports = computed(() => this.reportsStore.summary()?.total ?? 1248);
  protected readonly criticalCount = computed(() => this.reportsStore.summary()?.urgenciaAlta ?? 86);
  protected readonly inRevisionCount = computed(() => this.reportsStore.summary()?.enRevision ?? 142);
  protected readonly reparadosCount = computed(() => this.reportsStore.summary()?.reparados ?? 684);

  protected readonly activeBrigadasCount = this.cuadrillasService.totalActive;
  protected readonly activeCuadrillas = computed(() => {
    const zone = this.zoneService.currentZone();
    return this.cuadrillasService.cuadrillas().filter((c) => c.jurisdiction === zone);
  });

  protected readonly criticalReports = computed(() => {
    const list = this.reportsStore.reports();
    return list.slice(0, 5);
  });

  private map?: L.Map;
  private tileLayer?: L.TileLayer;
  private markers: L.CircleMarker[] = [];

  constructor() {
    if (!this.reportsStore.hasLoadedOnce()) {
      void this.reportsStore.load();
    }
    effect(() => {
      const list = this.reportsStore.reports();
      if (this.map && list.length >= 0) {
        this.renderMapMarkers(list);
      }
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }

  private initMap(): void {
    const el = document.querySelector('.embedded-leaflet-container') as HTMLElement;
    if (!el || typeof L === 'undefined') return;

    this.map = L.map(el, {
      center: [20.9142, -100.7436],
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
    });

    const preset = getMapPreset('googleRoadmap');
    this.tileLayer = createTileLayer(preset).addTo(this.map);
    this.renderMapMarkers(this.reportsStore.reports());
  }

  private renderMapMarkers(reports: ReportListItem[]): void {
    if (!this.map || typeof L === 'undefined') return;
    this.markers.forEach((m) => this.map?.removeLayer(m));
    this.markers = [];

    reports.slice(0, 15).forEach((r) => {
      const color =
        r.status === 'Reparado'
          ? '#16a34a'
          : r.urgency === 'Alta'
            ? '#dc2626'
            : r.status === 'EnRevision'
              ? '#2563eb'
              : '#ea580c';
      const marker = L.circleMarker([r.latitude, r.longitude], {
        radius: 8,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.88,
      })
        .bindPopup(
          `<strong>${this.formatFolio(r)}</strong><br>${r.description}<br><small>${r.address || 'San Miguel de Allende'}</small>`,
        )
        .addTo(this.map!);
      this.markers.push(marker);
    });
  }

  protected formatFolio(report: ReportListItem): string {
    return formatReportFolio(report.id);
  }

  protected formatDate(d: Date): string {
    return formatDateTime(d);
  }

  protected refresh(): void {
    void this.reportsStore.refresh();
  }

  protected openReport(report: ReportListItem): void {
    void this.router.navigate(['/reportes', report.id]);
  }

  protected openAssignDialog(report: ReportListItem, currentCuadrillaId: string | null): void {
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
        void this.reportsStore.refresh();
      }
    });
  }
}
