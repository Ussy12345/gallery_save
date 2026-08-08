import { useMutation, useQueryClient } from '@tanstack/react-query';
import { likeImage, unlikeImage } from '@/api/likes';

export function useLikeToggle(imageId: string, firebaseUid: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (currentlyLiked: boolean) => {
      if (!firebaseUid) throw new Error('You must be logged in to like an image.');
      if (currentlyLiked) {
        await unlikeImage(imageId, firebaseUid);
      } else {
        await likeImage(imageId, firebaseUid);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['gallery-images'] });
      void queryClient.invalidateQueries({ queryKey: ['image', imageId] });
    },
  });
}
