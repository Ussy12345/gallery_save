import { Link } from 'react-router-dom';
import type { GalleryImage } from '@/types';
import { LikeButton } from './LikeButton';
import { FavoriteButton } from './FavoriteButton';

export function ImageCard({ image }: { image: GalleryImage }) {
  return (
    <div className="masonry-item group border border-[var(--color-border)] bg-[var(--color-bg-elevated)] transition-colors hover:border-[var(--color-border-strong)]">
      <Link to={`/images/${image.id}`} className="block overflow-hidden bg-[var(--color-surface)]">
        <img
          src={image.image_url}
          alt={image.title}
          loading="lazy"
          decoding="async"
          className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      {/* Placard caption — the signature museum-label motif */}
      <div className="flex flex-col gap-2 p-3.5">
        <div className="h-px w-6 bg-[var(--color-accent)]" />
        <Link to={`/images/${image.id}`}>
          <h3
            className="line-clamp-2 text-[0.95rem] leading-snug text-[var(--color-text)] hover:text-[var(--color-accent-strong)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {image.title}
          </h3>
        </Link>
        {image.profile?.username && (
          <p className="placard-label">{image.profile.username}</p>
        )}
        <div className="mt-1 flex items-center gap-4">
          <LikeButton imageId={image.id} liked={image.liked_by_me} count={image.likes_count} />
          <FavoriteButton
            imageId={image.id}
            favorited={image.favorited_by_me}
            count={image.favorites_count}
          />
        </div>
      </div>
    </div>
  );
}