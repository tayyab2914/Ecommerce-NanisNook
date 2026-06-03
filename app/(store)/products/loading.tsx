import { Skeleton, ProductGridSkeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Skeleton className="mb-4 h-4 w-40" />
      <Skeleton className="mb-3 h-7 w-32" />
      <Skeleton className="mb-6 h-10 w-full" />
      <ProductGridSkeleton />
    </div>
  );
}
