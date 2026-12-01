import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Avisos breves (snackbars) reutilizables en toda la aplicación. */
@Injectable({ providedIn: 'root' })
export class NotifierService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.open(message, 'notifier-success');
  }

  info(message: string): void {
    this.open(message, 'notifier-info');
  }

  error(message: string): void {
    this.open(message, 'notifier-error');
  }

  private open(message: string, panelClass: string): void {
    this.snackBar.open(message, 'Cerrar', {
      duration: 3500,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: [panelClass],
    });
  }
}
