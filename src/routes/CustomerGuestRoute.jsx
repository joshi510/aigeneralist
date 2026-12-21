import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function CustomerGuestRoute() {
  const { isAuthenticated, initialized } = useSelector((state) => state.auth.customer);

  if (!initialized) {
    return <LoadingSpinner fullScreen label="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/account" replace />;
  }

  return <Outlet />;
}
