export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export function totalPages(result: PagedResult<unknown>): number {
  if (result.pageSize <= 0) {
    return 1;
  }
  return Math.max(1, Math.ceil(result.total / result.pageSize));
}

export function pagedResultFromJson<T>(
  json: Record<string, unknown>,
  itemBuilder: (item: Record<string, unknown>) => T,
): PagedResult<T> {
  const rawItems = (json['items'] as Record<string, unknown>[] | undefined) ?? [];
  return {
    items: rawItems.map(itemBuilder),
    total: Number(json['total'] ?? 0),
    page: Number(json['page'] ?? 1),
    pageSize: Number(json['pageSize'] ?? 20),
  };
}
