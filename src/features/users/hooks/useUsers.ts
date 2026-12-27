import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/authStore";
import { userApi } from "../api/userApi";
import type { UpdateProfilePayload } from "../types/user.types";

export const userQueryKeys = {
  account: ["users", "account"] as const,
  all: ["users", "all"] as const,
};

export function useAccountQuery(enabled = true) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: userQueryKeys.account,
    queryFn: async () => {
      const result = await userApi.getAccount();
      return result.data ?? null;
    },
    enabled: enabled && isAuthenticated,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  return useMutation({
    retry: false,
    mutationFn: (payload: UpdateProfilePayload) =>
      userApi.updateProfile(payload),
    onSuccess: (response, variables) => {
      const updatedUser = response.data;

      if (variables.email) {
        // Đổi email làm JWT cũ mất hiệu lực ở Backend nên cần đăng nhập lại.
        logout();
        queryClient.clear();
        toast.success(
          response.message ||
            "Đã cập nhật email. Vui lòng đăng nhập lại bằng email mới.",
        );
        navigate("/login", { replace: true });
        return;
      }

      if (updatedUser) {
        setUser(updatedUser);
      }

      queryClient.invalidateQueries({ queryKey: userQueryKeys.account });
      toast.success(response.message || "Cập nhật hồ sơ thành công");
    },
  });
}

export function useDeactivateAccountMutation() {
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  return useMutation({
    retry: false,
    mutationFn: () => userApi.deactivateAccount(),
    onSuccess: (response) => {
      logout();
      queryClient.clear();
      toast.success(response.message || "Vô hiệu hóa tài khoản thành công");
      navigate("/login", { replace: true });
    },
  });
}

export function useAllUsersQuery() {
  return useQuery({
    queryKey: userQueryKeys.all,
    queryFn: async () => {
      const result = await userApi.getAllUsers();
      return result.data ?? [];
    },
  });
}
