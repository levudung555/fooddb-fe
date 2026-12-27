import { useMutation } from "@tanstack/react-query";
import { recommendationApi } from "../api/recommendationApi";
import type { RecommendationRequest } from "../types/menu.types";

export function useRecommendationMutation() {
  return useMutation({
    retry: false,
    mutationFn: (payload: RecommendationRequest) =>
      recommendationApi.recommend(payload),
  });
}
