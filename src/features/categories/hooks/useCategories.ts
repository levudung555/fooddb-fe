import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { categoryApi } from "../api/categoryApi";
import type { CategoryPayload } from "../types/category.types";

export const categoryQueryKeys = {
  all: ["categories"] as const,
  detail: (id: number) => ["categories", id] as const,
};

export function useCategoriesQuery() {
  return useQuery({
    queryKey: categoryQueryKeys.all,
    queryFn: async () => {
      const result = await categoryApi.getAllCategories();
      return result.data ?? [];
    },
    retry: false,
  });
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: CategoryPayload) =>
      categoryApi.createCategory(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all });
      toast.success(response.message || "Thêm danh mục thành công");
    },
  });
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: CategoryPayload) =>
      categoryApi.updateCategory(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all });
      toast.success(response.message || "Cập nhật danh mục thành công");
    },
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (id: number) => categoryApi.deleteCategory(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all });
      toast.success(response.message || "Xóa danh mục thành công");
    },
  });
}
