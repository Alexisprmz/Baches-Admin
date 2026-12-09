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
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { URGENCY_META, Urgency } from '../../models/report-enums';
import { ReportListItem } from '../../models/report';
import { HeatMapStore } from '../../services/heat-map-store';
import { ReportsStore } from '../../services/reports-store';
import { CuadrillasService } from '../../services/cuadrillas.service';
import { AssignCuadrillaDialog } from '../../shared/assign-cuadrilla-dialog';
import { MAP_PRESETS, MapPreset, createTileLayer, getMapPreset } from '../../shared/map/map-presets';

const HEAT_WEIGHT: Record<Urgency, number> = { Baja: 0.3, Media: 0.6, Alta: 1 };

@Component({
  selector: 'app-heatmap',
  imports: [
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './heatmap.html',
  styleUrl: './heatmap.scss',
})
export class HeatMapPage implements AfterViewInit, OnDestroy {
  protected readonly store = inject(HeatMapStore);
  protected readonly reportsStore = inject(ReportsStore);
  protected readonly cuadrillasService = inject(CuadrillasService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  @ViewChild('mapEl', { static: true }) private mapEl!: ElementRef<HTMLDivElement>;

  protected readonly presets = MAP_PRESETS;
  protected readonly preset = signal<MapPreset>(getMapPreset('googleRoadmap'));
  protected readonly isSatellite = signal(false);

  protected readonly cuadrillas = this.cuadrillasService.cuadrillas;
  protected readonly countDisponibles = this.cuadrillasService.disponiblesCount;
  protected readonly countAsignadas = this.cuadrillasService.asignadasCount;
  protected readonly countNoDisponibles = this.cuadrillasService.noDisponiblesCount;

  protected readonly selectedCritical = signal<ReportListItem | null>(null);

  protected readonly pendingCriticalReports = computed(() => {
    const list = this.reportsStore.reports();
    const critical = list.filter((r) => r.urgency === 'Alta');
    return (critical.length > 0 ? critical : list).slice(0, 3);
  });

  private map?: L.Map;
  private tileLayer?: L.TileLayer;
  private heatLayer?: any;
  private cuadrillaMarkers: L.Marker[] = [];
  private criticalMarkers: L.Marker[] = [];

  constructor() {
    if (!this.reportsStore.hasLoadedOnce()) {
      void this.reportsStore.load();
    }

    effect(() => {
      const points = this.store.points();
      if (this.map && points.length > 0) {
        this.renderHeatmap();
      }
    });

    effect(() => {
      const reports = this.pendingCriticalReports();
      if (reports.length > 0) {
        if (!this.selectedCritical()) {
          this.selectedCritical.set(reports[0]);
        }
        if (this.map) {
          this.renderCriticalMarkers();
        }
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
    this.map = L.map(this.mapEl.nativeElement, {
      center: [20.9142, -100.7436],
      zoom: 14,
      zoomControl: true,
      attributionControl: false,
    });

    this.tileLayer = createTileLayer(this.preset()).addTo(this.map);
    this.renderHeatmap();
    this.renderCriticalMarkers();

    void this.store.load();
  }

  protected toggleLayer(sat: boolean): void {
    this.isSatellite.set(sat);
    const presetId = sat ? 'googleHybrid' : 'googleRoadmap';
    this.preset.set(getMapPreset(presetId));

    if (this.map && this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
      this.tileLayer = createTileLayer(this.preset()).addTo(this.map);
    }
  }

  private renderHeatmap(): void {
    if (!this.map) return;

    if (this.heatLayer) {
      this.map.removeLayer(this.heatLayer);
      this.heatLayer = undefined;
    }

    const points = this.store.points();
    if (points.length === 0) return;

    if (typeof (L as any).heatLayer === 'function') {
      const heatData = points.map((p) => [p.latitude, p.longitude, HEAT_WEIGHT[p.urgency] ?? 0.5]);
      this.heatLayer = (L as any).heatLayer(heatData, {
        radius: 28,
        blur: 20,
        maxZoom: 17,
        gradient: {
          0.2: '#3b82f6',
          0.4: '#10b981',
          0.6: '#f59e0b',
          0.8: '#ef4444',
          1.0: '#991b1b',
        },
      }).addTo(this.map);
    }
  }

  private renderCuadrillasMarkers(): void {
    if (!this.map) return;

    const crewLocs = [
      { name: 'Alfa-3', status: 'disponible', lat: 20.928, lng: -100.738 },
      { name: 'Beta-1', status: 'asignada', lat: 20.911, lng: -100.725 },
      { name: 'Gama-5', status: 'no_disponible', lat: 20.898, lng: -100.755 },
    ];

    crewLocs.forEach((c) => {
      const color = c.status === 'disponible' ? '#16a34a' : c.status === 'asignada' ? '#2563eb' : '#dc2626';
      const marker = L.circleMarker([c.lat, c.lng], {
        radius: 10,
        fillColor: color,
        color: '#ffffff',
        weight: 3,
        opacity: 1,
        fillOpacity: 0.9,
      }).bindPopup(`<strong>Cuadrilla ${c.name}</strong><br>Estado: ${c.status}`);

      marker.addTo(this.map!);
      this.cuadrillaMarkers.push(marker as any);
    });
  }

  protected selectCriticalReport(report: ReportListItem): void {
    this.selectedCritical.set(report);
    if (this.map) {
      this.map.flyTo([report.latitude, report.longitude], 16, { animate: true, duration: 1 });
    }
  }

  protected goToDetail(id: string): void {
    void this.router.navigate(['/reportes', id]);
  }

  private renderCriticalMarkers(): void {
    if (!this.map) return;
    this.criticalMarkers.forEach((m) => this.map?.removeLayer(m));
    this.criticalMarkers = [];

    const reports = this.reportsStore.reports();
    reports.forEach((rep) => {
      const color = rep.status === 'Reparado'
        ? '#16a34a'
        : rep.urgency === 'Alta'
          ? '#dc2626'
          : rep.status === 'EnRevision'
            ? '#ea580c'
            : '#2563eb';

      const marker = L.circleMarker([rep.latitude, rep.longitude], {
        radius: rep.urgency === 'Alta' ? 9 : 7,
        fillColor: color,
        color: '#ffffff',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.92,
      })
        .addTo(this.map!)
        .on('click', () => {
          this.selectCriticalReport(rep);
        });

      this.criticalMarkers.push(marker as any);
    });
  }

  protected assignNow(report: any): void {
    const cleanId = String(report.id ?? '').replace(/-/g, '').toUpperCase();
    const dialogRef = this.dialog.open(AssignCuadrillaDialog, {
      data: {
        reportId: report.id,
        folio: `#REP-SMA-${cleanId.substring(0, 4)}`,
        address: report.address || report.description,
        urgency: report.urgency,
        jurisdiction: report.jurisdiction,
      },
      width: '560px',
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        void this.reportsStore.refresh();
      }
    });
  }

  protected focusCuadrilla(c: any): void {
    if (this.map) {
      this.map.flyTo([20.9142, -100.7436], 15);
    }
  }
}
