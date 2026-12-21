import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast, { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import { setSessionExpiredHandler } from './services/apiClient';
import {
  hydrateAdminSession,
  hydrateCustomerSession,
  logoutAdmin,
  logoutCustomer,
} from './redux/slices/authSlice';
import { fetchCategories } from './redux/slices/categoriesSlice';
import { fetchProducts } from './redux/slices/productsSlice';
import { loadServerCart } from './redux/slices/cartSlice';
import { loadServerWishlist } from './redux/slices/wishlistSlice';
import { fetchCustomerOrders, fetchReviews } from './redux/slices/ordersSlice';

export default function App() {
  const dispatch = useDispatch();
  const isCustomerAuthenticated = useSelector(
    (state) => state.auth.customer.isAuthenticated
  );

  useEffect(() => {
    setSessionExpiredHandler((scope) => {
      if (scope === 'admin') {
        dispatch(logoutAdmin());
        toast.error('Admin session expired. Please sign in again.');
      } else {
        dispatch(logoutCustomer());
        toast.error('Session expired. Please sign in again.');
      }
    });

    dispatch(hydrateCustomerSession());
    dispatch(hydrateAdminSession());
    dispatch(fetchCategories());
    dispatch(fetchProducts());
    dispatch(fetchReviews());
  }, [dispatch]);

  useEffect(() => {
    if (isCustomerAuthenticated) {
      dispatch(loadServerCart());
      dispatch(loadServerWishlist());
      dispatch(fetchCustomerOrders());
    }
  }, [isCustomerAuthenticated, dispatch]);

  return (
    <BrowserRouter>
      <AppRoutes />
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#0f172a',
            color: '#ffffff',
            fontSize: '13px',
            borderRadius: '10px',
          },
        }}
      />
    </BrowserRouter>
  );
}
