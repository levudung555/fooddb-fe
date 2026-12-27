import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { roleApi } from "../api/roleApi";
import type { CreateRolePayload, UpdateRolePayload } from "../types/role.types";

export const roleQueryKeys = {
  all: ["roles"] as const,
};

export function useRolesQuery() {
  return useQuery({
    queryKey: roleQueryKeys.all,
    queryFn: async () => {
      const result = await roleApi.getAllRoles();
      return result.data ?? [];
    },
  });
}

export function useCreateRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: CreateRolePayload) => roleApi.createRole(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      toast.success(response.message || "Thêm vai trò thành công");
    },
  });
}

export function useUpdateRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: UpdateRolePayload) => roleApi.updateRole(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      toast.success(response.message || "Cập nhật vai trò thành công");
    },
  });
}

export function useDeleteRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (id: number) => roleApi.deleteRole(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      toast.success(response.message || "Xóa vai trò thành công");
    },
  });
}
