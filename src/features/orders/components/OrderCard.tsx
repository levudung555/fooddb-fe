import type { ReactNode } from "react";
import { Clock3 } from "lucide-react";
import { FoodImage } from "@/components/common/FoodImage";
import { OrderStatusBadge } from "@/components/common/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/common/PaymentStatusBadge";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDate";
import type { Order } from "../types/order.types";

interface OrderCardProps {
  order: Order;
  showCustomer?: boolean;
  children: ReactNode;
}

export function OrderCard({ order, showCustomer, children }: OrderCardProps) {
  const items = order.orderItems ?? [];
  const first = items[0];
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-black/[.07] bg-white p-4 shadow-card transition hover:shadow-soft sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Đơn hàng #{order.id}</h2>
        <OrderStatusBadge status={order.orderStatus} />
      </div>
      <div className="my-4 flex flex-1 items-center gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-background sm:h-24 sm:w-24">
          <FoodImage src={first?.menu?.imageUrl} alt={first?.menu?.name ?? "Món trong đơn"} />
        </div>
        <div className="min-w-0 space-y-1.5 text-sm">
          {showCustomer && (
            <div>
              <p className="truncate font-bold">{order.user?.name || "Khách hàng"}</p>
              <p className="truncate text-xs text-secondary">{order.user?.email}</p>
            </div>
          )}
          <p className="flex flex-wrap items-center gap-1.5 text-xs text-secondary">
            <Clock3 size={14} aria-hidden="true" /> {formatDateTime(order.orderDate)}
          </p>
          {items.length > 0 && (
            <p className="line-clamp-2 font-medium">
              {items.map((item) => `${item.quantity} × ${item.menu?.name || `Món #${item.menuId}`}`).join(", ")}
            </p>
          )}
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
        <span className="text-lg font-extrabold">{formatCurrency(order.totalAmount)}</span>
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      </div>
    </article>
  );
}
