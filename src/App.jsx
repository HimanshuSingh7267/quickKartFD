import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { fetchCurrentUser } from './features/auth/authSlice';
import { ProtectedRoute } from './routes/ProtectedRoute';

import { CustomerLayout } from './layouts/CustomerLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { StoreLayout } from './layouts/StoreLayout';
import { DeliveryLayout } from './layouts/DeliveryLayout';

import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { HomePage } from './pages/customer/HomePage';
import { ProductDetailPage } from './pages/customer/ProductDetailPage';
import { CartCheckoutPage } from './pages/customer/CartCheckoutPage';
import { OrdersPage } from './pages/customer/OrdersPage';
import { OrderTrackingPage } from './pages/customer/OrderTrackingPage';
import { ProfilePage } from './pages/customer/ProfilePage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminCatalogPage } from './pages/admin/AdminCatalogPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminCouponsLogsPage } from './pages/admin/AdminCouponsLogsPage';

import { StoreDashboardPage } from './pages/store/StoreDashboardPage';
import { StoreOrdersPage } from './pages/store/StoreOrdersPage';
import { StoreOrderDetailPage } from './pages/store/StoreOrderDetailPage';
import { StoreInventoryPage } from './pages/store/StoreInventoryPage';
import { StoreLowStockPage } from './pages/store/StoreLowStockPage';
import { StoreProductsPage } from './pages/store/StoreProductsPage';
import { StoreReportsPage } from './pages/store/StoreReportsPage';
import { StoreProfilePage } from './pages/store/StoreProfilePage';

import { DeliveryDashboardPage } from './pages/delivery/DeliveryDashboardPage';
import { DeliveryDetailPage } from './pages/delivery/DeliveryDetailPage';
import { DeliveryHistoryPage } from './pages/delivery/DeliveryHistoryPage';

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Customer Panel */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<HomePage />} />
          <Route path="products/:id" element={<ProductDetailPage />} />
          <Route
            path="cart"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <CartCheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="orders/:id"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <OrderTrackingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="profile"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Admin Panel */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="catalog" element={<AdminCatalogPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="coupons-logs" element={<AdminCouponsLogsPage />} />
        </Route>

        {/* Store Manager Panel */}
        <Route
          path="/store"
          element={
            <ProtectedRoute allowedRoles={['STORE_MANAGER', 'ADMIN']}>
              <StoreLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StoreDashboardPage />} />
          <Route path="dashboard" element={<StoreDashboardPage />} />
          <Route path="orders" element={<StoreOrdersPage />} />
          <Route path="orders/:id" element={<StoreOrderDetailPage />} />
          <Route path="inventory" element={<StoreInventoryPage />} />
          <Route path="inventory/low-stock" element={<StoreLowStockPage />} />
          <Route path="products" element={<StoreProductsPage />} />
          <Route path="reports" element={<StoreReportsPage />} />
          <Route path="profile" element={<StoreProfilePage />} />
        </Route>

        {/* Delivery Partner Panel */}
        <Route
          path="/delivery"
          element={
            <ProtectedRoute allowedRoles={['DELIVERY_PARTNER', 'ADMIN']}>
              <DeliveryLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DeliveryDashboardPage />} />
          <Route path="assignments/:id" element={<DeliveryDetailPage />} />
          <Route path="history" element={<DeliveryHistoryPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

