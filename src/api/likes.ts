import { supabase } from '@/config/supabase';

export async function likeImage(imageId: string, firebaseUid: string) {
  const { error } = await supabase
    .from('likes')
    .insert({ image_id: imageId, firebase_uid: firebaseUid });
  // Unique constraint violation (already liked) is safe to ignore.
  if (error && error.code !== '23505') throw error;
}

export async function unlikeImage(imageId: string, firebaseUid: string) {
  const { error } = await supabase
    .from('likes')
    .delete()
    .eq('image_id', imageId)
    .eq('firebase_uid', firebaseUid);
  if (error) throw error;
}
