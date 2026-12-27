import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { CustomerLayout } from "@/layouts/CustomerLayout";
import { AdminRoute } from "./AdminRoute";
import { ProtectedRoute } from "./ProtectedRoute";

const HomePage = lazy(() =>
  import("@/features/menu/pages/HomePage").then((mod) => ({
    default: mod.HomePage,
  })),
);
const MenuPage = lazy(() =>
  import("@/features/menu/pages/MenuPage").then((mod) => ({
    default: mod.MenuPage,
  })),
);
const MenuDetailPage = lazy(() =>
  import("@/features/menu/pages/MenuDetailPage").then((mod) => ({
    default: mod.MenuDetailPage,
  })),
);
const LoginPage = lazy(() =>
  import("@/features/auth/pages/LoginPage").then((mod) => ({
    default: mod.LoginPage,
  })),
);
const GoogleLoginCallbackPage = lazy(() =>
  import("@/features/auth/pages/GoogleLoginCallbackPage").then((mod) => ({
    default: mod.GoogleLoginCallbackPage,
  })),
);
const RegisterPage = lazy(() =>
  import("@/features/auth/pages/RegisterPage").then((mod) => ({
    default: mod.RegisterPage,
  })),
);
const CartPage = lazy(() =>
  import("@/features/cart/pages/CartPage").then((mod) => ({
    default: mod.CartPage,
  })),
);
const CheckoutPage = lazy(() =>
  import("@/features/orders/pages/CheckoutPage").then((mod) => ({
    default: mod.CheckoutPage,
  })),
);
const OrdersPage = lazy(() =>
  import("@/features/orders/pages/OrdersPage").then((mod) => ({
    default: mod.OrdersPage,
  })),
);
const OrderDetailPage = lazy(() =>
  import("@/features/orders/pages/OrderDetailPage").then((mod) => ({
    default: mod.OrderDetailPage,
  })),
);
const ProfilePage = lazy(() =>
  import("@/features/users/pages/ProfilePage").then((mod) => ({
    default: mod.ProfilePage,
  })),
);

const AdminDashboardPage = lazy(() =>
  import("@/features/admin/pages/AdminDashboardPage").then((mod) => ({
    default: mod.AdminDashboardPage,
  })),
);
const AdminUsersPage = lazy(() =>
  import("@/features/users/pages/AdminUsersPage").then((mod) => ({
    default: mod.AdminUsersPage,
  })),
);
const AdminRolesPage = lazy(() =>
  import("@/features/roles/pages/AdminRolesPage").then((mod) => ({
    default: mod.AdminRolesPage,
  })),
);
const AdminCategoriesPage = lazy(() =>
  import("@/features/categories/pages/AdminCategoriesPage").then((mod) => ({
    default: mod.AdminCategoriesPage,
  })),
);
const AdminMenuPage = lazy(() =>
  import("@/features/menu/pages/AdminMenuPage").then((mod) => ({
    default: mod.AdminMenuPage,
  })),
);
const AdminOrdersPage = lazy(() =>
  import("@/features/orders/pages/AdminOrdersPage").then((mod) => ({
    default: mod.AdminOrdersPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("@/components/common/NotFoundPage").then((mod) => ({
    default: mod.NotFoundPage,
  })),
);

export function AppRoutes() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <LoadingSpinner label="Đang tải trang..." />
        </div>
      }
    >
      <Routes>
        {/* Nhóm Auth */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/google/callback" element={<GoogleLoginCallbackPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Nhóm Khách hàng */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:id" element={<MenuDetailPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Nhóm Quản trị ADMIN */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="roles" element={<AdminRolesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="menu" element={<AdminMenuPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
