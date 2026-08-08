import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <span className="placard-label">Error 404</span>
      <h1 className="text-4xl text-[var(--color-text)]">Not on display</h1>
      <p className="text-sm text-[var(--color-text-muted)]">
        This page doesn't exist, or has been taken down.
      </p>
      <Link
        to="/"
        className="mt-2 border border-[var(--color-accent)] px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-accent-strong)] hover:bg-[var(--color-accent-wash)]"
      >
        Back to gallery
      </Link>
    </div>
  );
}