import { Injectable } from '@angular/core';

import { AppUser, appUserFromJson } from '../models/app-user';

const TOKEN_KEY = 'auth.token';
const USER_KEY = 'auth.user';

/** Sesión en memoria (sin persistencia en localStorage entre recargas). */
@Injectable({ providedIn: 'root' })
export class SessionStorage {
  private token: string | null = null;
  private user: AppUser | null = null;

  constructor() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  save(token: string, user: AppUser): void {
    this.token = token;
    this.user = user;
  }

  clear(): void {
    this.token = null;
    this.user = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  readToken(): string | null {
    return this.token;
  }

  readUser(): AppUser | null {
    return this.user;
  }
}
