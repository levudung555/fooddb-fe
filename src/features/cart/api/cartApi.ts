import axios from "axios";
import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type { AddCartItemRequest, Cart } from "../types/cart.types";

const EMPTY_CART: Cart = {
  id: 0,
  cartItems: [],
  quantity: 0,
  totalAmount: 0,
};

export const cartApi = {
  async getCart(): Promise<ApiResponse<Cart>> {
    try {
      const response = await axiosClient.get<ApiResponse<Cart>>("/cart", {
        skipErrorToast: true,
      });
      return response.data;
    } catch (error) {
      // Backend trả 404 khi người dùng chưa có bản ghi giỏ hàng trong database.
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return {
          statusCode: 200,
          message: "Giỏ hàng trống",
          data: EMPTY_CART,
        };
      }
      throw error;
    }
  },

  async addItemToCart(payload: AddCartItemRequest) {
    const response = await axiosClient.post<ApiResponse<void>>(
      "/cart/items",
      payload,
    );
    return response.data;
  },

  async incrementItemQuantity(menuId: number) {
    const response = await axiosClient.put<ApiResponse<void>>(
      `/cart/items/increment/${menuId}`,
    );
    return response.data;
  },

  async decrementItemQuantity(menuId: number) {
    const response = await axiosClient.put<ApiResponse<void>>(
      `/cart/items/decrement/${menuId}`,
    );
    return response.data;
  },

  async removeItem(cartItemId: number) {
    const response = await axiosClient.delete<ApiResponse<void>>(
      `/cart/items/${cartItemId}`,
    );
    return response.data;
  },

  async clearCart() {
    const response = await axiosClient.delete<ApiResponse<void>>("/cart");
    return response.data;
  },
};
