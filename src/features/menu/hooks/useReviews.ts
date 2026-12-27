import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { reviewApi } from "../api/reviewApi";
import type { ReviewPayload } from "../types/menu.types";

const reviewKeys = {
  list: (menuId: number) => ["reviews", menuId] as const,
  rating: (menuId: number) => ["reviews", "rating", menuId] as const,
};

export function useMenuReviewsQuery(menuId: number) {
  const reviews = useQuery({
    queryKey: reviewKeys.list(menuId),
    queryFn: async () => (await reviewApi.getForMenu(menuId)).data ?? [],
    enabled: Number.isSafeInteger(menuId) && menuId > 0,
    retry: false,
  });
  const rating = useQuery({
    queryKey: reviewKeys.rating(menuId),
    queryFn: async () => (await reviewApi.getAverageRating(menuId)).data ?? 0,
    enabled: Number.isSafeInteger(menuId) && menuId > 0,
    retry: false,
  });
  return { reviews, rating };
}

export function useCreateReviewMutation(menuId: number) {
  const client = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: (payload: ReviewPayload) => reviewApi.create(payload),
    onSuccess: (result) => {
      void client.invalidateQueries({ queryKey: reviewKeys.list(menuId) });
      void client.invalidateQueries({ queryKey: reviewKeys.rating(menuId) });
      toast.success(result.message || "Đã gửi đánh giá");
    },
  });
}
