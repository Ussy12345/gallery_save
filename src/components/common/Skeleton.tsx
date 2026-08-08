import { cn } from '@/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse bg-[var(--color-surface)]', className)}
    />
  );
}

const SKELETON_HEIGHTS = ['h-56', 'h-72', 'h-64', 'h-80', 'h-60', 'h-96', 'h-52', 'h-68'];

export function ImageCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div className="masonry-item flex flex-col gap-2">
      <Skeleton className={cn('w-full', SKELETON_HEIGHTS[index % SKELETON_HEIGHTS.length])} />
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-2.5 w-1/3" />
    </div>
  );
}

export function GallerySkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="masonry-grid">
      {Array.from({ length: count }).map((_, i) => (
        <ImageCardSkeleton key={i} index={i} />
      ))}
    </div>
  );
}