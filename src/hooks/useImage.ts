import { useQuery } from '@tanstack/react-query';
import { fetchImageById } from '@/api/images';

export function useImage(imageId: string | undefined, viewerUid?: string | null) {
  return useQuery({
    queryKey: ['image', imageId, viewerUid],
    queryFn: () => fetchImageById(imageId as string, viewerUid),
    enabled: Boolean(imageId),
  });
}
