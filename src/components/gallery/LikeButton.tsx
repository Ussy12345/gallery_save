import toast from 'react-hot-toast';
import { Heart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLikeToggle } from '@/hooks/useLikeToggle';
import { cn } from '@/utils/cn';

interface LikeButtonProps {
  imageId: string;
  liked: boolean;
  count: number;
}

export function LikeButton({ imageId, liked, count }: LikeButtonProps) {
  const { currentUser } = useAuth();
  const { mutate, isPending } = useLikeToggle(imageId, currentUser?.uid);

  const handleClick = () => {
    if (!currentUser) {
      toast.error('Please log in to like images.');
      return;
    }
    mutate(liked, {
      onError: () => toast.error('Could not update like. Please try again.'),
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        'flex items-center gap-1.5 font-mono text-xs transition-colors',
        liked ? 'text-[var(--color-like)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-like)]',
      )}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike image' : 'Like image'}
    >
      <Heart className="h-3.5 w-3.5" fill={liked ? 'currentColor' : 'none'} strokeWidth={1.75} />
      <span>{count}</span>
    </button>
  );
}