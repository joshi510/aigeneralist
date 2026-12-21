import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function AdminProtectedRoute() {
  const { isAuthenticated, user, initialized } = useSelector((state) => state.auth.admin);
  const location = useLocation();

  if (!initialized) {
    return <LoadingSpinner fullScreen label="Verifying administrator session..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
