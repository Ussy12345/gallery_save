import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchGalleryPage } from '@/api/images';

interface UseInfiniteImagesOptions {
  search?: string;
  viewerUid?: string | null;
  ownerUid?: string | null;
}

export function useInfiniteImages({ search, viewerUid, ownerUid }: UseInfiniteImagesOptions) {
  return useInfiniteQuery({
    queryKey: ['gallery-images', { search, viewerUid, ownerUid }],
    queryFn: ({ pageParam }) =>
      fetchGalleryPage({ pageParam, search, viewerUid, ownerUid }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
