import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { hasAdminRole } from "@/stores/authStore";
import { useGoogleLoginExchange } from "../hooks/useAuth";

export function GoogleLoginCallbackPage() {
  const navigate = useNavigate();
  const exchange = useGoogleLoginExchange();
  const completeGoogleLogin = exchange.mutateAsync;
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) {
      return;
    }
    hasStarted.current = true;

    completeGoogleLogin()
      .then((loginData) => {
        navigate(hasAdminRole(loginData.user) ? "/admin" : "/", { replace: true });
      })
      .catch(() => {
        navigate("/login?googleLogin=failed", { replace: true });
      });
  }, [completeGoogleLogin, navigate]);

  return (
    <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
      <LoadingSpinner label="Đang hoàn tất đăng nhập Google..." />
    </div>
  );
}
