import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ApiClient } from '../core/api-client';
import { ApiException, toApiException } from '../core/api-exception';
import { SessionStorage } from '../core/session-storage';
import { AppUser, appUserFromJson } from '../models/app-user';

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated';

interface LoginResponse {
  token: string;
  expiresAt: string;
  user: Record<string, unknown>;
}

/** Estado global de la sesión del administrador. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly client = inject(ApiClient);
  private readonly storage = inject(SessionStorage);
  private readonly router = inject(Router);

  private readonly _status = signal<AuthStatus>('unknown');
  private readonly _user = signal<AppUser | null>(null);
  private readonly _submitting = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly status = this._status.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isSubmitting = this._submitting.asReadonly();
  readonly errorMessage = this._error.asReadonly();
  readonly isAuthenticated = computed(() => this._status() === 'authenticated');

  constructor() {
    this.restoreSession();
  }

  /** Restaura la sesión persistida (si existe). */
  private restoreSession(): void {
    const token = this.storage.readToken();
    const user = this.storage.readUser();

    if (!token || !user) {
      this._status.set('unauthenticated');
      return;
    }

    this._user.set(user);
    this._status.set('authenticated');
  }

  async login(email: string, password: string): Promise<boolean> {
    this._submitting.set(true);
    this._error.set(null);

    try {
      const response = await firstValueFrom(
        this.client.post<LoginResponse>('/api/auth/login', {
          email: email.trim(),
          password,
        }),
      );

      if (!response?.token || !response.user) {
        throw new ApiException('Respuesta de autenticación inválida.');
      }

      const user = appUserFromJson(response.user);
      this.storage.save(response.token, user);
      this._user.set(user);
      this._status.set('authenticated');
      await this.router.navigate(['/dashboard']);
      return true;
    } catch (error) {
      this._error.set(toApiException(error).message);
      return false;
    } finally {
      this._submitting.set(false);
    }
  }

  logout(): void {
    this.storage.clear();
    this._user.set(null);
    this._error.set(null);
    this._status.set('unauthenticated');
    void this.router.navigate(['/login']);
  }

  clearError(): void {
    if (this._error() !== null) {
      this._error.set(null);
    }
  }
}
