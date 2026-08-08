import { supabase } from '@/config/supabase';
import type { GalleryImage, Paginated } from '@/types';
import type { ImageRow, GalleryImageRpcRow } from '@/types/database';

const PAGE_SIZE = 12;

interface FetchGalleryParams {
  pageParam?: number;
  search?: string;
  viewerUid?: string | null;
  ownerUid?: string | null;
}

export async function fetchGalleryPage({
  pageParam = 0,
  search,
  viewerUid,
  ownerUid,
}: FetchGalleryParams): Promise<Paginated<GalleryImage>> {
  const { data, error } = await supabase.rpc('get_gallery_images', {
    search_query: search ?? null,
    page_limit: PAGE_SIZE,
    page_offset: pageParam * PAGE_SIZE,
    viewer_uid: viewerUid ?? null,
    owner_uid: ownerUid ?? null,
  });

  if (error) throw error;

  const rows = (data ?? []) as GalleryImageRpcRow[];

  const items: GalleryImage[] = rows.map((row) => ({
    id: row.id,
    firebase_uid: row.firebase_uid,
    title: row.title,
    description: row.description,
    image_url: row.image_url,
    cloudinary_public_id: row.cloudinary_public_id,
    width: row.width,
    height: row.height,
    created_at: row.created_at,
    likes_count: row.likes_count,
    favorites_count: row.favorites_count,
    comments_count: row.comments_count,
    liked_by_me: row.liked_by_me,
    favorited_by_me: row.favorited_by_me,
    profile: row.username ? { username: row.username, avatar_url: row.avatar_url } : null,
  }));

  return {
    items,
    nextCursor: items.length === PAGE_SIZE ? pageParam + 1 : null,
  };
}

export async function fetchImageById(
  imageId: string,
  viewerUid?: string | null,
): Promise<GalleryImage | null> {
  const { data: image, error } = await supabase
    .from('images')
    .select('*')
    .eq('id', imageId)
    .maybeSingle();

  if (error) throw error;
  if (!image) return null;

  const imageRow = image as ImageRow;

  const [profileRes, likesRes, favoritesRes, commentsRes] = await Promise.all([
    supabase.from('profiles').select('username, avatar_url').eq('firebase_uid', imageRow.firebase_uid).maybeSingle(),
    supabase.from('likes').select('*', { count: 'exact', head: true }).eq('image_id', imageId),
    supabase.from('favorites').select('*', { count: 'exact', head: true }).eq('image_id', imageId),
    supabase.from('comments').select('*', { count: 'exact', head: true }).eq('image_id', imageId),
  ]);

  let likedByMe = false;
  let favoritedByMe = false;

  if (viewerUid) {
    const [likeRes, favRes] = await Promise.all([
      supabase.from('likes').select('id').eq('image_id', imageId).eq('firebase_uid', viewerUid).maybeSingle(),
      supabase.from('favorites').select('id').eq('image_id', imageId).eq('firebase_uid', viewerUid).maybeSingle(),
    ]);
    likedByMe = Boolean(likeRes.data);
    favoritedByMe = Boolean(favRes.data);
  }

  const profile = profileRes.data as { username: string; avatar_url: string | null } | null;

  return {
    id: imageRow.id,
    firebase_uid: imageRow.firebase_uid,
    title: imageRow.title,
    description: imageRow.description,
    image_url: imageRow.image_url,
    cloudinary_public_id: imageRow.cloudinary_public_id,
    width: imageRow.width,
    height: imageRow.height,
    created_at: imageRow.created_at,
    likes_count: likesRes.count ?? 0,
    favorites_count: favoritesRes.count ?? 0,
    comments_count: commentsRes.count ?? 0,
    liked_by_me: likedByMe,
    favorited_by_me: favoritedByMe,
    profile: profile ?? null,
  };
}

export async function createImage(input: {
  firebase_uid: string;
  title: string;
  description?: string;
  image_url: string;
  cloudinary_public_id: string;
  width: number;
  height: number;
}): Promise<ImageRow> {
  const { data, error } = await supabase.from('images').insert(input).select('*').single();
  if (error) throw error;
  return data as ImageRow;
}

export async function deleteImage(imageId: string) {
  const { error } = await supabase.from('images').delete().eq('id', imageId);
  if (error) throw error;
}
