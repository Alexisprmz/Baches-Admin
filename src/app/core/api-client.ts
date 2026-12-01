import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { toApiException } from './api-exception';

/**
 * Cliente HTTP delgado que centraliza la URL base de la API y el manejo
 * uniforme de errores. El token JWT lo inyecta `authInterceptor`.
 */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl.replace(/\/+$/, '');

  get<T>(path: string, query?: Record<string, string>): Observable<T> {
    return this.http
      .get<T>(this.buildUrl(path, query))
      .pipe(catchError((error) => throwError(() => toApiException(error))));
  }

  post<T>(path: string, body?: unknown): Observable<T> {
    return this.http
      .post<T>(this.buildUrl(path), body ?? null)
      .pipe(catchError((error) => throwError(() => toApiException(error))));
  }

  put<T>(path: string, body?: unknown): Observable<T> {
    return this.http
      .put<T>(this.buildUrl(path), body ?? null)
      .pipe(catchError((error) => throwError(() => toApiException(error))));
  }

  /** Convierte una ruta relativa de archivo en una URL absoluta contra la API. */
  resolveAsset(path: string | null): string | null {
    if (!path) {
      return null;
    }
    if (/^https?:\/\//i.test(path)) {
      return path;
    }
    return `${this.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  private buildUrl(path: string, query?: Record<string, string>): string {
    const url = `${this.baseUrl}${path}`;
    if (!query || Object.keys(query).length === 0) {
      return url;
    }
    const params = new URLSearchParams(query).toString();
    return `${url}?${params}`;
  }
}
