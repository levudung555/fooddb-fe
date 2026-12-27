import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type {
  Menu,
  MenuFilterParams,
  MenuMutationPayload,
} from "../types/menu.types";

export const menuApi = {
  async getMenus(params?: MenuFilterParams) {
    const queryParams: Record<string, string | number> = {};

    if (params?.categoryId) {
      queryParams.categoryId = params.categoryId;
    }
    if (params?.search && params.search.trim().length > 0) {
      queryParams.search = params.search.trim();
    }

    const response = await axiosClient.get<ApiResponse<Menu[]>>("/menu", {
      params: queryParams,
      skipErrorToast: true,
    });
    return response.data;
  },

  async getMenuById(id: number) {
    const response = await axiosClient.get<ApiResponse<Menu>>(`/menu/${id}`, {
      skipErrorToast: true,
    });
    return response.data;
  },

  async uploadMenuImage(imageFile: File) {
    const formData = new FormData();
    formData.append("imageFile", imageFile);
    const response = await axiosClient.post<ApiResponse<string>>(
      "/menu/image",
      formData,
    );
    return response.data;
  },

  async createMenu(payload: MenuMutationPayload) {
    const response = await axiosClient.post<ApiResponse<Menu>>(
      "/menu",
      { ...payload, name: payload.name.trim() },
    );
    return response.data;
  },

  async updateMenu(id: number, payload: MenuMutationPayload) {
    const response = await axiosClient.put<ApiResponse<Menu>>(
      `/menu/${id}`,
      { ...payload, name: payload.name.trim() },
    );
    return response.data;
  },

  async deleteMenu(id: number) {
    const response = await axiosClient.delete<ApiResponse<void>>(
      `/menu/${id}`,
    );
    return response.data;
  },
};
