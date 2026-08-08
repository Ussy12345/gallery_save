import { supabase } from '@/config/supabase';
import type { Comment } from '@/types';

export async function fetchComments(imageId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*, profile:profiles(username, avatar_url)')
    .eq('image_id', imageId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as unknown as Comment[];
}

export async function addComment(input: {
  image_id: string;
  firebase_uid: string;
  comment: string;
}) {
  const { data, error } = await supabase.from('comments').insert(input).select('*').single();
  if (error) throw error;
  return data;
}

export async function deleteComment(commentId: string) {
  const { error } = await supabase.from('comments').delete().eq('id', commentId);
  if (error) throw error;
}
