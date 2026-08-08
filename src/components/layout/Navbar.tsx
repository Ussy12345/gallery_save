import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch {
      toast.error('Failed to log out. Please try again.');
    }
  };

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-baseline gap-2">
          <span
            className="text-xl font-medium tracking-tight text-[var(--color-text)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Gallery
          </span>
          <span className="placard-label hidden sm:inline">est. mmxxvi</span>
        </Link>

        <div className="flex items-center gap-6">
          {currentUser ? (
            <>
              <Link
                to="/upload"
                className="placard-label transition-colors hover:text-[var(--color-accent-strong)]"
              >
                Upload
              </Link>
              <Link
                to="/profile"
                className="placard-label transition-colors hover:text-[var(--color-accent-strong)]"
              >
                Profile
              </Link>
              <Button variant="ghost" onClick={handleLogout} className="px-0">
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="placard-label transition-colors hover:text-[var(--color-accent-strong)]"
              >
                Log in
              </Link>
              <Link to="/signup">
                <Button>Sign up</Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}