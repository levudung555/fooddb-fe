import { Link } from "react-router-dom";
import { ClipboardList, ChevronRight } from "lucide-react";
import { OrderCard } from "../components/OrderCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { useMyOrdersQuery } from "../hooks/useOrders";

export function OrdersPage() {
  const ordersQuery = useMyOrdersQuery();

  if (ordersQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingSpinner label="Đang tải lịch sử đơn hàng..." />
      </div>
    );
  }

  if (ordersQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          message={getErrorMessage(
            ordersQuery.error,
            "Không thể tải danh sách đơn hàng của bạn.",
          )}
          onRetry={() => ordersQuery.refetch()}
        />
      </div>
    );
  }

  const orders = ordersQuery.data ?? [];

  return (
    <div className="page-width pt-10">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Đơn hàng của tôi
        </h1>
        <p className="mt-1 text-sm text-secondary">
          Theo dõi lịch sử đặt món và trạng thái xử lý từng đơn hàng.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-7 w-7" aria-hidden="true" />}
          title="Chưa có đơn hàng"
          description="Bạn chưa đặt đơn hàng nào. Hãy khám phá thực đơn và đặt món ngay."
          action={
            <Link to="/menu" className="action-link">
              Khám phá thực đơn
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order}>
              <Link
                to={`/orders/${order.id}`}
                className="inline-flex items-center gap-1 rounded-xl bg-primary-soft px-4 py-2.5 text-sm font-semibold text-[#b44416] hover:bg-orange-100"
              >
                Xem chi tiết <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </OrderCard>
          ))}
        </div>
      )}
    </div>
  );
}
