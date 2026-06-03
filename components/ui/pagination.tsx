import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import type { PageMeta } from '@/lib/utils/pagination';

interface PaginationProps {
  meta: PageMeta;
  /** Builds the href for a given page number, preserving existing filters. */
  buildHref: (page: number) => string;
}

export function Pagination({ meta, buildHref }: PaginationProps) {
  if (meta.total === 0) return null;

  const from = (meta.page - 1) * meta.pageSize + 1;
  const to = Math.min(meta.page * meta.pageSize, meta.total);

  const linkClass =
    'inline-flex h-9 items-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-foreground hover:bg-surface-muted';
  const disabledClass = 'pointer-events-none opacity-50';

  return (
    <div className="flex items-center justify-between gap-4 text-sm text-muted">
      <span>
        Showing <span className="font-medium text-foreground">{from}</span>–
        <span className="font-medium text-foreground">{to}</span> of{' '}
        <span className="font-medium text-foreground">{meta.total}</span>
      </span>
      <div className="flex items-center gap-2">
        <Link
          href={buildHref(meta.page - 1)}
          className={cn(linkClass, !meta.hasPrev && disabledClass)}
          aria-disabled={!meta.hasPrev}
        >
          Previous
        </Link>
        <span className="px-1">
          Page {meta.page} of {meta.totalPages}
        </span>
        <Link
          href={buildHref(meta.page + 1)}
          className={cn(linkClass, !meta.hasNext && disabledClass)}
          aria-disabled={!meta.hasNext}
        >
          Next
        </Link>
      </div>
    </div>
  );
}
