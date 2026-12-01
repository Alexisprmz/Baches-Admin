import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ApiClient } from '../core/api-client';
import { ApiException } from '../core/api-exception';
import { HeatPoint, heatPointFromJson } from '../models/heat-point';
import { PagedResult, pagedResultFromJson } from '../models/paged-result';
import { ReportDetail, ReportListItem, reportDetailFromJson, reportListItemFromJson } from '../models/report';
import { ReportStatus } from '../models/report-enums';
import { ReportFilters, filtersToQuery } from '../models/report-filters';
import { ReportSummary, reportSummaryFromJson } from '../models/report-summary';

export interface GeocodeResult {
  address: string;
  road?: string | null;
  houseNumber?: string | null;
  neighbourhood?: string | null;
  city?: string | null;
  latitude: number;
  longitude: number;
}

export interface GeocodeSearchResult {
  displayName: string;
  latitude: number;
  longitude: number;
}

/** Servicio de consulta y gestión de reportes contra `/api/reports`. */
@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly client = inject(ApiClient);

  fetchReports(filters: ReportFilters): Observable<PagedResult<ReportListItem>> {
    return this.client
      .get<Record<string, unknown>>('/api/reports', filtersToQuery(filters))
      .pipe(map((data) => pagedResultFromJson(data, reportListItemFromJson)));
  }

  fetchReport(id: string): Observable<ReportDetail> {
    return this.client
      .get<Record<string, unknown>>(`/api/reports/${id}`)
      .pipe(map(reportDetailFromJson));
  }

  updateStatus(
    id: string,
    status: ReportStatus,
    technicalNote: string | null,
    assignedCrew?: string | null,
  ): Observable<ReportDetail> {
    return this.client
      .put<Record<string, unknown>>(`/api/reports/${id}/status`, {
        status,
        technicalNote: technicalNote && technicalNote.trim().length > 0 ? technicalNote.trim() : null,
        assignedCrew: assignedCrew && assignedCrew.trim().length > 0 ? assignedCrew.trim() : null,
      })
      .pipe(map(reportDetailFromJson));
  }

  updateLocation(
    id: string,
    latitude: number,
    longitude: number,
    address: string | null,
  ): Observable<ReportDetail> {
    const body: Record<string, unknown> = { latitude, longitude };
    if (address && address.trim().length > 0) {
      body['address'] = address.trim();
    }
    return this.client
      .put<Record<string, unknown>>(`/api/reports/${id}/location`, body)
      .pipe(map(reportDetailFromJson));
  }

  reverseGeocode(lat: number, lng: number): Observable<GeocodeResult> {
    return this.client.get<GeocodeResult>('/api/reports/geocode/reverse', {
      lat: String(lat),
      lng: String(lng),
    });
  }

  searchAddress(query: string): Observable<GeocodeSearchResult[]> {
    return this.client
      .get<GeocodeSearchResult[] | null>('/api/reports/geocode/search', { q: query })
      .pipe(
        map((data) => {
          if (!Array.isArray(data)) {
            throw new ApiException('Respuesta inválida al buscar direcciones.');
          }
          return data;
        }),
      );
  }

  fetchHeatMap(jurisdiction?: string | null): Observable<HeatPoint[]> {
    const params: Record<string, string> = {};
    if (jurisdiction) params['jurisdiction'] = jurisdiction;
    return this.client.get<Record<string, unknown>[] | null>('/api/reports/heatmap', params).pipe(
      map((data) => {
        if (!Array.isArray(data)) {
          throw new ApiException('Respuesta inválida al cargar el mapa.');
        }
        return data.map(heatPointFromJson);
      }),
    );
  }

  fetchSummary(jurisdiction?: string | null): Observable<ReportSummary> {
    const params: Record<string, string> = {};
    if (jurisdiction) params['jurisdiction'] = jurisdiction;
    return this.client
      .get<Record<string, unknown>>('/api/reports/summary', params)
      .pipe(map(reportSummaryFromJson));
  }
}
