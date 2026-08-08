import toast from 'react-hot-toast';
import { Bookmark } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useFavoriteToggle } from '@/hooks/useFavoriteToggle';
import { cn } from '@/utils/cn';

interface FavoriteButtonProps {
  imageId: string;
  favorited: boolean;
  count: number;
}

export function FavoriteButton({ imageId, favorited, count }: FavoriteButtonProps) {
  const { currentUser } = useAuth();
  const { mutate, isPending } = useFavoriteToggle(imageId, currentUser?.uid);

  const handleClick = () => {
    if (!currentUser) {
      toast.error('Please log in to save favorites.');
      return;
    }
    mutate(favorited, {
      onError: () => toast.error('Could not update favorite. Please try again.'),
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        'flex items-center gap-1.5 font-mono text-xs transition-colors',
        favorited ? 'text-[var(--color-amber)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-amber)]',
      )}
      aria-pressed={favorited}
      aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Bookmark className="h-3.5 w-3.5" fill={favorited ? 'currentColor' : 'none'} strokeWidth={1.75} />
      <span>{count}</span>
    </button>
  );
}