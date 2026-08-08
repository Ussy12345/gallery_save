import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getProfile, upsertProfile } from '@/api/profiles';

export function useProfile(firebaseUid: string | undefined) {
  return useQuery({
    queryKey: ['profile', firebaseUid],
    queryFn: () => getProfile(firebaseUid as string),
    enabled: Boolean(firebaseUid),
  });
}

export function useUpdateProfile(firebaseUid: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { username: string; bio?: string; avatar_url?: string }) => {
      if (!firebaseUid) throw new Error('Not authenticated.');
      return upsertProfile({ firebase_uid: firebaseUid, ...input });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['profile', firebaseUid] });
    },
  });
}
