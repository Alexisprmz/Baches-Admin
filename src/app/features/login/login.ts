import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../core/auth.service';
import { ZoneService } from '../../services/zone.service';
import { ErrorBanner } from '../../shared/ui';
import { environment } from '../../../environments/environment';

export type JurisdictionOption = 'Municipal' | 'Estatal' | 'Federal';

/** Pantalla de inicio de sesión institucional para administradores. */
@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    ErrorBanner,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly zoneService = inject(ZoneService);
  private readonly fb = inject(FormBuilder);

  protected readonly appName = environment.appName;
  protected readonly hidePassword = signal(true);
  protected readonly selectedJurisdiction = signal<JurisdictionOption>(this.zoneService.currentZone());

  protected emailFocused = false;
  protected passwordFocused = false;

  protected readonly form = this.fb.nonNullable.group({
    email: ['admin@sma.gob.mx', [Validators.required, Validators.email]],
    password: ['Admin123!', [Validators.required]],
    rememberMe: [true],
  });

  protected get errorMessage(): string | null {
    return this.auth.errorMessage();
  }

  protected get submitting(): boolean {
    return this.auth.isSubmitting();
  }

  protected setJurisdiction(jur: JurisdictionOption): void {
    this.selectedJurisdiction.set(jur);
    this.zoneService.setZone(jur);
    this.form.controls.email.setValue('admin@sma.gob.mx');
  }

  protected togglePassword(): void {
    this.hidePassword.update((value) => !value);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid || this.submitting) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    await this.auth.login(email, password);
  }
}
