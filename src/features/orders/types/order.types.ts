import type { User } from "@/features/auth/types/auth.types";
import type { Menu } from "@/features/menu/types/menu.types";
import type { OrderStatus, PaymentStatus } from "@/types/api.types";

export interface OrderItem {
  id: number;
  quantity: number;
  menuId: number;
  menu?: Menu;
  pricePerUnit: number;
  subtotal: number;
}

export interface Order {
  id: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  user?: User;
  orderItems: OrderItem[];
}

export interface AdminOrdersParams {
  page: number;
  size: number;
  orderStatus?: OrderStatus;
}

export interface UpdateOrderStatusRequest {
  id: number;
  orderStatus: OrderStatus;
}

export interface MockPaymentRequest {
  orderId: number;
  success: boolean;
}

export interface PaymentResult {
  orderId: number;
  transactionId: string;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentId: number;
}
