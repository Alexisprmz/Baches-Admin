import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { toApiException } from '../../core/api-exception';
import { ReportDetail, formatReportFolio } from '../../models/report';
import { ReportStatus } from '../../models/report-enums';
import { ReportsService } from '../../services/reports.service';
import { ReportsStore } from '../../services/reports-store';
import { NotifierService } from '../../services/notifier.service';
import { CuadrillasService } from '../../services/cuadrillas.service';
import { AssignCuadrillaDialog } from '../../shared/assign-cuadrilla-dialog';
import { EmbeddedMap } from '../../shared/map/embedded-map';
import { formatDateTime } from '../../shared/format';

@Component({
  selector: 'app-report-detail',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    EmbeddedMap,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './report-detail.html',
  styleUrl: './report-detail.scss',
})
export class ReportDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly reports = inject(ReportsService);
  private readonly store = inject(ReportsStore);
  private readonly dialog = inject(MatDialog);
  private readonly notifier = inject(NotifierService);
  protected readonly cuadrillasService = inject(CuadrillasService);

  protected readonly detail = signal<ReportDetail | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly selectedStatus = signal<ReportStatus>('Nuevo');
  protected readonly savingStatus = signal(false);

  protected reportId = '';

  protected readonly assignment = computed(() =>
    this.cuadrillasService.getAssignment(this.reportId),
  );

  protected readonly assignedCuadrilla = computed(() => {
    const rep = this.detail();
    return this.cuadrillasService.getCuadrillaForReport(
      this.reportId,
      rep?.jurisdiction,
    );
  });

  protected readonly isReparado = computed(() => {
    return this.detail()?.status === 'Reparado';
  });

  protected readonly isEnReparacion = computed(() => {
    if (this.isReparado()) return true;
    const st = this.detail()?.status;
    return !!this.assignedCuadrilla() || st === 'EnRevision';
  });

  protected readonly isEnRevision = computed(() => true);

  ngOnInit(): void {
    this.reportId = this.route.snapshot.paramMap.get('id') ?? '';
    void this.load();
  }

  protected async load(showSpinner = true): Promise<void> {
    if (showSpinner) {
      this.loading.set(true);
      this.error.set(null);
    }
    try {
      const data = await firstValueFrom(this.reports.fetchReport(this.reportId));
      this.detail.set(data);
      this.selectedStatus.set(data.status);
    } catch (err) {
      this.error.set(toApiException(err).message);
    } finally {
      this.loading.set(false);
    }
  }

  protected back(): void {
    void this.router.navigate(['/bandeja']);
  }

  protected openAssignDialog(): void {
    if (this.assignedCuadrilla()) {
      return;
    }
    const rep = this.detail();
    const currentCuadrilla = this.assignedCuadrilla();

    const dialogRef = this.dialog.open(AssignCuadrillaDialog, {
      data: {
        reportId: this.reportId,
        folio: formatReportFolio(this.reportId),
        address: rep?.address || rep?.description,
        urgency: rep?.urgency,
        jurisdiction: rep?.jurisdiction,
        currentCuadrillaId: currentCuadrilla?.id ?? null,
      },
      width: '560px',
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.notifier.success('Cuadrilla asignada con éxito.');
        void this.load(false);
      }
    });
  }

  protected async onStatusDropdownChange(status: ReportStatus): Promise<void> {
    this.selectedStatus.set(status);
    this.savingStatus.set(true);
    try {
      const updated = await firstValueFrom(
        this.reports.updateStatus(this.reportId, status, `Estatus actualizado a ${status}`),
      );
      this.detail.set(updated);
      this.store.patchFromDetail(updated);
      this.notifier.success(`Estatus cambiado a ${status}.`);
    } catch (err) {
      this.notifier.error(toApiException(err).message);
    } finally {
      this.savingStatus.set(false);
    }
  }

  protected async markAsReparado(): Promise<void> {
    this.savingStatus.set(true);
    try {
      const updated = await firstValueFrom(
        this.reports.updateStatus(this.reportId, 'Reparado', 'Reparación finalizada por cuadrilla vial'),
      );
      this.detail.set(updated);
      this.store.patchFromDetail(updated);
      this.cuadrillasService.onReportReparado(this.reportId);
      this.notifier.success('Estatus actualizado: El reporte ha sido marcado como Reparado.');
      void this.load(false);
    } catch (err) {
      this.notifier.error(toApiException(err).message);
    } finally {
      this.savingStatus.set(false);
    }
  }

  protected format(d: Date): string {
    return formatDateTime(d);
  }

  protected formatFolio(id: string): string {
    return formatReportFolio(id);
  }
}
