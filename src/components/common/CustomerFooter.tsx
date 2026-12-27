import { Link } from "react-router-dom";
import { Brand } from "./Brand";

export function CustomerFooter() {
  return (
    <footer className="border-t border-border/70 bg-white">
      <div className="page-width flex flex-col items-center justify-between gap-6 py-9 md:flex-row">
        <Link to="/" className="transition-opacity hover:opacity-90"><Brand /></Link>
        <nav aria-label="Liên kết cuối trang" className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-medium text-secondary">
          <Link to="/menu" className="transition-colors hover:text-primary-hover">Thực đơn</Link>
          <Link to="/cart" className="transition-colors hover:text-primary-hover">Giỏ hàng</Link>
          <Link to="/orders" className="transition-colors hover:text-primary-hover">Đơn hàng</Link>
          <Link to="/profile" className="transition-colors hover:text-primary-hover">Tài khoản</Link>
        </nav>
        <p className="text-xs text-secondary">© {new Date().getFullYear()} Bếp Ngon</p>
      </div>
    </footer>
  );
}
