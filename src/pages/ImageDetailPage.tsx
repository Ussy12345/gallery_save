import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { useImage } from '@/hooks/useImage';
import { useAuth } from '@/hooks/useAuth';
import { deleteImage } from '@/api/images';
import { queryClient } from '@/lib/queryClient';
import { LikeButton } from '@/components/gallery/LikeButton';
import { FavoriteButton } from '@/components/gallery/FavoriteButton';
import { CommentSection } from '@/components/gallery/CommentSection';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Button } from '@/components/ui/Button';

export default function ImageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { data: image, isLoading, isError } = useImage(id, currentUser?.uid ?? null);

  if (isLoading) return <LoadingSpinner />;

  if (isError || !image) {
    return (
      <div className="border border-dashed border-[var(--color-border)] py-24 text-center text-[var(--color-text-muted)]">
        <p>This image could not be found.</p>
      </div>
    );
  }

  const isOwner = currentUser?.uid === image.firebase_uid;
  const uploadedDate = new Date(image.created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handleDelete = async () => {
    if (!window.confirm('Delete this image permanently? This cannot be undone.')) return;
    try {
      await deleteImage(image.id);
      await queryClient.invalidateQueries({ queryKey: ['gallery-images'] });
      toast.success('Image deleted.');
      navigate('/');
    } catch {
      toast.error('Could not delete image. Please try again.');
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="border border-[var(--color-border)] bg-[var(--color-surface)]">
        <img src={image.image_url} alt={image.title} className="w-full object-contain" />
      </div>

      {/* Placard block — title, artist, and metadata like a museum object label */}
      <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-6">
        <div className="h-px w-10 bg-[var(--color-accent)]" />
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl text-[var(--color-text)]">{image.title}</h1>
            <p className="placard-label">
              {image.profile?.username ?? 'Unknown artist'} · {uploadedDate}
            </p>
          </div>
          {isOwner && (
            <Button variant="danger" onClick={handleDelete}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          )}
        </div>

        {image.description && (
          <p className="max-w-xl text-sm leading-relaxed text-[var(--color-text-muted)]">
            {image.description}
          </p>
        )}

        <div className="flex items-center gap-5 pt-2">
          <LikeButton imageId={image.id} liked={image.liked_by_me} count={image.likes_count} />
          <FavoriteButton
            imageId={image.id}
            favorited={image.favorited_by_me}
            count={image.favorites_count}
          />
        </div>
      </div>

      <CommentSection imageId={image.id} />
    </div>
  );
}