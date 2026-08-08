import axios from 'axios';
import { CLOUDINARY_UPLOAD_URL, CLOUDINARY_UPLOAD_PRESET } from '@/config/cloudinary';
import type { CloudinaryUploadResult } from '@/types';

interface CloudinaryApiResponse {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
}

/**
 * Uploads an image file directly from the browser to Cloudinary using an
 * UNSIGNED upload preset. No API key/secret is ever sent from the client —
 * the upload preset on Cloudinary's side defines what's allowed (folder,
 * formats, max size, etc).
 */
export async function uploadImageToCloudinary(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<CloudinaryUploadResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  const { data } = await axios.post<CloudinaryApiResponse>(CLOUDINARY_UPLOAD_URL, formData, {
    onUploadProgress: (event) => {
      if (!onProgress || !event.total) return;
      onProgress(Math.round((event.loaded * 100) / event.total));
    },
  });

  return {
    secure_url: data.secure_url,
    public_id: data.public_id,
    width: data.width,
    height: data.height,
  };
}
