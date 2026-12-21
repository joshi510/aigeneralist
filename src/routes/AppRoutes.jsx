import { Navigate, Route, Routes } from 'react-router-dom';

import StorefrontLayout from '../layouts/StorefrontLayout';
import AuthLayout from '../layouts/AuthLayout';
import AccountLayout from '../layouts/AccountLayout';
import AdminLayout from '../layouts/AdminLayout';

import CustomerProtectedRoute from './CustomerProtectedRoute';
import CustomerGuestRoute from './CustomerGuestRoute';
import AdminProtectedRoute from './AdminProtectedRoute';
import AdminGuestRoute from './AdminGuestRoute';

import HomePage from '../pages/storefront/HomePage';
import ProductListingPage from '../pages/storefront/ProductListingPage';
import ProductDetailsPage from '../pages/storefront/ProductDetailsPage';
import SearchPage from '../pages/storefront/SearchPage';
import CartPage from '../pages/storefront/CartPage';
import WishlistPage from '../pages/storefront/WishlistPage';
import CheckoutPage from '../pages/storefront/CheckoutPage';
import OrderSuccessPage from '../pages/storefront/OrderSuccessPage';

import LoginPage from '../pages/storefront/auth/LoginPage';
import RegisterPage from '../pages/storefront/auth/RegisterPage';
import ForgotPasswordPage from '../pages/storefront/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/storefront/auth/ResetPasswordPage';

import AccountDashboardPage from '../pages/storefront/account/AccountDashboardPage';
import ProfilePage from '../pages/storefront/account/ProfilePage';
import AddressesPage from '../pages/storefront/account/AddressesPage';
import OrdersPage from '../pages/storefront/account/OrdersPage';
import OrderDetailsPage from '../pages/storefront/account/OrderDetailsPage';
import AccountWishlistPage from '../pages/storefront/account/AccountWishlistPage';
import ChangePasswordPage from '../pages/storefront/account/ChangePasswordPage';

import AboutPage from '../pages/storefront/info/AboutPage';
import ContactPage from '../pages/storefront/info/ContactPage';
import FaqPage from '../pages/storefront/info/FaqPage';
import PrivacyPolicyPage from '../pages/storefront/info/PrivacyPolicyPage';
import TermsPage from '../pages/storefront/info/TermsPage';
import NotFoundPage from '../pages/storefront/info/NotFoundPage';

import AdminLoginPage from '../pages/admin/AdminLoginPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';
import AdminProductsPage from '../pages/admin/AdminProductsPage';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage';
import AdminCustomersPage from '../pages/admin/AdminCustomersPage';
import AdminInventoryPage from '../pages/admin/AdminInventoryPage';
import AdminCouponsPage from '../pages/admin/AdminCouponsPage';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public & Protected Customer Storefront */}
      <Route element={<StorefrontLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListingPage />} />
        <Route path="/category/:slug" element={<ProductListingPage />} />
        <Route path="/products/:slug" element={<ProductDetailsPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        {/* Protected Customer Routes */}
        <Route element={<CustomerProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
          <Route path="/account" element={<AccountLayout />}>
            <Route index element={<AccountDashboardPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="addresses" element={<AddressesPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="wishlist" element={<AccountWishlistPage />} />
            <Route path="change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Customer Guest Auth Routes */}
      <Route element={<CustomerGuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>
      </Route>

      {/* Admin Login Route */}
      <Route element={<AdminGuestRoute />}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
      </Route>

      {/* Protected Admin Dashboard Routes */}
      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="dashboard" element={<Navigate to="/admin" replace />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="coupons" element={<AdminCouponsPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="*" element={<NotFoundPage admin />} />
        </Route>
      </Route>
    </Routes>
  );
}
