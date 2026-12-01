import { Injectable } from '@angular/core';

import { AppUser, appUserFromJson } from '../models/app-user';

const TOKEN_KEY = 'auth.token';
const USER_KEY = 'auth.user';

/** Persistencia local de la sesión (token JWT y datos del usuario). */
@Injectable({ providedIn: 'root' })
export class SessionStorage {
  save(token: string, user: AppUser): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  readToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  readUser(): AppUser | null {
    const raw = localStorage.getItem(USER_KEY);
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
