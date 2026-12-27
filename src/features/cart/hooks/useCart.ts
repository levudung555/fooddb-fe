import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/authStore";
import { cartApi } from "../api/cartApi";
import type { AddCartItemRequest } from "../types/cart.types";

export const cartQueryKeys = {
  cart: ["cart"] as const,
};

export function useCartQuery() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: cartQueryKeys.cart,
    queryFn: async () => {
      const result = await cartApi.getCart();
      return (
        result.data ?? {
          id: 0,
          cartItems: [],
          quantity: 0,
          totalAmount: 0,
        }
      );
    },
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useAddToCartMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: AddCartItemRequest) =>
      cartApi.addItemToCart(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: cartQueryKeys.cart });
      toast.success(response.message || "Đã thêm món vào giỏ hàng");
    },
  });
}

export function useIncrementCartItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (menuId: number) => cartApi.incrementItemQuantity(menuId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cartQueryKeys.cart });
    },
  });
}

export function useDecrementCartItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (menuId: number) => cartApi.decrementItemQuantity(menuId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cartQueryKeys.cart });
    },
  });
}

export function useRemoveCartItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (cartItemId: number) => cartApi.removeItem(cartItemId),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: cartQueryKeys.cart });
      toast.success(response.message || "Đã xóa món khỏi giỏ hàng");
    },
  });
}

export function useClearCartMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: () => cartApi.clearCart(),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: cartQueryKeys.cart });
      toast.success(response.message || "Đã làm trống giỏ hàng");
    },
  });
}
