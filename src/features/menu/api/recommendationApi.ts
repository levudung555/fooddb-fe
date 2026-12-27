import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type { Menu, RecommendationRequest } from "../types/menu.types";

export const recommendationApi = {
  async recommend(payload: RecommendationRequest) {
    const response = await axiosClient.post<ApiResponse<Menu[]>>(
      "/menu/recommendations",
      payload,
    );
    return response.data;
  },
};
