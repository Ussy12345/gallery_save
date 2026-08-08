import { useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UploadCloud } from 'lucide-react';
import { uploadImageSchema, type UploadImageFormValues } from '@/utils/validators';
import { useUploadImage } from '@/hooks/useUploadImage';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Button } from '@/components/ui/Button';

const MAX_FILE_SIZE_MB = 10;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function UploadForm() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { mutate, isPending, progress } = useUploadImage();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UploadImageFormValues>({
    resolver: zodResolver(uploadImageSchema),
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setFileError('Please select a JPEG, PNG, WEBP, or GIF image.');
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    if (selected.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFileError(`File is too large. Max size is ${MAX_FILE_SIZE_MB}MB.`);
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setFileError(null);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const onSubmit = (values: UploadImageFormValues) => {
    if (!currentUser) {
      toast.error('You must be logged in to upload.');
      return;
    }
    if (!file) {
      setFileError('Please select an image to upload.');
      return;
    }

    mutate(
      { file, title: values.title, description: values.description, firebaseUid: currentUser.uid },
      {
        onSuccess: (created) => {
          toast.success('Image uploaded successfully!');
          navigate(`/images/${created.id}`);
        },
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : 'Upload failed. Please try again.');
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-lg flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label className="placard-label">Image file</label>
        <label
          htmlFor="file-upload"
          className="flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-[var(--color-border-strong)] px-6 py-10 text-center transition-colors hover:border-[var(--color-accent)]"
        >
          {previewUrl ? (
            <img src={previewUrl} alt="Selected preview" className="max-h-64 w-full object-contain" />
          ) : (
            <>
              <UploadCloud className="h-6 w-6 text-[var(--color-text-muted)]" strokeWidth={1.5} />
              <span className="text-sm text-[var(--color-text-muted)]">
                Click to choose a JPEG, PNG, WEBP, or GIF — up to {MAX_FILE_SIZE_MB}MB
              </span>
            </>
          )}
        </label>
        <input
          id="file-upload"
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          onChange={handleFileChange}
          className="hidden"
        />
        {fileError && <p className="font-mono text-[0.6875rem] text-[var(--color-danger)]">{fileError}</p>}
      </div>

      <Input label="Title" placeholder="Give your image a title" {...register('title')} error={errors.title?.message} />

      <TextArea
        label="Description (optional)"
        placeholder="Tell us about this image"
        rows={4}
        {...register('description')}
        error={errors.description?.message}
      />

      {isPending && progress > 0 && (
        <div className="h-px w-full bg-[var(--color-border)]">
          <div
            className="h-px bg-[var(--color-accent)] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <Button type="submit" isLoading={isPending}>
        {isPending ? 'Uploading…' : 'Upload image'}
      </Button>
    </form>
  );
}