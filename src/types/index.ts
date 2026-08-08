import type { ProfileRow, ImageRow, CommentRow } from './database';

export type Profile = ProfileRow;

export interface GalleryImage extends ImageRow {
  likes_count: number;
  favorites_count: number;
  comments_count: number;
  liked_by_me: boolean;
  favorited_by_me: boolean;
  profile?: Pick<ProfileRow, 'username' | 'avatar_url'> | null;
}

export interface Comment extends CommentRow {
  profile?: Pick<ProfileRow, 'username' | 'avatar_url'> | null;
}

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
}

export interface Paginated<T> {
  items: T[];
  nextCursor: number | null;
}
