import { ArrowLeft } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";
import pho from "@/assets/pho-bo.webp";
import { Brand } from "@/components/common/Brand";

export function AuthLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="page-width flex items-center justify-between py-5">
        <Link to="/"><Brand /></Link>
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-colors hover:text-primary-hover">
          <ArrowLeft size={16} aria-hidden="true" /> Trang chủ
        </Link>
      </header>
      <main className="page-width grid flex-1 items-center gap-10 pb-12 pt-5 lg:grid-cols-2">
        <div className="animate-fade-up hidden rounded-2xl bg-background px-8 py-14 text-center lg:block">
          <img src={pho} alt="Phở bò với rau thơm" className="mx-auto w-full max-w-lg mix-blend-multiply transition-transform duration-500 hover:scale-[1.02]" />
          <h1 className="mt-10 text-4xl font-extrabold leading-tight">
            Món ngon Việt, <span className="text-primary">giao tận tay</span>
          </h1>
        </div>
        <div key={pathname} className="animate-scene-enter mx-auto w-full max-w-md sm:px-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
