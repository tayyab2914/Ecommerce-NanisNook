export const DEFAULT_PAGE_SIZE = 20;

export interface PageParams {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
}

/** Normalize a raw `?page=` value into safe pagination params. */
export function getPageParams(
  rawPage: string | string[] | undefined,
  pageSize = DEFAULT_PAGE_SIZE,
): PageParams {
  const parsed = Number(Array.isArray(rawPage) ? rawPage[0] : rawPage);
  const page = Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1;
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
}

export function getPageMeta(total: number, params: PageParams): PageMeta {
  const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
  return {
    page: params.page,
    pageSize: params.pageSize,
    total,
    totalPages,
    hasPrev: params.page > 1,
    hasNext: params.page < totalPages,
  };
}
