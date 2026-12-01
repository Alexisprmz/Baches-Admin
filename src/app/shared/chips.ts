import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { JURISDICTION_META, STATUS_META, URGENCY_META, Jurisdiction, ReportStatus, Urgency } from '../models/report-enums';

@Component({
  selector: 'app-info-chip',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="info-chip"
      [class.dense]="dense()"
      [style.--chip-color]="color()"
    >
      @if (icon()) {
        <mat-icon class="chip-icon">{{ icon() }}</mat-icon>
      }
      {{ label() }}
    </span>
  `,
  styles: [
    `
      .info-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 5px 10px;
        border-radius: 999px;
        font-weight: 600;
        font-size: 12px;
        line-height: 1.2;
        color: var(--chip-color);
        background: color-mix(in srgb, var(--chip-color) 12%, transparent);
        border: 1px solid color-mix(in srgb, var(--chip-color) 35%, transparent);
        white-space: nowrap;
      }

      .info-chip.dense {
        padding: 3px 8px;
        font-size: 11px;
      }

      .chip-icon {
        font-size: 14px;
        width: 14px;
        height: 14px;
        color: var(--chip-color);
      }

      .info-chip.dense .chip-icon {
        font-size: 12px;
        width: 12px;
        height: 12px;
      }
    `,
  ],
})
export class InfoChip {
  readonly label = input.required<string>();
  readonly color = input.required<string>();
  readonly icon = input<string | null>(null);
  readonly dense = input(false);
}

@Component({
  selector: 'app-status-chip',
  imports: [InfoChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-info-chip
    [label]="meta().label"
    [color]="meta().color"
    [icon]="meta().icon"
    [dense]="dense()"
  />`,
})
export class StatusChip {
  readonly status = input.required<ReportStatus>();
  readonly dense = input(false);
  readonly meta = () => STATUS_META[this.status()];
}

@Component({
  selector: 'app-urgency-chip',
  imports: [InfoChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-info-chip
    [label]="meta().label"
    [color]="meta().color"
    [icon]="meta().icon"
    [dense]="dense()"
  />`,
})
export class UrgencyChip {
  readonly urgency = input.required<Urgency>();
  readonly dense = input(false);
  readonly meta = () => URGENCY_META[this.urgency()];
}

@Component({
  selector: 'app-jurisdiction-chip',
  imports: [InfoChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-info-chip
    [label]="meta().label"
    [color]="meta().color"
    [icon]="meta().icon"
    [dense]="dense()"
  />`,
})
export class JurisdictionChip {
  readonly jurisdiction = input.required<Jurisdiction>();
  readonly dense = input(false);
  readonly meta = () => JURISDICTION_META[this.jurisdiction()];
}
