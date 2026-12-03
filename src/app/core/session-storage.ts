import { Injectable } from '@angular/core';

import { AppUser, appUserFromJson } from '../models/app-user';

const TOKEN_KEY = 'auth.token';
const USER_KEY = 'auth.user';

/** Persistencia de sesión por pestaña (sobrevive recargas de página). */
@Injectable({ providedIn: 'root' })
export class SessionStorage {
  save(token: string, user: AppUser): void {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  clear(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  readToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  readUser(): AppUser | null {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return appUserFromJson(JSON.parse(raw) as Record<string, unknown>);
    } catch {
      return null;
    }
  }
}
