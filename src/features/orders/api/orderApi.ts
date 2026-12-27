import axiosClient from "@/services/axiosClient";
import type { ApiResponse, PageResponse } from "@/types/api.types";
import type {
  AdminOrdersParams,
  Order,
  OrderItem,
  UpdateOrderStatusRequest,
} from "../types/order.types";

export const orderApi = {
  async checkout() {
    const response = await axiosClient.post<ApiResponse<Order>>(
      "/orders/checkout",
    );
    return response.data;
  },

  async getMyOrders() {
    const response = await axiosClient.get<ApiResponse<Order[]>>(
      "/orders/my-orders",
    );
    return response.data;
  },

  async getOrderById(id: number) {
    const response = await axiosClient.get<ApiResponse<Order>>(
      `/orders/${id}`,
    );
    return response.data;
  },

  async getOrderItemById(id: number) {
    const response = await axiosClient.get<ApiResponse<OrderItem>>(
      `/orders/order-item/${id}`,
    );
    return response.data;
  },

  async getAllOrders(params: AdminOrdersParams) {
    const queryParams: Record<string, string | number> = {
      page: params.page,
      size: params.size,
    };

    if (params.orderStatus) {
      queryParams.orderStatus = params.orderStatus;
    }

    const response = await axiosClient.get<ApiResponse<PageResponse<Order>>>(
      "/orders/all",
      { params: queryParams },
    );
    return response.data;
  },

  async updateOrderStatus(payload: UpdateOrderStatusRequest) {
    const response = await axiosClient.put<ApiResponse<Order>>(
      "/orders/update",
      payload,
    );
    return response.data;
  },

  async countUniqueCustomers() {
    const response = await axiosClient.get<ApiResponse<number>>(
      "/orders/unique-customers",
    );
    return response.data;
  },
};
