export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-6 text-center">
        <p className="placard-label">A shared collection of visual work</p>
        <p className="text-xs text-[var(--color-text-faint)]">
          Built with React, Firebase, Supabase &amp; Cloudinary
        </p>
      </div>
    </footer>
  );
}