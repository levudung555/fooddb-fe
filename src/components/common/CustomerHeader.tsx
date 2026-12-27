import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown, ClipboardList, LayoutDashboard, LogOut, Menu,
  Search, ShoppingBag, UserRound, X,
} from "lucide-react";
import { useAuthActions } from "@/features/auth/hooks/useAuth";
import { useCartQuery } from "@/features/cart/hooks/useCart";
import { hasAdminRole, useAuthStore } from "@/stores/authStore";
import { Brand } from "./Brand";

const links = [
  { to: "/", title: "Trang chủ" },
  { to: "/menu", title: "Thực đơn" },
  { to: "/orders", title: "Đơn hàng" },
];

export function CustomerHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [panel, setPanel] = useState<"mobile" | "account" | null>(null);
  const header = useRef<HTMLElement>(null);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { logout } = useAuthActions();
  const cartQuery = useCartQuery();
  const quantity = isAuthenticated ? cartQuery.data?.quantity ?? 0 : 0;

  useEffect(() => {
    setPanel(null);
  }, [location]);

  useEffect(() => {
    if (!panel) return;

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setPanel(null);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        header.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
        setPanel(null);
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [panel]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const term = String(new FormData(form).get("search") ?? "").trim();
    navigate(term ? `/menu?search=${encodeURIComponent(term)}` : "/menu");
    form.reset();
  }

  const searchForm = (
    <form role="search" onSubmit={search} className="relative w-full">
      <Search size={18} className="pointer-events-none absolute left-4 top-3 text-secondary" aria-hidden="true" />
      <input
        type="search"
        name="search"
        placeholder="Tìm món ăn..."
        aria-label="Tìm kiếm món ăn"
        className="h-[42px] w-full rounded-xl border border-slate-200/70 bg-slate-50 pl-11 pr-3 text-sm outline-none placeholder:text-secondary focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
      />
    </form>
  );

  const itemClass = "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-background hover:text-primary-hover";
  const account = isAuthenticated && user ? (
    <>
      <div className="mb-1 border-b border-border px-3 py-3">
        <p className="truncate text-sm font-bold">{user.name}</p>
        <p className="truncate text-xs text-secondary">{user.email}</p>
      </div>
      <Link to="/profile" className={itemClass}><UserRound size={17} /> Hồ sơ cá nhân</Link>
      <Link to="/orders" className={`${itemClass} max-md:hidden`}><ClipboardList size={17} /> Đơn hàng của tôi</Link>
      {hasAdminRole(user) && (
        <Link to="/admin" className={itemClass}><LayoutDashboard size={17} /> Trang quản trị</Link>
      )}
      <button type="button" className={`${itemClass} text-error`} onClick={() => {
        setPanel(null);
        logout();
      }}>
        <LogOut size={17} /> Đăng xuất
      </button>
    </>
  ) : (
    <div className="grid grid-cols-2 gap-2 pt-3 text-sm font-bold">
      <Link to="/login" className="action-link">Đăng nhập</Link>
      <Link to="/register" className="grid place-items-center rounded-xl border border-border hover:bg-background">Đăng ký</Link>
    </div>
  );

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-black/5 bg-white">
      <div className="page-width flex h-[68px] items-center gap-4 md:h-20 lg:gap-8 xl:gap-12">
        <Link to="/" className="inline-flex"><Brand /></Link>
        <nav aria-label="Điều hướng khách hàng" className="hidden items-center gap-6 md:flex xl:gap-9">
          {links.map(({ to, title }) => (
            <NavLink
              key={to}
              to={to}
              className="relative whitespace-nowrap py-3 text-sm font-semibold transition-colors after:absolute after:inset-x-1/4 after:bottom-0 after:h-[3px] after:rounded-full hover:text-primary-hover aria-[current=page]:text-primary-hover aria-[current=page]:after:bg-primary xl:text-[15px]"
            >
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-4 xl:gap-6">
          <div className="hidden lg:block min-w-0 lg:w-48 xl:w-64">{searchForm}</div>
          <Link
            to="/cart"
            aria-label={`Giỏ hàng (${quantity} món)`}
            className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors hover:bg-primary-soft hover:text-primary-hover"
          >
            <ShoppingBag size={23} aria-hidden="true" />
            {quantity > 0 && (
              <span
                key={quantity}
                className="animate-badge-pop absolute -right-1 top-0 min-w-5 rounded-full bg-primary px-1 text-center text-[11px] font-bold leading-5 text-white"
              >
                {quantity > 99 ? "99+" : quantity}
              </span>
            )}
          </Link>
          {isAuthenticated && user ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={panel === "account"}
                aria-label={`Tài khoản ${user.name}`}
                onClick={() => setPanel(panel === "account" ? null : "account")}
                className="flex items-center gap-2 rounded-xl text-sm font-semibold hover:text-primary-hover"
              >
                <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-primary-soft text-primary-hover">
                  {user.profileUrl ? <img src={user.profileUrl} alt="" className="h-full w-full object-cover" /> : user.name.charAt(0)}
                </span>
                <span className="max-w-28 truncate">{user.name}</span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              {panel === "account" && (
                <div className="animate-scale-in absolute right-0 top-full mt-3 w-60 origin-top-right rounded-2xl border border-border bg-white p-2 shadow-lg">{account}</div>
              )}
            </div>
          ) : (
            <div className="hidden shrink-0 items-center gap-3 md:flex xl:gap-5">
              <Link to="/register" className="text-sm font-semibold hover:text-primary-hover">Đăng ký</Link>
              <Link to="/login" className="action-link">Đăng nhập</Link>
            </div>
          )}
          <button
            type="button"
            aria-label={panel === "mobile" ? "Đóng menu" : "Mở menu"}
            aria-expanded={panel === "mobile"}
            onClick={() => setPanel(panel === "mobile" ? null : "mobile")}
            className="grid h-10 w-10 place-items-center rounded-xl bg-background md:hidden"
          >
            {panel === "mobile" ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      {panel === "mobile" && (
        <div className="animate-drawer-down absolute inset-x-0 max-h-[calc(100dvh-68px)] overflow-y-auto border-t bg-white p-5 shadow-lg md:hidden">
          {searchForm}
          <nav className="mt-2" aria-label="Menu di động">
            {links.map(({ to, title }) => (
              <NavLink key={to} to={to} className={`${itemClass} aria-[current=page]:text-primary-hover`}>{title}</NavLink>
            ))}
          </nav>
          {account}
        </div>
      )}
    </header>
  );
}
