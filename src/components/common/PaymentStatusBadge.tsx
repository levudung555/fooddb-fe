import { Badge, type BadgeColor } from "@/components/ui/Badge";
import { PAYMENT_STATUS_META } from "@/config/statusMeta";
import type { PaymentStatus } from "@/types/api.types";

export interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export function PaymentStatusBadge({
  status,
  className = "",
}: PaymentStatusBadgeProps) {
  const meta = PAYMENT_STATUS_META[status] ?? {
    label: status,
    color: "neutral" as BadgeColor,
  };

  return (
    <Badge color={meta.color} className={className}>
      {meta.label}
    </Badge>
  );
}
