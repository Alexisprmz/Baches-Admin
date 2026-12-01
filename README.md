# Panel de Administración de Baches (admin_web)

Panel web de administración para el Sistema de Reporte de Baches, construido con
**Angular 20** (standalone components) y **Angular Material**. Consume la API REST
de .NET 8 (`backend/src/Baches.Api`) y usa **Leaflet** + **leaflet.heat** para la
visualización geográfica y el mapa de calor.

## Requisitos

- Node.js `^20.19 || ^22.12 || >=24` (probado con v22.22)
- Angular CLI 20 (`npm install -g @angular/cli@20` o usar `npx ng`)

## Instalación

```bash
npm install
```

## Servidor de desarrollo

```bash
npm start
```

Abre `http://localhost:4200/`. El dev-server usa `proxy.conf.json` para redirigir
`/api` al backend (`http://localhost:5109`). Asegúrate de tener la API en ejecución.

## Compilación

```bash
npm run build
```

Los artefactos se generan en `dist/admin_web`. La configuración de producción
reemplaza `src/environments/environment.ts` por `environment.production.ts`
(usa el mismo origen para la API).

## Estructura

- `src/app/core/` — cliente HTTP, sesión/JWT, guards e interceptor de autenticación.
- `src/app/models/` — modelos y mapeo de DTOs de la API.
- `src/app/services/` — servicios de datos y stores con señales.
- `src/app/shared/` — componentes reutilizables (chips, tabla, filtros, mapas).
- `src/app/features/` — páginas: `login`, `shell`, `dashboard`, `heatmap`, `report-detail`.
