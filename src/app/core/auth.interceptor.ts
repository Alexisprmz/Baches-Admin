import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { SessionStorage } from './session-storage';

/** Agrega el token JWT como `Authorization: Bearer` a cada solicitud. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(SessionStorage).readToken();

  if (!token) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};
