import { UploadForm } from '@/components/gallery/UploadForm';

export default function UploadPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl text-[var(--color-text)]">Upload an image</h1>
      <UploadForm />
    </div>
  );
}