import { Badge, type BadgeColor } from "@/components/ui/Badge";
import { ORDER_STATUS_META } from "@/config/statusMeta";
import type { OrderStatus } from "@/types/api.types";

export interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({
  status,
  className = "",
}: OrderStatusBadgeProps) {
  const meta = ORDER_STATUS_META[status] ?? {
    label: status,
    color: "neutral" as BadgeColor,
  };

  return (
    <Badge color={meta.color} className={className}>
      {meta.label}
    </Badge>
  );
}
