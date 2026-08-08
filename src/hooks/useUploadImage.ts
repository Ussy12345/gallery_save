import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { uploadImageToCloudinary } from '@/services/cloudinaryUpload';
import { createImage } from '@/api/images';

interface UploadInput {
  file: File;
  title: string;
  description?: string;
  firebaseUid: string;
}

export function useUploadImage() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: async ({ file, title, description, firebaseUid }: UploadInput) => {
      setProgress(0);
      // 1. Upload directly from the browser to Cloudinary (unsigned preset).
      const uploadResult = await uploadImageToCloudinary(file, setProgress);

      // 2. Persist the returned secure_url + public_id (never the raw file) in Supabase.
      return createImage({
        firebase_uid: firebaseUid,
        title,
        description,
        image_url: uploadResult.secure_url,
        cloudinary_public_id: uploadResult.public_id,
        width: uploadResult.width,
        height: uploadResult.height,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['gallery-images'] });
    },
    onSettled: () => setProgress(0),
  });

  return { ...mutation, progress };
}
