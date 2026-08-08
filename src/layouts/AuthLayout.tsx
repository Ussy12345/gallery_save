import { Link, Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-10">
        <Link to="/" className="mb-8 flex flex-col items-center gap-1">
          <span
            className="text-2xl text-[var(--color-text)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Gallery
          </span>
          <span className="placard-label">est. mmxxvi</span>
        </Link>
        <Outlet />
      </div>
    </div>
  );
}