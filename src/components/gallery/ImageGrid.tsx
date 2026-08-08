import { useEffect, useRef } from 'react';
import type { GalleryImage } from '@/types';
import { ImageCard } from './ImageCard';
import { GallerySkeleton } from '@/components/common/Skeleton';

interface ImageGridProps {
  images: GalleryImage[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean | undefined;
  fetchNextPage: () => void;
}

export function ImageGrid({
  images,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  fetchNextPage,
}: ImageGridProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '400px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return <GallerySkeleton />;
  }

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 border border-dashed border-[var(--color-border)] py-24 text-center">
        <p className="text-lg" style={{ fontFamily: 'var(--font-display)' }}>
          Nothing on display yet
        </p>
        <p className="placard-label">Try a different search, or upload the first piece</p>
      </div>
    );
  }

  return (
    <>
      <div className="masonry-grid">
        {images.map((image) => (
          <ImageCard key={image.id} image={image} />
        ))}
      </div>
      <div ref={sentinelRef} className="h-px w-full" />
      {isFetchingNextPage && <GallerySkeleton count={4} />}
    </>
  );
}