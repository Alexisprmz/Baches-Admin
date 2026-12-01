import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, Inject, OnDestroy, ViewChild, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { ReportStatus, URGENCY_META, Urgency } from '../../models/report-enums';
import { StatusChip, UrgencyChip } from '../chips';
import { MAP_PRESETS, MapPreset, createTileLayer, getMapPreset } from './map-presets';

export interface MapDialogData {
  reportId: string;
  latitude: number;
  longitude: number;
  urgency: Urgency;
  status: ReportStatus;
  address: string | null;
  description: string | null;
  editLocation?: () => void;
}

/** Modal interactivo para visualizar la ubicación exacta del reporte. */
@Component({
  selector: 'app-map-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, StatusChip, UrgencyChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './map-dialog.html',
  styleUrl: './map-dialog.scss',
})
export class MapDialog implements AfterViewInit, OnDestroy {
  @ViewChild('mapEl', { static: true }) private mapEl!: ElementRef<HTMLDivElement>;

  protected readonly presets = MAP_PRESETS.slice(0, 3);
  protected readonly preset = signal<MapPreset>(getMapPreset('googleRoadmap'));
  protected readonly shortId: string;

  private map?: L.Map;
  private tileLayer?: L.TileLayer;

  constructor(
    private readonly dialogRef: MatDialogRef<MapDialog>,
    @Inject(MAT_DIALOG_DATA) protected readonly data: MapDialogData,
  ) {
    this.shortId = data.reportId.substring(0, Math.min(8, data.reportId.length));
  }

  get urgencyColor(): string {
    return URGENCY_META[this.data.urgency].color;
  }

  get coordinates(): string {
    return `${this.data.latitude.toFixed(6)}, ${this.data.longitude.toFixed(6)}`;
  }

  ngAfterViewInit(): void {
    this.map = L.map(this.mapEl.nativeElement, {
      center: [this.data.latitude, this.data.longitude],
      zoom: 16.5,
      minZoom: 6,
      maxZoom: 19,
      zoomControl: false,
    });

    this.tileLayer = createTileLayer(this.preset()).addTo(this.map);

    L.circle([this.data.latitude, this.data.longitude], {
      radius: 40,
      color: this.urgencyColor,
      weight: 1.5,
      fillColor: this.urgencyColor,
      fillOpacity: 0.18,
      opacity: 0.75,
    }).addTo(this.map);

    L.marker([this.data.latitude, this.data.longitude], {
      icon: L.divIcon({
        className: '',
        html: `<div class="map-pulse-wrap" style="--pin-color:${this.urgencyColor}">
                 <div class="map-pulse-ring"></div>
                 <div class="map-pulse"><span class="material-icons">warning_amber</span></div>
               </div>`,
        iconSize: [70, 70],
        iconAnchor: [35, 35],
      }),
    }).addTo(this.map);

    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  protected setPreset(preset: MapPreset): void {
    this.preset.set(preset);
    if (!this.map) {
      return;
    }
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }
    this.tileLayer = createTileLayer(preset).addTo(this.map);
  }

  protected presetLabel(preset: MapPreset): string {
    if (preset.id === 'googleRoadmap') {
      return 'Calles';
    }
    if (preset.id === 'googleHybrid') {
      return 'Satélite';
    }
    return 'Terreno';
  }

  protected recenter(): void {
    this.map?.setView([this.data.latitude, this.data.longitude], 17);
  }

  protected zoom(delta: number): void {
    if (this.map) {
      this.map.setZoom(this.map.getZoom() + delta);
    }
  }

  protected async copyCoordinates(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.coordinates);
    } catch {
      // Ignorado
    }
  }

  protected openGoogleMaps(): void {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${this.data.latitude},${this.data.longitude}`,
      '_blank',
      'noopener',
    );
  }

  protected openWaze(): void {
    window.open(
      `https://waze.com/ul?ll=${this.data.latitude},${this.data.longitude}&navigate=yes`,
      '_blank',
      'noopener',
    );
  }

  protected openOsm(): void {
    window.open(
      `https://www.openstreetmap.org/?mlat=${this.data.latitude}&mlon=${this.data.longitude}#map=18/${this.data.latitude}/${this.data.longitude}`,
      '_blank',
      'noopener',
    );
  }

  protected edit(): void {
    const callback = this.data.editLocation;
    this.dialogRef.close();
    callback?.();
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
