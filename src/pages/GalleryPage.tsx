import { useCallback, useMemo, useState } from 'react';
import { useInfiniteImages } from '@/hooks/useInfiniteImages';
import { useAuth } from '@/hooks/useAuth';
import { SearchBar } from '@/components/gallery/SearchBar';
import { ImageGrid } from '@/components/gallery/ImageGrid';

export default function GalleryPage() {
  const { currentUser } = useAuth();
  const [search, setSearch] = useState('');

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteImages({
    search: search || undefined,
    viewerUid: currentUser?.uid ?? null,
  });

  const images = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);
  const handleSearch = useCallback((value: string) => setSearch(value), []);

  return (
    <div className="flex flex-col gap-10">
      {/* Hero */}
      <div className="flex flex-col gap-6 border-b border-[var(--color-border)] pb-8 pt-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3">
          <span className="placard-label">Volume I — Open collection</span>
          <h1
            className="max-w-lg text-4xl leading-[1.05] text-[var(--color-text)] sm:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            A shared wall for images worth a second look.
          </h1>
        </div>
        <SearchBar onSearch={handleSearch} />
      </div>

      <ImageGrid
        images={images}
        isLoading={isLoading}
        isFetchingNextPage={isFetchingNextPage}
        hasNextPage={hasNextPage}
        fetchNextPage={() => void fetchNextPage()}
      />
    </div>
  );
}