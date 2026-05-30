import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { FullPageLoader } from '../components/ui.jsx';

// Requires authentication; otherwise redirect to login (remembering destination).
export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

// Restricts to a role; sends the wrong role to their own home.
export function RoleRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'super_admin' ? '/super-admin' : '/app'} replace />;
  }
  return children;
}

// For login/register — if already authed, bounce to the right dashboard.
export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isSuperAdmin, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to={isSuperAdmin ? '/super-admin' : '/app'} replace />;
  return children;
}
