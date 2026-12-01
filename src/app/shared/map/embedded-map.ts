import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, ViewChild, effect, inject, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

import { ReportStatus, URGENCY_META, Urgency } from '../../models/report-enums';
import { MAP_PRESETS, MapPreset, createTileLayer, getMapPreset } from './map-presets';
import { MapDialog } from './map-dialog';

/** Vista previa embebida e interactiva del mapa en la pantalla de detalle. */
@Component({
  selector: 'app-embedded-map',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './embedded-map.html',
  styleUrl: './embedded-map.scss',
})
export class EmbeddedMap implements AfterViewInit, OnDestroy {
  private readonly dialog = inject(MatDialog);

  readonly reportId = input.required<string>();
  readonly latitude = input.required<number>();
  readonly longitude = input.required<number>();
  readonly urgency = input.required<Urgency>();
  readonly status = input.required<ReportStatus>();
  readonly address = input<string | null>(null);
  readonly description = input<string | null>(null);
  readonly height = input(230);
  readonly allowEdit = input(false);

  readonly editLocation = output<void>();

  @ViewChild('mapEl', { static: true }) private mapEl!: ElementRef<HTMLDivElement>;

  protected readonly preset = signal<MapPreset>(getMapPreset('googleRoadmap'));

  private map?: L.Map;
  private tileLayer?: L.TileLayer;
  private marker?: L.Marker;
  private circle?: L.Circle;

  constructor() {
    effect(() => {
      const lat = this.latitude();
      const lng = this.longitude();
      const urgency = this.urgency();
      if (this.map) {
        this.updatePoint(lat, lng, urgency);
      }
    });
  }

  ngAfterViewInit(): void {
    this.map = L.map(this.mapEl.nativeElement, {
      center: [this.latitude(), this.longitude()],
      zoom: 16,
      minZoom: 6,
      maxZoom: 19,
      zoomControl: false,
      attributionControl: true,
    });

    this.tileLayer = createTileLayer(this.preset()).addTo(this.map);
    this.updatePoint(this.latitude(), this.longitude(), this.urgency());
    this.marker?.on('click', () => this.openFullDialog());

    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  protected togglePreset(): void {
    const next = this.preset().id === 'googleHybrid' ? getMapPreset('googleRoadmap') : getMapPreset('googleHybrid');
    this.setPreset(next);
  }

  protected recenter(): void {
    this.map?.setView([this.latitude(), this.longitude()], 16);
  }

  protected isSatellite(): boolean {
    return this.preset().id === 'googleHybrid';
  }

  protected openGoogleMaps(): void {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${this.latitude()},${this.longitude()}`,
      '_blank',
      'noopener',
    );
  }

  protected openFullDialog(): void {
    this.dialog.open(MapDialog, {
      data: {
        reportId: this.reportId(),
        latitude: this.latitude(),
        longitude: this.longitude(),
        urgency: this.urgency(),
        status: this.status(),
        address: this.address(),
        description: this.description(),
        editLocation: this.allowEdit() ? () => this.editLocation.emit() : undefined,
      },
      maxWidth: '96vw',
      maxHeight: '94vh',
      panelClass: 'map-dialog-panel',
    });
  }

  private setPreset(preset: MapPreset): void {
    this.preset.set(preset);
    if (!this.map) {
      return;
    }
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }
    this.tileLayer = createTileLayer(preset).addTo(this.map);
  }

  private updatePoint(lat: number, lng: number, urgency: Urgency): void {
    const color = URGENCY_META[urgency].color;

    if (this.circle) {
      this.map?.removeLayer(this.circle);
    }
    this.circle = L.circle([lat, lng], {
      radius: 35,
      color,
      weight: 1.5,
      fillColor: color,
      fillOpacity: 0.22,
      opacity: 0.8,
    }).addTo(this.map!);

    if (this.marker) {
      this.map?.removeLayer(this.marker);
    }
    this.marker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: '',
        html: `<div class="map-pin" style="--pin-color:${color}"><span class="material-icons">location_on</span></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      }),
    }).addTo(this.map!);
  }
}
