import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { hasAdminRole } from "@/stores/authStore";
import { useGoogleLoginExchange } from "../hooks/useAuth";

const GOOGLE_LOGIN_REDIRECT_KEY = "bepngon_google_login_redirect";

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
        const target = consumeGoogleLoginRedirect();
        navigate(
          hasAdminRole(loginData.user) ? "/admin" : target ?? "/",
          { replace: true },
        );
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

function consumeGoogleLoginRedirect(): string | null {
  try {
    const target = sessionStorage.getItem(GOOGLE_LOGIN_REDIRECT_KEY);
    sessionStorage.removeItem(GOOGLE_LOGIN_REDIRECT_KEY);
    return target?.startsWith("/") && !target.startsWith("//") ? target : null;
  } catch {
    return null;
  }
}
