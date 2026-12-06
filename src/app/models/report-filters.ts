import { ReportStatus, Urgency } from './report-enums';

export interface ReportFilters {
  from: Date | null;
  to: Date | null;
  status: ReportStatus | null;
  urgency: Urgency | null;
  jurisdiction?: string | null;
  page: number;
  pageSize: number;
}

export const DEFAULT_FILTERS: ReportFilters = {
  from: null,
  to: null,
  status: null,
  urgency: null,
  jurisdiction: null,
  page: 1,
  pageSize: 100,
};

export function hasActiveFilters(filters: ReportFilters): boolean {
  return (
    filters.from !== null ||
    filters.to !== null ||
    filters.status !== null ||
    filters.urgency !== null
  );
}

export function filtersToQuery(filters: ReportFilters): Record<string, string> {
  const params: Record<string, string> = {
    page: String(filters.page),
    pageSize: String(filters.pageSize),
  };
  if (filters.from) {
    params['from'] = filters.from.toISOString();
  }
  if (filters.to) {
    params['to'] = filters.to.toISOString();
  }
  if (filters.status) {
    params['status'] = filters.status;
  }
  if (filters.urgency) {
    params['urgency'] = filters.urgency;
  }
  if (filters.jurisdiction) {
    params['jurisdiction'] = filters.jurisdiction;
  }
  return params;
}
