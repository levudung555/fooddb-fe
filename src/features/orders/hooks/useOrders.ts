import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { cartQueryKeys } from "@/features/cart/hooks/useCart";
import type { OrderStatus } from "@/types/api.types";
import { paymentApi } from "../api/paymentApi";
import { orderApi } from "../api/orderApi";
import type {
  AdminOrdersParams,
  MockPaymentRequest,
  UpdateOrderStatusRequest,
} from "../types/order.types";

export const orderQueryKeys = {
  all: ["orders"] as const,
  myOrders: ["orders", "my-orders"] as const,
  detail: (id: number) => ["orders", "detail", id] as const,
  orderItem: (id: number) => ["orders", "item", id] as const,
  adminList: (params: AdminOrdersParams) =>
    ["orders", "admin", params] as const,
  uniqueCustomers: ["orders", "unique-customers"] as const,
};

/**
 * Danh sách trạng thái chuyển tiếp hợp lệ theo OrderServiceImpl.canTransition ở Backend.
 */
export function getAllowedNextOrderStatuses(
  currentStatus: OrderStatus,
): OrderStatus[] {
  switch (currentStatus) {
    case "INITIALIZED":
      return ["CONFIRMED", "CANCELLED"];
    case "CONFIRMED":
      return ["ON_THE_WAY", "CANCELLED"];
    case "ON_THE_WAY":
      return ["DELIVERED"];
    case "DELIVERED":
    case "CANCELLED":
    case "FAILED":
    default:
      return [];
  }
}

export function useMyOrdersQuery(enabled = true) {
  return useQuery({
    queryKey: orderQueryKeys.myOrders,
    queryFn: async () => {
      const result = await orderApi.getMyOrders();
      return result.data ?? [];
    },
    enabled,
  });
}

export function useOrderDetailQuery(orderId: number) {
  return useQuery({
    queryKey: orderQueryKeys.detail(orderId),
    queryFn: async () => {
      const result = await orderApi.getOrderById(orderId);
      return result.data ?? null;
    },
    enabled: Number.isFinite(orderId) && orderId > 0,
  });
}

export function useOrderItemDetailQuery(orderItemId: number | null) {
  return useQuery({
    queryKey: orderQueryKeys.orderItem(orderItemId ?? 0),
    queryFn: async () => {
      if (!orderItemId) {
        return null;
      }
      const result = await orderApi.getOrderItemById(orderItemId);
      return result.data ?? null;
    },
    enabled: Boolean(orderItemId && orderItemId > 0),
  });
}

export function useCheckoutMutation() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    retry: false,
    mutationFn: () => orderApi.checkout(),
    onSuccess: (response) => {
      const createdOrder = response.data;
      queryClient.invalidateQueries({ queryKey: cartQueryKeys.cart });
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.myOrders });
      toast.success(response.message || "Đặt hàng thành công");

      if (createdOrder?.id) {
        navigate(`/orders/${createdOrder.id}`, { replace: true });
      } else {
        navigate("/orders", { replace: true });
      }
    },
  });
}

export function useAdminOrdersQuery(params: AdminOrdersParams) {
  return useQuery({
    queryKey: orderQueryKeys.adminList(params),
    queryFn: async () => {
      const result = await orderApi.getAllOrders(params);
      return result.data;
    },
  });
}

export function useUniqueCustomersQuery() {
  return useQuery({
    queryKey: orderQueryKeys.uniqueCustomers,
    queryFn: async () => {
      const result = await orderApi.countUniqueCustomers();
      return result.data ?? 0;
    },
  });
}

export function useUpdateOrderStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: UpdateOrderStatusRequest) =>
      orderApi.updateOrderStatus(payload),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: orderQueryKeys.detail(variables.id),
      });
      toast.success(
        response.message || "Cập nhật trạng thái đơn hàng thành công",
      );
    },
  });
}

export function useMockPaymentMutation(orderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: (payload: MockPaymentRequest) => paymentApi.simulate(payload),
    onSuccess: (response) => {
      void queryClient.invalidateQueries({
        queryKey: orderQueryKeys.detail(orderId),
      });
      void queryClient.invalidateQueries({ queryKey: orderQueryKeys.myOrders });
      toast.success(response.message || "Đã ghi nhận kết quả thanh toán mô phỏng");
    },
  });
}
