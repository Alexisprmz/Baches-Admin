import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-summary-card',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-card summary-card">
      <div class="summary-icon" [style.--icon-color]="color()">
        <mat-icon>{{ icon() }}</mat-icon>
      </div>
      <div class="summary-body">
        <div class="summary-value">{{ value() }}</div>
        <div class="summary-label">{{ label() }}</div>
      </div>
    </div>
  `,
  styles: [
    `
      .summary-card {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 16px;
        height: 100%;
      }

      .summary-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--icon-color) 12%, transparent);
        color: var(--icon-color);
        flex: none;
      }

      .summary-value {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.1;
      }

      .summary-label {
        font-size: 12px;
        color: var(--app-text-muted);
      }
    `,
  ],
})
export class SummaryCard {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly icon = input.required<string>();
  readonly color = input.required<string>();
}

@Component({
  selector: 'app-error-banner',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="error-banner">
      <mat-icon>error_outline</mat-icon>
      <span class="error-message">{{ message() }}</span>
      @if (retryable()) {
        <button mat-button class="retry-button" (click)="retry.emit()">Reintentar</button>
      }
    </div>
  `,
  styles: [
    `
      .error-banner {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 12px 16px;
        border-radius: 12px;
        background: #fdecea;
        color: #611a15;
      }

      .error-message {
        flex: 1;
      }

      .retry-button {
        color: #611a15;
      }
    `,
  ],
})
export class ErrorBanner {
  readonly message = input.required<string>();
  readonly retryable = input(false);
  readonly retry = output<void>();
}

@Component({
  selector: 'app-empty-state',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state">
      <mat-icon class="empty-icon">{{ icon() }}</mat-icon>
      <div class="empty-title">{{ title() }}</div>
      @if (message()) {
        <div class="empty-message">{{ message() }}</div>
      }
      <div class="empty-action"><ng-content /></div>
    </div>
  `,
  styles: [
    `
      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 32px;
      }

      .empty-icon {
        font-size: 56px;
        width: 56px;
        height: 56px;
        color: #9aa7b2;
      }

      .empty-title {
        margin-top: 16px;
        font-size: 16px;
        font-weight: 600;
      }

      .empty-message {
        margin-top: 8px;
        color: var(--app-text-muted);
        font-size: 14px;
      }

      .empty-action:not(:empty) {
        margin-top: 20px;
      }
    `,
  ],
})
export class EmptyState {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly message = input<string | null>(null);
}
