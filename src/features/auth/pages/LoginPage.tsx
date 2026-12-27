import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { APP_CONFIG } from "@/config/constants";
import { hasAdminRole, useAuthStore } from "@/stores/authStore";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { useAuthActions } from "../hooks/useAuth";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email không được để trống")
    .email("Email không hợp lệ")
    .max(255, "Email không được vượt quá 255 ký tự"),
  password: z
    .string()
    .min(1, "Mật khẩu không được để trống")
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Mật khẩu không được vượt quá 72 byte",
    ),
});

type LoginFormValues = z.infer<typeof loginSchema>;
const GOOGLE_LOGIN_REDIRECT_KEY = "bepngon_google_login_redirect";

interface LocationState {
  from?: {
    pathname: string;
    search?: string;
  };
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [isRedirectingToGoogle, setIsRedirectingToGoogle] = useState(false);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const currentUser = useAuthStore((state) => state.user);
  const { loginMutation } = useAuthActions();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const locationState = location.state as LocationState | null;
  const redirectTarget = locationState?.from
    ? `${locationState.from.pathname}${locationState.from.search ?? ""}`
    : readGoogleLoginRedirect();

  if (isAuthenticated && currentUser) {
    if (hasAdminRole(currentUser)) {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to={redirectTarget ?? "/"} replace />;
  }

  async function onSubmit(values: LoginFormValues) {
    try {
      const loggedInUser = await loginMutation.mutateAsync({
        email: values.email.trim(),
        password: values.password,
      });

      if (!hasAdminRole(loggedInUser)) {
        navigate(redirectTarget ?? "/", { replace: true });
      }
    } catch {
      // Lỗi đã được hiển thị qua thông báo bên dưới form.
    }
  }

  const submitError = loginMutation.isError
    ? getErrorMessage(loginMutation.error, "Đăng nhập không thành công.")
    : null;
  const googleError = searchParams.get("googleLogin") === "failed"
    ? "Đăng nhập Google không thành công hoặc đã bị hủy. Vui lòng thử lại."
    : null;

  function startGoogleLogin() {
    try {
      if (redirectTarget) {
        sessionStorage.setItem(GOOGLE_LOGIN_REDIRECT_KEY, redirectTarget);
      } else {
        sessionStorage.removeItem(GOOGLE_LOGIN_REDIRECT_KEY);
      }
    } catch {
      // Tiếp tục đăng nhập nếu trình duyệt chặn sessionStorage.
    }

    setIsRedirectingToGoogle(true);
    const apiUrl = new URL(APP_CONFIG.apiBaseUrl, window.location.origin);
    const backendBasePath = apiUrl.pathname.replace(/\/api\/?$/, "");
    apiUrl.pathname = `${backendBasePath}/oauth2/authorization/google`;
    apiUrl.search = "";
    window.location.assign(apiUrl.toString());
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-ink">Đăng nhập</h2>
        <p className="mt-1.5 text-sm text-secondary">
          Chào mừng bạn quay lại Bếp Ngon. Đăng nhập để tiếp tục đặt món.
        </p>
      </div>

      {submitError || googleError ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-error"
        >
          {submitError ?? googleError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="nhapemail@example.com"
          required
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Mật khẩu"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Nhập mật khẩu của bạn"
          required
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              className="rounded-md p-1.5 text-secondary transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
          {...register("password")}
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={loginMutation.isPending}
          >
            Đăng nhập
          </Button>
        </div>
      </form>

      <div className="relative my-5 flex items-center justify-center">
        <span className="absolute inset-x-0 h-px bg-border" aria-hidden="true" />
        <span className="relative bg-white px-3 text-xs font-medium text-secondary">Hoặc</span>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        fullWidth
        leftIcon={<GoogleLogo />}
        isLoading={isRedirectingToGoogle}
        disabled={loginMutation.isPending}
        onClick={startGoogleLogin}
      >
        {isRedirectingToGoogle ? "Đang chuyển đến Google..." : "Đăng nhập bằng Google"}
      </Button>

      <p className="mt-6 text-center text-sm text-secondary">
        Chưa có tài khoản?{" "}
        <Link
          to="/register"
          className="font-semibold text-primary hover:text-primary-hover hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}

function readGoogleLoginRedirect(): string | null {
  try {
    const target = sessionStorage.getItem(GOOGLE_LOGIN_REDIRECT_KEY);
    return target?.startsWith("/") && !target.startsWith("//") ? target : null;
  } catch {
    return null;
  }
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.65 5.94c4.47-4.14 7.12-10.23 7.12-17.59Z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" />
      <path fill="#34A853" d="M24 48c6.47 0 11.91-2.13 15.88-5.86l-7.65-5.94c-2.13 1.43-4.85 2.3-8.23 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}
