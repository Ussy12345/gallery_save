import { supabase } from '@/config/supabase';
import type { Profile } from '@/types';

export async function getProfile(firebaseUid: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('firebase_uid', firebaseUid)
    .maybeSingle();

  if (error) throw error;
  return data;
}
export async function upsertProfile(profile: {
  firebase_uid: string;
  username: string;
  email?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
}): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'firebase_uid' })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}
