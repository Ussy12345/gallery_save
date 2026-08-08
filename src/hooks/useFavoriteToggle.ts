import { useMutation, useQueryClient } from '@tanstack/react-query';
import { favoriteImage, unfavoriteImage } from '@/api/favorites';

export function useFavoriteToggle(imageId: string, firebaseUid: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (currentlyFavorited: boolean) => {
      if (!firebaseUid) throw new Error('You must be logged in to favorite an image.');
      if (currentlyFavorited) {
        await unfavoriteImage(imageId, firebaseUid);
      } else {
        await favoriteImage(imageId, firebaseUid);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['gallery-images'] });
      void queryClient.invalidateQueries({ queryKey: ['image', imageId] });
      void queryClient.invalidateQueries({ queryKey: ['my-favorites'] });
    },
  });
}
