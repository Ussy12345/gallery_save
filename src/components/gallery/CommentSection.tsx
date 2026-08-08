import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { commentSchema, type CommentFormValues } from '@/utils/validators';
import { useAddComment, useComments, useDeleteComment } from '@/hooks/useComments';
import { useAuth } from '@/hooks/useAuth';
import { TextArea } from '@/components/ui/TextArea';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/common/Skeleton';

export function CommentSection({ imageId }: { imageId: string }) {
  const { currentUser } = useAuth();
  const { data: comments, isLoading } = useComments(imageId);
  const { mutate: addComment, isPending } = useAddComment(imageId);
  const { mutate: removeComment } = useDeleteComment(imageId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({ resolver: zodResolver(commentSchema) });

  const onSubmit = (values: CommentFormValues) => {
    if (!currentUser) {
      toast.error('Please log in to comment.');
      return;
    }
    addComment(
      { firebase_uid: currentUser.uid, comment: values.comment },
      {
        onSuccess: () => reset(),
        onError: () => toast.error('Could not post comment. Please try again.'),
      },
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-lg text-[var(--color-text)]">Comments</h2>

      {currentUser && (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2">
          <TextArea
            placeholder="Add a comment…"
            rows={2}
            {...register('comment')}
            error={errors.comment?.message}
          />
          <Button type="submit" isLoading={isPending} className="self-end">
            Post
          </Button>
        </form>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : comments && comments.length > 0 ? (
        <ul className="flex flex-col gap-px bg-[var(--color-border)]">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="flex items-start justify-between gap-3 bg-[var(--color-bg-elevated)] p-4"
            >
              <div className="flex flex-col gap-1">
                <p className="placard-label">{comment.profile?.username ?? 'Unknown'}</p>
                <p className="text-sm text-[var(--color-text)]">{comment.comment}</p>
              </div>
              {currentUser?.uid === comment.firebase_uid && (
                <button
                  onClick={() => removeComment(comment.id)}
                  aria-label="Delete comment"
                  className="shrink-0 text-[var(--color-text-faint)] hover:text-[var(--color-danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[var(--color-text-muted)]">
          No comments yet. Be the first to say something.
        </p>
      )}
    </div>
  );
}