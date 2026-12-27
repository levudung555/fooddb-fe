import { Outlet, useLocation } from "react-router-dom";
import { CustomerFooter } from "@/components/common/CustomerFooter";
import { CustomerHeader } from "@/components/common/CustomerHeader";

export function CustomerLayout() {
  const { pathname } = useLocation();

  return (
    <div className={`flex min-h-screen flex-col text-ink ${pathname === "/" ? "bg-white" : "bg-background"}`}>
      <CustomerHeader />
      <main className="flex-1 pb-14">
        <div key={pathname} className="animate-scene-enter">
          <Outlet />
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}
