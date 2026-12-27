import { useQueryClient } from "@tanstack/react-query";
import { FlaskConical, ShieldCheck, User as UserIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/authStore";
import { DEMO_ACCOUNTS } from "./demoData";

export function DemoBanner() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);

  function handleQuickSwitch(index: number) {
    const target = DEMO_ACCOUNTS[index];
    if (!target) {
      return;
    }
    setSession(target.token, target.user);
    queryClient.clear();
    toast.success(`Đã chuyển sang tài khoản mẫu: ${target.user.name}`);
    navigate(target.user.roles.includes("ADMIN") ? "/admin" : "/", {
      replace: true,
    });
  }

  return (
    <div className="border-b border-amber-200 bg-amber-50 text-xs text-amber-950">
      <div className="page-width flex flex-wrap items-center justify-between gap-2 py-1.5">
        <div className="flex items-center gap-2">
          <FlaskConical
            className="h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <span><strong>Xem trước</strong> · Dữ liệu mẫu, không kết nối máy chủ</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleQuickSwitch(0)}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
          >
            <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Khách hàng
          </button>
          <button
            type="button"
            onClick={() => handleQuickSwitch(1)}
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Quản trị viên
          </button>
        </div>
      </div>
    </div>
  );
}
