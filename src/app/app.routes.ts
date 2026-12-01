import { Routes } from '@angular/router';

import { authGuard, loginGuard } from './core/auth.guard';
import { Shell } from './features/shell/shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [loginGuard],
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
    title: 'Iniciar sesión · Panel de Baches',
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard-overview/dashboard-overview').then(
            (m) => m.DashboardOverview,
          ),
        title: 'Dashboard Ejecutivo · InfraVial Portal',
      },
      {
        path: 'bandeja',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
        title: 'Bandeja de reportes · InfraVial Portal',
      },
      {
        path: 'mapa',
        loadComponent: () => import('./features/heatmap/heatmap').then((m) => m.HeatMapPage),
        title: 'Mapa de calor vial · InfraVial Portal',
      },
      {
        path: 'cuadrillas',
        loadComponent: () =>
          import('./features/cuadrillas/cuadrillas').then((m) => m.CuadrillasPage),
        title: 'Cuadrillas de mantenimiento · InfraVial Portal',
      },
      {
        path: 'reportes/:id',
        loadComponent: () =>
          import('./features/report-detail/report-detail').then((m) => m.ReportDetailPage),
        title: 'Detalle del reporte · InfraVial Portal',
      },
      {
        path: 'estadisticas',
        redirectTo: 'dashboard',
      },
      {
        path: 'configuracion',
        redirectTo: 'dashboard',
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '' },
];
