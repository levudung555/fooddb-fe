import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type { Category, CategoryPayload } from "../types/category.types";

export const categoryApi = {
  async getAllCategories() {
    const response = await axiosClient.get<ApiResponse<Category[]>>(
      "/categories",
      { skipErrorToast: true },
    );
    return response.data;
  },

  async getCategoryById(id: number) {
    const response = await axiosClient.get<ApiResponse<Category>>(
      `/categories/${id}`,
      { skipErrorToast: true },
    );
    return response.data;
  },

  async createCategory(payload: CategoryPayload) {
    const response = await axiosClient.post<ApiResponse<Category>>(
      "/categories",
      payload,
    );
    return response.data;
  },

  async updateCategory(payload: CategoryPayload) {
    const response = await axiosClient.put<ApiResponse<Category>>(
      "/categories",
      payload,
    );
    return response.data;
  },

  async deleteCategory(id: number) {
    const response = await axiosClient.delete<ApiResponse<void>>(
      `/categories/${id}`,
    );
    return response.data;
  },
};
