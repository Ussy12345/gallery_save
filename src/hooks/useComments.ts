import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchComments, addComment, deleteComment } from '@/api/comments';

export function useComments(imageId: string) {
  return useQuery({
    queryKey: ['comments', imageId],
    queryFn: () => fetchComments(imageId),
  });
}

export function useAddComment(imageId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { firebase_uid: string; comment: string }) =>
      addComment({ image_id: imageId, ...input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['comments', imageId] });
      void queryClient.invalidateQueries({ queryKey: ['image', imageId] });
    },
  });
}

export function useDeleteComment(imageId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['comments', imageId] });
      void queryClient.invalidateQueries({ queryKey: ['image', imageId] });
    },
  });
}
