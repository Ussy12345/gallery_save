import { Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export function ProtectedRoute() {
  const { currentUser, loading } = useAuth();
  // const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!currentUser) {
    // return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
