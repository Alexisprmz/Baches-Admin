import { HttpErrorResponse } from '@angular/common/http';

export class ApiException extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'ApiException';
  }

  get isUnauthorized(): boolean {
    return this.statusCode === 401;
  }
}

function defaultMessage(status: number): string {
  switch (status) {
    case 400:
      return 'La solicitud no es válida.';
    case 401:
      return 'Tu sesión expiró o las credenciales son inválidas.';
    case 403:
      return 'No tienes permisos para realizar esta acción.';
    case 404:
      return 'El recurso solicitado no existe.';
    default:
      return `Ocurrió un error inesperado (${status}).`;
  }
}

export function toApiException(error: unknown): ApiException {
  if (error instanceof ApiException) {
    return error;
  }

  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return new ApiException('No se pudo conectar con el servidor.', 0);
    }

    const body = error.error;
    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>;
      if (typeof record['message'] === 'string') {
        return new ApiException(record['message'], error.status);
      }
      if (typeof record['title'] === 'string') {
        return new ApiException(record['title'], error.status);
      }
    }
    if (typeof body === 'string' && body.trim().length > 0) {
      return new ApiException(body, error.status);
    }
    return new ApiException(defaultMessage(error.status), error.status);
  }

  return new ApiException('Ocurrió un error inesperado.');
}
