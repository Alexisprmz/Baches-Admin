import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  ViewChild,
  signal,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';

import { toApiException } from '../../core/api-exception';
import { ReportDetail } from '../../models/report';
import { GeocodeSearchResult, ReportsService } from '../../services/reports.service';
import { createTileLayer, getMapPreset } from './map-presets';

export interface EditLocationData {
  reportId: string;
  latitude: number;
  longitude: number;
  address: string | null;
}

/** Diálogo para corregir la ubicación de un reporte: clic, arrastre y geocodificación. */
@Component({
  selector: 'app-edit-location-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-location-dialog.html',
  styleUrl: './edit-location-dialog.scss',
})
export class EditLocationDialog implements AfterViewInit, OnDestroy {
  @ViewChild('mapEl', { static: true }) private mapEl!: ElementRef<HTMLDivElement>;

  protected readonly lat = signal(0);
  protected readonly lng = signal(0);
  protected readonly address = signal('');
  protected readonly searchQuery = signal('');
  protected readonly searching = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly results = signal<GeocodeSearchResult[]>([]);

  private map?: L.Map;
  private marker?: L.Marker;
  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly dialogRef: MatDialogRef<EditLocationDialog, ReportDetail | null>,
    @Inject(MAT_DIALOG_DATA) protected readonly data: EditLocationData,
    private readonly reports: ReportsService,
  ) {
    this.lat.set(data.latitude);
    this.lng.set(data.longitude);
    this.address.set(data.address ?? '');
  }

  get coordinates(): string {
    return `${this.lat().toFixed(6)}, ${this.lng().toFixed(6)}`;
  }

  ngAfterViewInit(): void {
    this.map = L.map(this.mapEl.nativeElement, {
      center: [this.lat(), this.lng()],
      zoom: 16.5,
      minZoom: 6,
      maxZoom: 19,
    });

    createTileLayer(getMapPreset('googleRoadmap')).addTo(this.map);

    this.marker = L.marker([this.lat(), this.lng()], {
      draggable: true,
      icon: L.divIcon({
        className: '',
        html: `<div class="map-pin" style="--pin-color:#1b4965"><span class="material-icons">place</span></div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      }),
    }).addTo(this.map);

    this.marker.on('dragend', () => {
      const position = this.marker!.getLatLng();
      this.placePin(position.lat, position.lng);
    });

    this.map.on('click', (event: L.LeafletMouseEvent) => {
      this.placePin(event.latlng.lat, event.latlng.lng);
    });

    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  ngOnDestroy(): void {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    this.map?.remove();
  }

  protected onAddressInput(value: string): void {
    this.address.set(value);
  }

  protected onSearchInput(value: string): void {
    this.searchQuery.set(value);
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    const query = value.trim();
    if (query.length < 3) {
      this.results.set([]);
      return;
    }
    this.searchTimer = setTimeout(() => void this.runSearch(query), 350);
  }

  protected selectResult(result: GeocodeSearchResult): void {
    this.placePin(result.latitude, result.longitude);
    this.address.set(result.displayName);
    this.searchQuery.set(result.displayName);
    this.results.set([]);
  }

  protected async reverseLookup(): Promise<void> {
    this.searching.set(true);
    this.error.set(null);
    try {
      const result = await firstValueFrom(this.reports.reverseGeocode(this.lat(), this.lng()));
      if (result.address) {
        this.address.set(result.address);
      }
    } catch (error) {
      this.error.set(toApiException(error).message);
    } finally {
      this.searching.set(false);
    }
  }

  protected async save(): Promise<void> {
    const address = this.address().trim();
    if (address.length < 5) {
      this.error.set('Escribe una dirección de al menos 5 caracteres.');
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    try {
      const updated = await firstValueFrom(
        this.reports.updateLocation(this.data.reportId, this.lat(), this.lng(), address),
      );
      this.dialogRef.close(updated);
    } catch (error) {
      this.error.set(toApiException(error).message);
    } finally {
      this.saving.set(false);
    }
  }

  protected cancel(): void {
    this.dialogRef.close(null);
  }

  private async runSearch(query: string): Promise<void> {
    this.searching.set(true);
    try {
      const results = await firstValueFrom(this.reports.searchAddress(query));
      if (this.searchQuery().trim() === query) {
        this.results.set(results.slice(0, 6));
      }
    } catch {
      // Búsqueda silenciosa; se ignora el error para no interrumpir la edición.
    } finally {
      this.searching.set(false);
    }
  }

  private placePin(lat: number, lng: number): void {
    this.lat.set(lat);
    this.lng.set(lng);
    this.marker?.setLatLng([lat, lng]);
    this.map?.panTo([lat, lng]);
  }
}
