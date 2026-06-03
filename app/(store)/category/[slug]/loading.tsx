import { Skeleton, ProductGridSkeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Skeleton className="mb-4 h-4 w-56" />
      <Skeleton className="mb-6 h-40 w-full sm:h-56" />
      <Skeleton className="mb-6 h-10 w-full" />
      <ProductGridSkeleton />
    </div>
  );
}
