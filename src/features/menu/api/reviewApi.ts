import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type { MenuReview, ReviewPayload } from "../types/menu.types";

export const reviewApi = {
  async getForMenu(menuId: number) {
    const response = await axiosClient.get<ApiResponse<MenuReview[]>>(
      `/reviews/menu-item/${menuId}`,
      { skipErrorToast: true },
    );
    return response.data;
  },

  async getAverageRating(menuId: number) {
    const response = await axiosClient.get<ApiResponse<number>>(
      `/reviews/menu-item/rating/${menuId}`,
      { skipErrorToast: true },
    );
    return response.data;
  },

  async create(payload: ReviewPayload) {
    const response = await axiosClient.post<ApiResponse<MenuReview>>(
      "/reviews",
      payload,
    );
    return response.data;
  },
};
