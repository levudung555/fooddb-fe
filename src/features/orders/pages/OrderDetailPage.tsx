import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { FoodImage } from "@/components/common/FoodImage";
import { OrderStatusBadge } from "@/components/common/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/common/PaymentStatusBadge";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Modal } from "@/components/ui/Modal";
import { MenuReviewSection } from "@/features/menu/components/MenuReviewSection";
import type { OrderStatus } from "@/types/api.types";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDate";
import { getErrorMessage } from "@/utils/getErrorMessage";
import {
  useMockPaymentMutation,
  useOrderDetailQuery,
  useOrderItemDetailQuery,
} from "../hooks/useOrders";

const ORDER_FLOW_STEPS: {
  status: OrderStatus;
  label: string;
  icon: typeof Clock;
}[] = [
  { status: "INITIALIZED", label: "Chờ xác nhận", icon: Clock },
  { status: "CONFIRMED", label: "Đã xác nhận", icon: Package },
  { status: "ON_THE_WAY", label: "Đang giao hàng", icon: Truck },
  { status: "DELIVERED", label: "Đã giao hàng", icon: CheckCircle2 },
];

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const [selectedOrderItemId, setSelectedOrderItemId] = useState<number | null>(
    null,
  );

  const orderQuery = useOrderDetailQuery(orderId);
  const orderItemQuery = useOrderItemDetailQuery(selectedOrderItemId);
  const paymentMutation = useMockPaymentMutation(orderId);

  if (orderQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingSpinner label="Đang tải chi tiết đơn hàng..." />
      </div>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/orders"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại đơn hàng của tôi
        </Link>

        <ErrorState
          message={getErrorMessage(
            orderQuery.error,
            "Không tìm thấy đơn hàng yêu cầu.",
          )}
          onRetry={() => orderQuery.refetch()}
        />
      </div>
    );
  }

  const order = orderQuery.data;
  const isTerminalError =
    order.orderStatus === "CANCELLED" || order.orderStatus === "FAILED";
  const currentStepIndex = ORDER_FLOW_STEPS.findIndex(
    (step) => step.status === order.orderStatus,
  );
  const canPay =
    order.paymentStatus === "PENDING" &&
    order.orderStatus !== "CANCELLED" &&
    order.orderStatus !== "FAILED";
  const paymentEndpointUnavailable =
    isAxiosError(paymentMutation.error) &&
    paymentMutation.error.response?.status === 404;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại đơn hàng của tôi
      </Link>

      {/* Header thông tin đơn */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-ink">
                Đơn hàng #{order.id}
              </h1>
              <OrderStatusBadge status={order.orderStatus} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <p className="mt-1.5 text-sm text-secondary">
              Thời điểm đặt hàng: {formatDateTime(order.orderDate)}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
              Tổng giá trị đơn hàng
            </p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {formatCurrency(order.totalAmount)}
            </p>
          </div>
        </div>

        {/* Trạng thái xử lý hiện tại */}
        <div className="mt-6 border-t border-border pt-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-secondary">
            Trạng thái xử lý đơn hàng
          </h2>

          {isTerminalError ? (
            <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-error">
              <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="font-semibold">
                {order.orderStatus === "CANCELLED"
                  ? "Đơn hàng này đã bị hủy."
                  : "Đơn hàng xử lý thất bại."}
              </span>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-4">
              {ORDER_FLOW_STEPS.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;

                return (
                  <div
                    key={step.status}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                      isCurrent
                        ? "border-primary bg-primary-soft/60"
                        : isCompleted
                          ? "border-green-200 bg-green-50/60"
                          : "border-border bg-background/40 opacity-60"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isCurrent
                          ? "bg-primary text-white"
                          : isCompleted
                            ? "bg-success text-white"
                            : "bg-slate-200 text-secondary"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-ink">{step.label}</p>
                      {isCurrent ? (
                        <p className="text-[11px] font-semibold text-primary">
                          Trạng thái hiện tại
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {canPay ? (
        <section className="mt-6 rounded-2xl border border-primary/20 bg-primary-soft/40 p-5 shadow-card">
          <div className="flex items-start gap-3">
            <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 className="font-bold text-ink">Thanh toán đơn hàng</h2>
              <p className="mt-1 text-sm text-secondary">
                Đây là thanh toán mô phỏng, không trừ tiền thật. Chọn kết quả để kiểm tra luồng thanh toán.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              disabled={paymentMutation.isPending}
              isLoading={paymentMutation.isPending}
              onClick={() => paymentMutation.mutate({ orderId, success: true })}
            >
              Mô phỏng thanh toán thành công
            </Button>
            <Button
              variant="outline"
              disabled={paymentMutation.isPending}
              onClick={() => paymentMutation.mutate({ orderId, success: false })}
            >
              Mô phỏng thanh toán thất bại
            </Button>
          </div>

          {paymentMutation.isError ? (
            paymentEndpointUnavailable ? (
              <div className="mt-4">
                <EndpointNotice
                  title="Backend chưa bật thanh toán mô phỏng"
                  description="Hãy chạy backend với profile mock-payment rồi thử lại."
                  onRetry={() => {
                    if (paymentMutation.variables) {
                      paymentMutation.mutate(paymentMutation.variables);
                    }
                  }}
                />
              </div>
            ) : (
              <p role="alert" className="mt-3 text-sm font-medium text-error">
                {getErrorMessage(paymentMutation.error, "Không thể xử lý thanh toán.")}
              </p>
            )
          ) : null}
        </section>
      ) : null}

      {/* Danh sách món trong đơn (dùng đơn giá snapshot tại thời điểm đặt hàng) */}
      <section className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink">Chi tiết món đã đặt</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-secondary">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Đơn giá được cố định tại thời điểm đặt hàng
          </span>
        </div>

        <div className="mt-4 divide-y divide-border">
          {order.orderItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                <FoodImage
                  src={item.menu?.imageUrl}
                  alt={item.menu?.name || `Món #${item.menuId}`}
                />
              </div>

              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setSelectedOrderItemId(item.id)}
                  className="text-left text-base font-bold text-ink transition-colors hover:text-primary"
                >
                  {item.menu?.name || `Món #${item.menuId}`}
                </button>
                <p className="mt-1 text-sm text-secondary">
                  Đơn giá lúc đặt:{" "}
                  <span className="font-semibold text-ink">
                    {formatCurrency(item.pricePerUnit)}
                  </span>{" "}
                  • Số lượng:{" "}
                  <span className="font-semibold text-ink">
                    {item.quantity}
                  </span>
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-secondary">Thành tiền</p>
                <p className="text-base font-extrabold text-primary">
                  {formatCurrency(item.subtotal)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
          <span className="text-base font-bold text-ink">Tổng cộng</span>
          <span className="text-xl font-extrabold text-primary">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>

        {order.orderStatus === "DELIVERED" && (
          <div className="mt-6 border-t border-border pt-2">
            <h2 className="mb-1 text-lg font-bold text-ink">Đánh giá món trong đơn</h2>
            <p className="text-sm text-secondary">Chia sẻ cảm nhận của bạn về từng món đã nhận.</p>
            {[...new Map(order.orderItems.map((item) => [item.menuId, item])).values()].map((item) => (
              <MenuReviewSection key={item.menuId} menuId={item.menuId} order={order} />
            ))}
          </div>
        )}
      </section>

      {/* Modal chi tiết dòng món qua GET /api/orders/order-item/{id} */}
      <Modal
        isOpen={selectedOrderItemId !== null}
        onClose={() => setSelectedOrderItemId(null)}
        title="Chi tiết dòng đơn hàng"
        size="sm"
      >
        {orderItemQuery.isLoading ? (
          <LoadingSpinner size="sm" label="Đang tải chi tiết món..." />
        ) : orderItemQuery.isError || !orderItemQuery.data ? (
          <ErrorState
            message={getErrorMessage(
              orderItemQuery.error,
              "Không thể tải chi tiết dòng đơn hàng.",
            )}
            onRetry={() => orderItemQuery.refetch()}
          />
        ) : (
          <div className="space-y-4">
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-border bg-background">
              <FoodImage
                src={orderItemQuery.data.menu?.imageUrl}
                alt={orderItemQuery.data.menu?.name || "Món ăn"}
              />
            </div>
            <div>
              <h3 className="text-lg font-bold text-ink">
                {orderItemQuery.data.menu?.name ||
                  `Món #${orderItemQuery.data.menuId}`}
              </h3>
              {orderItemQuery.data.menu?.description ? (
                <p className="mt-1 text-sm text-secondary">
                  {orderItemQuery.data.menu.description}
                </p>
              ) : null}
            </div>
            <dl className="space-y-2 rounded-xl bg-background p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-secondary">Số lượng</dt>
                <dd className="font-bold text-ink">
                  {orderItemQuery.data.quantity}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-secondary">Đơn giá tại lúc đặt</dt>
                <dd className="font-bold text-ink">
                  {formatCurrency(orderItemQuery.data.pricePerUnit)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <dt className="font-bold text-ink">Thành tiền</dt>
                <dd className="font-extrabold text-primary">
                  {formatCurrency(orderItemQuery.data.subtotal)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
}
