import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import PublicLayout from "../components/PublicLayout";
import GuestRoute from "../components/GuestRoute";
import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../components/DashboardLayout";

// Public pages
const HomePage = lazy(() => import("../pages/HomePage"));
const ProductsPage = lazy(() => import("../pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("../pages/ProductDetailPage"));
const CategoryPage = lazy(() => import("../pages/CategoryPage"));
const SellerPage = lazy(() => import("../pages/SellerPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

// Guest-only pages
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../pages/ResetPasswordPage"));

// Seller dashboard pages
const OverviewPage = lazy(() => import("../pages/dashboard/OverviewPage"));
const MyListingsPage = lazy(() => import("../pages/dashboard/MyListingsPage"));
const CreateListingPage = lazy(() => import("../pages/dashboard/CreateListingPage"));
const EditListingPage = lazy(() => import("../pages/dashboard/EditListingPage"));
const SoldItemsPage = lazy(() => import("../pages/dashboard/SoldItemsPage"));
const ArchivedPage = lazy(() => import("../pages/dashboard/ArchivedPage"));
const InquiriesPage = lazy(() => import("../pages/dashboard/InquiriesPage"));
const InquiryDetailPage = lazy(() => import("../pages/dashboard/InquiryDetailPage"));
const ProfilePage = lazy(() => import("../pages/dashboard/ProfilePage"));
const PasswordPage = lazy(() => import("../pages/dashboard/PasswordPage"));

// Admin pages
const AdminOverviewPage = lazy(() => import("../pages/admin/OverviewPage"));
const AdminSellersPage = lazy(() => import("../pages/admin/SellersPage"));
const AdminSellerDetailPage = lazy(() => import("../pages/admin/SellerDetailPage"));
const AdminProductsPage = lazy(() => import("../pages/admin/ProductsPage"));
const AdminProductDetailPage = lazy(() => import("../pages/admin/ProductDetailPage"));

const PageFallback = () => (
  <div className="flex items-center justify-center min-h-[40vh]">
    <div className="animate-spin rounded-full h-10 w-10 border-2 border-[rgb(255_255_255_/_0.15)] border-t-[var(--ss-brand)]" />
  </div>
);

const AppRoutes = () => {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:slug" element={<ProductDetailPage />} />
          <Route path="category/:slug" element={<CategoryPage />} />
          <Route path="seller/:sellerId" element={<SellerPage />} />

          {/* Guest-only routes */}
          <Route element={<GuestRoute />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password/:token" element={<ResetPasswordPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Seller dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
          <Route element={<PublicLayout />}>
            <Route path="dashboard" element={<DashboardLayout />}>
              <Route index element={<OverviewPage />} />
              <Route path="listings" element={<MyListingsPage />} />
              <Route path="listings/new" element={<CreateListingPage />} />
              <Route path="listings/:id/edit" element={<EditListingPage />} />
              <Route path="sold" element={<SoldItemsPage />} />
              <Route path="archived" element={<ArchivedPage />} />
              <Route path="inquiries" element={<InquiriesPage />} />
              <Route path="inquiries/:id" element={<InquiryDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="password" element={<PasswordPage />} />
            </Route>
          </Route>
        </Route>

        {/* Admin dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route element={<PublicLayout />}>
            <Route path="admin" element={<DashboardLayout />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="sellers" element={<AdminSellersPage />} />
              <Route path="sellers/:id" element={<AdminSellerDetailPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="products/:id" element={<AdminProductDetailPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
