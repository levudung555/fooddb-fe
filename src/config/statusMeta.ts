import type { BadgeColor } from "@/components/ui/Badge";
import type { OrderStatus, PaymentStatus } from "@/types/api.types";

export interface StatusMeta {
  label: string;
  color: BadgeColor;
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  INITIALIZED: { label: "Chờ xác nhận", color: "orange" },
  CONFIRMED: { label: "Đã xác nhận", color: "blue" },
  ON_THE_WAY: { label: "Đang giao hàng", color: "purple" },
  DELIVERED: { label: "Đã giao hàng", color: "green" },
  CANCELLED: { label: "Đã hủy", color: "red" },
  FAILED: { label: "Thất bại", color: "red" },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusMeta> = {
  PENDING: { label: "Chờ thanh toán", color: "amber" },
  PROCESSING: { label: "Đang xử lý", color: "blue" },
  COMPLETED: { label: "Đã thanh toán", color: "green" },
  FAILED: { label: "Thanh toán thất bại", color: "red" },
  REFUNDED: { label: "Đã hoàn tiền", color: "neutral" },
};
