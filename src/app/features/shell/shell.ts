import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { ReportsStore } from '../../services/reports-store';
import { CuadrillasService } from '../../services/cuadrillas.service';
import { ZoneService, AdminZone } from '../../services/zone.service';
import { NotifierService } from '../../services/notifier.service';
import { NotificationSoundService } from '../../services/notification-sound.service';
import { environment } from '../../../environments/environment';

export interface AdminNotification {
  id: string;
  reportId: string;
  folio: string;
  title: string;
  subtitle: string;
  urgency: string;
  status: string;
  timestamp: Date;
  isRead: boolean;
}

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly auth = inject(AuthService);
  protected readonly router = inject(Router);
  protected readonly reportsStore = inject(ReportsStore);
  protected readonly cuadrillasService = inject(CuadrillasService);
  protected readonly zoneService = inject(ZoneService);
  private readonly notifier = inject(NotifierService);
  private readonly sound = inject(NotificationSoundService);

  protected readonly appName = environment.appName;
  protected readonly user = this.auth.user;
  protected readonly activeZone = this.zoneService.currentZone;

  private readonly _readNotificationIds = signal<Set<string>>(new Set());
  private readonly _knownNotificationIds = new Set<string>();
  private _notificationsInitialized = false;

  constructor() {
    effect(() => {
      if (!this.reportsStore.hasLoadedOnce()) return;
      const items = this.notifications();
      if (!this._notificationsInitialized) {
        for (const item of items) {
          this._knownNotificationIds.add(item.id);
        }
        this._notificationsInitialized = true;
        return;
      }

      const fresh = items.filter((item) => !this._knownNotificationIds.has(item.id));
      if (fresh.length > 0) {
        for (const item of fresh) {
          this._knownNotificationIds.add(item.id);
        }
        const newest = fresh[0];
        this.sound.playChime();
        this.notifier.info(newest.title);
        this.sound.showDesktopNotification(newest.title, newest.subtitle);
      }
    });
  }

  protected setZone(zone: AdminZone): void {
    this.zoneService.setZone(zone);
  }

  protected readonly totalReportsCount = computed(() => {
    const summary = this.reportsStore.summary();
    return summary?.total ?? 0;
  });

  protected readonly notifications = computed<AdminNotification[]>(() => {
    const reports = this.reportsStore.reports();
    const readIds = this._readNotificationIds();

    return reports.slice(0, 12).map((r) => {
      const folio = `#REP-SMA-${r.id.replace(/-/g, '').substring(0, 4).toUpperCase()}`;
      const id = `${r.id}_${r.status}_${r.urgency}`;
      const addr = r.address ? r.address.split(',')[0] : 'Ubicación georreferenciada';

      let title = `Nuevo reporte (${folio})`;
      let subtitle = `${r.description} · ${addr}`;

      if (r.urgency === 'Alta') {
        title = `Alerta Urgente: 3+ reportes en ${addr} (${folio})`;
        subtitle = `Prioridad elevada a Urgencia Alta por recurrencia en la ubicación.`;
      } else if (r.status === 'EnRevision') {
        title = `En revisión / reparación (${folio})`;
        subtitle = `Seguimiento técnico activo en ${addr}.`;
      } else if (r.status === 'Reparado') {
        title = `Reporte concluido (${folio})`;
        subtitle = `Bache reparado en ${addr}.`;
      }

      return {
        id,
        reportId: r.id,
        folio,
        title,
        subtitle,
        urgency: r.urgency,
        status: r.status,
        timestamp: r.updatedAt,
        isRead: readIds.has(id),
      };
    });
  });

  protected readonly unreadNotificationsCount = computed(
    () => this.notifications().filter((n) => !n.isRead).length,
  );

  protected markAllNotificationsRead(event?: Event): void {
    event?.stopPropagation();
    const next = new Set(this._readNotificationIds());
    for (const item of this.notifications()) {
      next.add(item.id);
    }
    this._readNotificationIds.set(next);
  }

  protected openNotification(item: AdminNotification): void {
    const next = new Set(this._readNotificationIds());
    next.add(item.id);
    this._readNotificationIds.set(next);
    void this.router.navigate(['/reportes', item.reportId]);
  }

  protected readonly isSidebarOpen = signal(true);

  protected readonly activeCuadrillasCount = this.cuadrillasService.totalActive;

  protected toggleSidebar(): void {
    this.isSidebarOpen.update((open) => !open);
  }

  protected logout(): void {
    this.auth.logout();
  }
}
