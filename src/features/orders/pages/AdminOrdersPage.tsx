import { useState } from "react";
import { Eye, RefreshCw, UserCheck } from "lucide-react";
import { FoodImage } from "@/components/common/FoodImage";
import { OrderStatusBadge } from "@/components/common/OrderStatusBadge";
import { ORDER_STATUS_META } from "@/config/statusMeta";
import { PaymentStatusBadge } from "@/components/common/PaymentStatusBadge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { OrderCard } from "../components/OrderCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import type { OrderStatus } from "@/types/api.types";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDate";
import { getErrorMessage } from "@/utils/getErrorMessage";
import {
  getAllowedNextOrderStatuses,
  useAdminOrdersQuery,
  useOrderDetailQuery,
  useUniqueCustomersQuery,
  useUpdateOrderStatusMutation,
} from "../hooks/useOrders";
import type { Order } from "../types/order.types";

const ORDER_STATUS_FILTERS: { label: string; value: "" | OrderStatus }[] = [
  { label: "Tất cả", value: "" },
  { label: "Chờ xác nhận", value: "INITIALIZED" },
  { label: "Đã xác nhận", value: "CONFIRMED" },
  { label: "Đang giao hàng", value: "ON_THE_WAY" },
  { label: "Đã giao hàng", value: "DELIVERED" },
  { label: "Đã hủy", value: "CANCELLED" },
  { label: "Thất bại", value: "FAILED" },
];

