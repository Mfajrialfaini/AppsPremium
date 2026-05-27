import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../stores/auth.store';

export function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !user.roles.includes('ADMIN') && !user.roles.includes('SUPER_ADMIN')) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
