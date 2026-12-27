import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ChevronRight,
  ClipboardList,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  ShieldCheck,
  User as UserIcon,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Brand } from "@/components/common/Brand";
import { useAuthActions } from "@/features/auth/hooks/useAuth";
import { useAuthStore } from "@/stores/authStore";

interface SidebarNavItem {
  label: string;
  to: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
}

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { label: "Tổng quan", to: "/admin", end: true, icon: LayoutDashboard },
  { label: "Người dùng", to: "/admin/users", icon: Users },
  { label: "Vai trò", to: "/admin/roles", icon: ShieldCheck },
  { label: "Danh mục", to: "/admin/categories", icon: FolderKanban },
  { label: "Thực đơn", to: "/admin/menu", icon: UtensilsCrossed },
  { label: "Đơn hàng", to: "/admin/orders", icon: ClipboardList },
];

const ROUTE_TITLES: Record<string, string> = {
  "/admin": "Tổng quan",
  "/admin/users": "Quản lý người dùng",
  "/admin/roles": "Quản lý vai trò",
  "/admin/categories": "Quản lý danh mục",
  "/admin/menu": "Quản lý thực đơn",
  "/admin/orders": "Quản lý đơn hàng",
};

export function AdminLayout() {
  const location = useLocation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const { logout } = useAuthActions();

  const currentPageTitle = ROUTE_TITLES[location.pathname] ?? "Quản trị";

  function renderSidebarContent(closeMobile?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex h-20 items-center justify-between px-6">
            <Link
              to="/admin"
              onClick={closeMobile}
              className="inline-flex items-center gap-2.5 text-lg font-extrabold text-ink"
            >
              <Brand />
            </Link>

            {closeMobile ? (
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Đóng thanh điều hướng"
                className="rounded-lg p-1.5 text-secondary hover:bg-slate-100 lg:hidden"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <nav aria-label="Điều hướng quản trị" className="space-y-1.5 px-4 py-3">
            <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-secondary">Quản trị</p>
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-3.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-primary text-white shadow-md shadow-primary/15"
                        : "text-ink hover:bg-primary-soft/60 hover:text-primary"
                    }`
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <div className="my-3 border-t border-border" />

            <Link
              to="/profile"
              onClick={closeMobile}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-primary-soft/60 hover:text-primary"
            >
              <UserIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tài khoản cá nhân</span>
            </Link>

            <Link
              to="/"
              onClick={closeMobile}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-primary-soft/60 hover:text-primary"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Về trang chủ</span>
            </Link>
          </nav>
        </div>

        <div className="border-t border-border p-4">
          <button
            type="button"
            onClick={() => {
              closeMobile?.();
              logout();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-error transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-ink">
      {/* Sidebar Desktop */}
      <aside className="my-5 ml-5 hidden w-60 shrink-0 rounded-2xl bg-surface shadow-card lg:block">
        <div className="sticky top-5 h-[calc(100dvh-2.5rem)] overflow-y-auto">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Sidebar Mobile Drawer */}
      {isMobileSidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-slate-900/50"
            aria-hidden="true"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="animate-drawer-right relative z-10 h-full w-72 overflow-y-auto bg-surface shadow-xl">
            {renderSidebarContent(() => setIsMobileSidebarOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Nội dung chính */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6 lg:mx-5 lg:mt-5 lg:rounded-2xl lg:border-0 lg:shadow-card">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Mở menu quản trị"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-ink lg:hidden"
            >
              <MenuIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <Link
                to="/admin"
                className="font-medium text-secondary hover:text-primary"
              >
                Quản trị
              </Link>
              <ChevronRight
                className="h-4 w-4 text-secondary"
                aria-hidden="true"
              />
              <span className="font-bold text-ink">{currentPageTitle}</span>
            </nav>
          </div>

          {user ? (
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl bg-slate-50 py-1.5 pl-1.5 pr-3 transition-colors hover:border-primary/40"
            >
              <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-xs font-bold text-primary">
                {user.profileUrl ? (
                  <img
                    src={user.profileUrl}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold text-ink">{user.name}</p>
                <p className="text-[11px] text-secondary">Quản trị viên</p>
              </div>
            </Link>
          ) : null}
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-5">
          <div key={location.pathname} className="animate-scene-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
