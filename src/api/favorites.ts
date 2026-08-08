import { supabase } from '@/config/supabase';

export async function favoriteImage(imageId: string, firebaseUid: string) {
  const { error } = await supabase
    .from('favorites')
    .insert({ image_id: imageId, firebase_uid: firebaseUid });
  if (error && error.code !== '23505') throw error;
}

export async function unfavoriteImage(imageId: string, firebaseUid: string) {
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('image_id', imageId)
    .eq('firebase_uid', firebaseUid);
  if (error) throw error;
}

export async function fetchMyFavorites(firebaseUid: string) {
  const { data, error } = await supabase
    .from('favorites')
    .select('image_id, images(*)')
    .eq('firebase_uid', firebaseUid)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}
