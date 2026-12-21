import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function CustomerProtectedRoute() {
  const { isAuthenticated, initialized } = useSelector((state) => state.auth.customer);
  const location = useLocation();

  if (!initialized) {
    return <LoadingSpinner fullScreen label="Checking session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
