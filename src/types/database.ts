export interface ProfileRow {
  firebase_uid: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
}

export interface ImageRow {
  id: string;
  firebase_uid: string;
  title: string;
  description: string | null;
  image_url: string;
  cloudinary_public_id: string;
  width: number;
  height: number;
  created_at: string;
}

export interface LikeRow {
  id: string;
  image_id: string;
  firebase_uid: string;
  created_at: string;
}

export interface CommentRow {
  id: string;
  image_id: string;
  firebase_uid: string;
  comment: string;
  created_at: string;
}

export interface FavoriteRow {
  id: string;
  image_id: string;
  firebase_uid: string;
  created_at: string;
}

export interface GalleryImageRpcRow {
  id: string;
  firebase_uid: string;
  title: string;
  description: string | null;
  image_url: string;
  cloudinary_public_id: string;
  width: number;
  height: number;
  created_at: string;
  likes_count: number;
  favorites_count: number;
  comments_count: number;
  liked_by_me: boolean;
  favorited_by_me: boolean;
  username: string | null;
  avatar_url: string | null;
}

export interface Database {
  public: {
    Tables: Record<string, unknown>;
    Views: Record<string, unknown>;
    Functions: Record<string, unknown>;
    Enums: Record<string, unknown>;
    CompositeTypes: Record<string, unknown>;
  };
}
