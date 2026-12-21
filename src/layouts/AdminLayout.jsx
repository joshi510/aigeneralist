import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { setAdminSidebarOpen } from '../redux/slices/uiSlice';
import { fetchAdminProducts } from '../redux/slices/productsSlice';
import { fetchCategories } from '../redux/slices/categoriesSlice';
import {
  fetchAdminAnalytics,
  fetchAdminCoupons,
  fetchAdminCustomers,
  fetchAdminOrders,
  fetchAdminReviews,
} from '../redux/slices/ordersSlice';
import { useScrollToTop } from '../hooks/useScrollToTop';

export default function AdminLayout() {
  useScrollToTop();
  const dispatch = useDispatch();
  const sidebarOpen = useSelector((state) => state.ui.adminSidebarOpen);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchAdminProducts());
    dispatch(fetchAdminOrders());
    dispatch(fetchAdminCustomers());
    dispatch(fetchAdminCoupons());
    dispatch(fetchAdminReviews());
    dispatch(fetchAdminAnalytics());
  }, [dispatch]);

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      <AdminSidebar
        mobileOpen={sidebarOpen}
        onClose={() => dispatch(setAdminSidebarOpen(false))}
      />
      <div className="flex flex-1 flex-col min-w-0">
        <AdminHeader onOpenSidebar={() => dispatch(setAdminSidebarOpen(true))} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
