import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { profileSchema, type ProfileFormValues } from '@/utils/validators';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { useInfiniteImages } from '@/hooks/useInfiniteImages';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Button } from '@/components/ui/Button';
import { ImageGrid } from '@/components/gallery/ImageGrid';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function ProfilePage() {
  const { currentUser } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile(currentUser?.uid);
  const { mutate: updateProfile, isPending } = useUpdateProfile(currentUser?.uid);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema) });

  useEffect(() => {
    if (profile) {
      reset({ username: profile.username, bio: profile.bio ?? '' });
    }
  }, [profile, reset]);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteImages({
    ownerUid: currentUser?.uid ?? null,
    viewerUid: currentUser?.uid ?? null,
  });

  const images = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);

  const onSubmit = (values: ProfileFormValues) => {
    updateProfile(values, {
      onSuccess: () => toast.success('Profile updated.'),
      onError: () => toast.error('Could not update profile.'),
    });
  };

  if (profileLoading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl text-[var(--color-text)]">Your profile</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-md flex-col gap-4">
          <Input label="Username" {...register('username')} error={errors.username?.message} />
          <TextArea label="Bio" rows={3} {...register('bio')} error={errors.bio?.message} />
          <Button type="submit" isLoading={isPending} className="self-start">
            Save changes
          </Button>
        </form>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg text-[var(--color-text)]">Your uploads</h2>
        <ImageGrid
          images={images}
          isLoading={isLoading}
          isFetchingNextPage={isFetchingNextPage}
          hasNextPage={hasNextPage}
          fetchNextPage={() => void fetchNextPage()}
        />
      </div>
    </div>
  );
}