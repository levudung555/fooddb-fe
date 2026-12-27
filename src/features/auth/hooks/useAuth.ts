import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authApi } from "../api/authApi";
import type { LoginRequest, RegisterRequest } from "../types/auth.types";
import { hasAdminRole, useAuthStore } from "@/stores/authStore";

export function useAuthActions() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const loginToStore = useAuthStore((state) => state.login);
  const logoutFromStore = useAuthStore((state) => state.logout);

  const loginMutation = useMutation({
    retry: false,
    mutationFn: (credentials: LoginRequest) => loginToStore(credentials),
    onSuccess: (loggedInUser) => {
      queryClient.clear();
      toast.success("Đăng nhập thành công");

      if (hasAdminRole(loggedInUser)) {
        navigate("/admin", { replace: true });
      }
    },
  });

  const registerMutation = useMutation({
    retry: false,
    mutationFn: (payload: RegisterRequest) => authApi.register(payload),
    onSuccess: () => {
      toast.success("Đăng ký tài khoản thành công. Vui lòng đăng nhập.");
      navigate("/login", { replace: true });
    },
  });

  function logout() {
    logoutFromStore();
    queryClient.clear();
    toast.success("Đã đăng xuất khỏi tài khoản");
    navigate("/", { replace: true });
  }

  return {
    loginMutation,
    registerMutation,
    logout,
  };
}

export function useGoogleLoginExchange() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    retry: false,
    mutationFn: async () => {
      const response = await authApi.exchangeGoogleLogin();
      const loginData = response.data;
      if (!loginData?.token || !loginData.user) {
        throw new Error("Phản hồi đăng nhập Google không hợp lệ.");
      }
      return loginData;
    },
    onSuccess: (loginData) => {
      setSession(loginData.token, loginData.user);
      queryClient.clear();
      toast.success("Đăng nhập Google thành công");
    },
  });
}
