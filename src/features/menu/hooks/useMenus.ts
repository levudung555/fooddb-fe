import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { menuApi } from "../api/menuApi";
import type {
  MenuFilterParams,
  MenuMutationPayload,
} from "../types/menu.types";

export const menuQueryKeys = {
  all: ["menus"] as const,
  list: (params?: MenuFilterParams) => ["menus", "list", params ?? {}] as const,
  detail: (id: number) => ["menus", "detail", id] as const,
};

export function useMenusQuery(params?: MenuFilterParams) {
  return useQuery({
    queryKey: menuQueryKeys.list(params),
    queryFn: async () => {
      const result = await menuApi.getMenus(params);
      return result.data ?? [];
    },
    retry: false,
  });
}

export function useMenuDetailQuery(id: number) {
  return useQuery({
    queryKey: menuQueryKeys.detail(id),
    queryFn: async () => {
      const result = await menuApi.getMenuById(id);
      return result.data ?? null;
    },
    enabled: Number.isFinite(id) && id > 0,
    retry: false,
  });
}

export function useCreateMenuMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: MenuMutationPayload) => menuApi.createMenu(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: menuQueryKeys.all });
      toast.success(response.message || "Thêm món ăn thành công");
    },
  });
}

export function useUploadMenuImageMutation() {
  return useMutation({
    retry: false,
    mutationFn: async (imageFile: File) => {
      const response = await menuApi.uploadMenuImage(imageFile);
      if (!response.data) {
        throw new Error("Máy chủ chưa trả về đường dẫn ảnh.");
      }
      return response;
    },
    onSuccess: (response) => {
      toast.success(response.message || "Tải ảnh món ăn thành công");
    },
  });
}

export function useUpdateMenuMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: MenuMutationPayload;
    }) => menuApi.updateMenu(id, payload),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: menuQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: menuQueryKeys.detail(variables.id),
      });
      toast.success(response.message || "Cập nhật món ăn thành công");
    },
  });
}

export function useDeleteMenuMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (id: number) => menuApi.deleteMenu(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: menuQueryKeys.all });
      toast.success(response.message || "Xóa món ăn thành công");
    },
  });
}