export function AdminOrdersPage() {
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<"" | OrderStatus>("");
  const [detailOrderId, setDetailOrderId] = useState<number | null>(null);
  const [statusModalOrder, setStatusModalOrder] = useState<Order | null>(null);
  const [selectedNextStatus, setSelectedNextStatus] = useState<string>("");

  const ordersQuery = useAdminOrdersQuery({
    page,
    size: 10,
    orderStatus: statusFilter || undefined,
  });
  const uniqueCustomersQuery = useUniqueCustomersQuery();
  const orderDetailQuery = useOrderDetailQuery(detailOrderId ?? 0);
  const updateStatusMutation = useUpdateOrderStatusMutation();

  function handleFilterChange(nextStatus: "" | OrderStatus) {
    setStatusFilter(nextStatus);
    setPage(0);
  }

  function openStatusModal(order: Order) {
    const allowed = getAllowedNextOrderStatuses(order.orderStatus);
    setStatusModalOrder(order);
    setSelectedNextStatus(allowed[0] ?? "");
  }

  async function handleConfirmStatusUpdate() {
    if (!statusModalOrder || !selectedNextStatus) {
      return;
    }

    try {
      await updateStatusMutation.mutateAsync({
        id: statusModalOrder.id,
        orderStatus: selectedNextStatus as OrderStatus,
      });
      setStatusModalOrder(null);
    } catch {
      // Lỗi được hiển thị qua thông báo.
    }
  }

  const pageData = ordersQuery.data;
  const orders = pageData?.content ?? [];

  const allowedTransitions = statusModalOrder
    ? getAllowedNextOrderStatuses(statusModalOrder.orderStatus)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Quản lý đơn hàng</h1>
          <p className="mt-1 text-sm text-secondary">
            {pageData ? `${pageData.totalElements} đơn hàng` : "Theo dõi và cập nhật trạng thái đơn hàng."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-surface px-4 py-2.5 shadow-card">
          <UserCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          <div className="text-sm">
            <span className="text-secondary">Khách đã đặt đơn: </span>
            {uniqueCustomersQuery.isError ? (
              <button type="button" className="font-semibold text-primary-hover" onClick={() => uniqueCustomersQuery.refetch()}>
                Thử lại
              </button>
            ) : (
              <span className="font-extrabold text-ink">
                {uniqueCustomersQuery.isLoading ? "..." : (uniqueCustomersQuery.data ?? "—")}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bộ lọc trạng thái */}
      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-border/70 bg-white p-2 shadow-card">
        {ORDER_STATUS_FILTERS.map((filterOption) => {
          const isSelected = statusFilter === filterOption.value;
          return (
            <button
              key={filterOption.value || "ALL"}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleFilterChange(filterOption.value)}
              className={`grow rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                isSelected
                  ? "bg-primary-soft text-[#b44416]"
                  : "text-secondary hover:bg-slate-50 hover:text-ink"
              }`}
            >
              {filterOption.label}
            </button>
          );
        })}
      </div>

      {ordersQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            ordersQuery.error,
            "Không thể tải danh sách đơn hàng.",
          )}
          onRetry={() => ordersQuery.refetch()}
        />
      ) : (
        <>
          {ordersQuery.isLoading ? (
            <LoadingSpinner label="Đang tải đơn hàng..." />
          ) : orders.length === 0 ? (
            <EmptyState title="Không có đơn hàng nào" description="Chưa có đơn hàng phù hợp với bộ lọc hiện tại." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 min-[1130px]:grid-cols-2">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} showCustomer>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Eye size={15} aria-hidden="true" />}
                    onClick={() => setDetailOrderId(order.id)}
                  >
                    Chi tiết
                  </Button>
                  {getAllowedNextOrderStatuses(order.orderStatus).length > 0 && (
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<RefreshCw size={15} aria-hidden="true" />}
                      onClick={() => openStatusModal(order)}
                    >
                      Cập nhật
                    </Button>
                  )}
                </OrderCard>
              ))}
            </div>
          )}

          {pageData ? (
            <Pagination
              currentPage={pageData.number}
              totalPages={pageData.totalPages}
              totalElements={pageData.totalElements}
              onPageChange={setPage}
              isLoading={ordersQuery.isFetching}
            />
          ) : null}
        </>
      )}

      {/* Modal xem chi tiết đơn hàng */}
      <Modal
        isOpen={detailOrderId !== null}
        onClose={() => setDetailOrderId(null)}
        title={`Chi tiết đơn hàng #${detailOrderId ?? ""}`}
        size="lg"
      >
        {orderDetailQuery.isLoading ? (
          <LoadingSpinner label="Đang tải chi tiết đơn hàng..." />
        ) : orderDetailQuery.isError || !orderDetailQuery.data ? (
          <ErrorState
            message={getErrorMessage(
              orderDetailQuery.error,
              "Không thể tải chi tiết đơn hàng.",
            )}
            onRetry={() => orderDetailQuery.refetch()}
          />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 rounded-xl bg-background p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-secondary">Khách hàng</p>
                <p className="font-bold text-ink">
                  {orderDetailQuery.data.user?.name || "Khách hàng"}
                </p>
                <p className="text-xs text-secondary">
                  {orderDetailQuery.data.user?.email}
                </p>
                <p className="text-xs text-secondary">
                  {orderDetailQuery.data.user?.phoneNumber}
                </p>
                <p className="mt-1 text-xs text-secondary">
                  {orderDetailQuery.data.user?.address}
                </p>
              </div>

              <div className="space-y-2 sm:text-right">
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <OrderStatusBadge
                    status={orderDetailQuery.data.orderStatus}
                  />
                  <PaymentStatusBadge
                    status={orderDetailQuery.data.paymentStatus}
                  />
                </div>
                <p className="text-xs text-secondary">
                  Ngày đặt: {formatDateTime(orderDetailQuery.data.orderDate)}
                </p>
                <p className="text-lg font-extrabold text-primary">
                  {formatCurrency(orderDetailQuery.data.totalAmount)}
                </p>
              </div>
            </div>

            <div className="divide-y divide-border">
              {orderDetailQuery.data.orderItems?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                    <FoodImage
                      src={item.menu?.imageUrl}
                      alt={item.menu?.name || `Món #${item.menuId}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">
                      {item.menu?.name || `Món #${item.menuId}`}
                    </p>
                    <p className="text-xs text-secondary">
                      {item.quantity} x {formatCurrency(item.pricePerUnit)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-ink">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal cập nhật trạng thái đơn hàng */}
      <Modal
        isOpen={statusModalOrder !== null}
        onClose={() => setStatusModalOrder(null)}
        title={`Cập nhật đơn hàng #${statusModalOrder?.id ?? ""}`}
        size="sm"
      >
        {statusModalOrder ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-background p-3.5 text-sm">
              <p className="text-xs text-secondary">Trạng thái hiện tại</p>
              <div className="mt-1.5">
                <OrderStatusBadge status={statusModalOrder.orderStatus} />
              </div>
            </div>

            {updateStatusMutation.isError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-error"
              >
                {getErrorMessage(
                  updateStatusMutation.error,
                  "Không thể cập nhật trạng thái.",
                )}
              </div>
            ) : null}

            <Select
              label="Chuyển sang trạng thái mới"
              value={selectedNextStatus}
              onChange={(event) => setSelectedNextStatus(event.target.value)}
              options={allowedTransitions.map((status) => ({
                label: ORDER_STATUS_META[status].label,
                value: status,
              }))}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setStatusModalOrder(null)}
              >
                Hủy
              </Button>
              <Button
                variant="primary"
                disabled={!selectedNextStatus}
                isLoading={updateStatusMutation.isPending}
                onClick={handleConfirmStatusUpdate}
              >
                Xác nhận cập nhật
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
