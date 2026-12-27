import { Link } from "react-router-dom";
import {
  ClipboardList,
  FolderKanban,
  UserCheck,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { OrderStatusBadge } from "@/components/common/OrderStatusBadge";
import { ORDER_STATUS_META } from "@/config/statusMeta";
import { PaymentStatusBadge } from "@/components/common/PaymentStatusBadge";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCategoriesQuery } from "@/features/categories/hooks/useCategories";
import { useMenusQuery } from "@/features/menu/hooks/useMenus";
import {
  useAdminOrdersQuery,
  useUniqueCustomersQuery,
} from "@/features/orders/hooks/useOrders";
import type { Order } from "@/features/orders/types/order.types";
import { useAllUsersQuery } from "@/features/users/hooks/useUsers";
import type { OrderStatus } from "@/types/api.types";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDate";
import { getErrorMessage, getHttpStatus } from "@/utils/getErrorMessage";

const STATUS_CHART_ORDER: OrderStatus[] = [
  "INITIALIZED",
  "CONFIRMED",
  "ON_THE_WAY",
  "DELIVERED",
  "CANCELLED",
  "FAILED",
];

export function AdminDashboardPage() {
  const categoriesQuery = useCategoriesQuery();
  const menusQuery = useMenusQuery();
  const usersQuery = useAllUsersQuery();
  const ordersQuery = useAdminOrdersQuery({ page: 0, size: 10 });
  const uniqueCustomersQuery = useUniqueCustomersQuery();

  const recentOrders = ordersQuery.data?.content ?? [];
  const totalOrders = ordersQuery.data?.totalElements ?? 0;

  const isCategoryMissing =
    categoriesQuery.isError && getHttpStatus(categoriesQuery.error) === 404;
  const isMenuMissing =
    menusQuery.isError && getHttpStatus(menusQuery.error) === 404;

  // Thống kê phân bổ trạng thái dựa hoàn toàn trên dữ liệu đơn hàng thật vừa tải.
  const statusChartData = STATUS_CHART_ORDER.map((status) => ({
    status: ORDER_STATUS_META[status].label,
    count: recentOrders.filter((order) => order.orderStatus === status).length,
  }));

  const recentOrderColumns: DataTableColumn<Order>[] = [
    {
      key: "id",
      header: "Mã đơn",
      render: (order) => (
        <span className="font-bold text-ink">#{order.id}</span>
      ),
    },
    {
      key: "customer",
      header: "Khách hàng",
      render: (order) => (
        <div>
          <p className="font-semibold text-ink">
            {order.user?.name || "Khách hàng"}
          </p>
          <p className="text-xs text-secondary">{order.user?.email || ""}</p>
        </div>
      ),
    },
    {
      key: "date",
      header: "Ngày đặt",
      render: (order) => (
        <span className="text-secondary">
          {formatDateTime(order.orderDate)}
        </span>
      ),
    },
    {
      key: "total",
      header: "Tổng tiền",
      render: (order) => (
        <span className="font-bold text-primary">
          {formatCurrency(order.totalAmount)}
        </span>
      ),
    },
    {
      key: "orderStatus",
      header: "Trạng thái đơn",
      render: (order) => <OrderStatusBadge status={order.orderStatus} />,
    },
    {
      key: "paymentStatus",
      header: "Thanh toán",
      render: (order) => <PaymentStatusBadge status={order.paymentStatus} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Tổng quan cửa hàng</h1>
        <p className="mt-1 text-sm text-secondary">
          Theo dõi thực đơn, khách hàng và các đơn mới nhất.
        </p>
      </div>

      {isCategoryMissing || isMenuMissing ? (
        <EndpointNotice
          title="Một số dữ liệu chưa khả dụng"
          description="Chưa thể tải đầy đủ danh mục và thực đơn. Các chỉ số còn lại vẫn được cập nhật."
          onRetry={() => {
            if (isCategoryMissing) void categoriesQuery.refetch();
            if (isMenuMissing) void menusQuery.refetch();
          }}
        />
      ) : null}

      {/* 5 thẻ thống kê từ API thật */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Tổng số danh mục"
          icon={FolderKanban}
          isLoading={categoriesQuery.isLoading}
          value={
            categoriesQuery.isError
              ? "Chưa khả dụng"
              : String(categoriesQuery.data?.length ?? 0)
          }
          to="/admin/categories"
        />

        <StatCard
          label="Tổng số món ăn"
          icon={UtensilsCrossed}
          isLoading={menusQuery.isLoading}
          value={
            menusQuery.isError
              ? "Chưa khả dụng"
              : String(menusQuery.data?.length ?? 0)
          }
          to="/admin/menu"
        />

        <StatCard
          label="Tổng số người dùng"
          icon={Users}
          isLoading={usersQuery.isLoading}
          value={
            usersQuery.isError
              ? "Lỗi tải"
              : String(usersQuery.data?.length ?? 0)
          }
          to="/admin/users"
        />

        <StatCard
          label="Tổng số đơn hàng"
          icon={ClipboardList}
          isLoading={ordersQuery.isLoading}
          value={ordersQuery.isError ? "Lỗi tải" : String(totalOrders)}
          to="/admin/orders"
        />

        <StatCard
          label="Khách đã đặt hàng"
          icon={UserCheck}
          isLoading={uniqueCustomersQuery.isLoading}
          value={
            uniqueCustomersQuery.isError
              ? "Lỗi tải"
              : String(uniqueCustomersQuery.data ?? 0)
          }
          to="/admin/orders"
        />
      </div>

      {/* Biểu đồ phân bổ trạng thái (chỉ hiển thị khi có đơn hàng thật) */}
      {!ordersQuery.isLoading && recentOrders.length > 0 ? (
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-ink">
                Phân bổ trạng thái đơn hàng
              </h2>
              <p className="text-xs text-secondary">
                Tính trên {recentOrders.length} đơn hàng gần nhất.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusChartData}
                margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="status"
                  tick={{ fontSize: 12, fill: "#64748B" }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                />
                <Tooltip />
                <Bar dataKey="count" name="Số đơn" fill="#FF6B35" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      ) : null}

      {/* Danh sách đơn hàng gần đây */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Đơn hàng gần đây</h2>
          <Link
            to="/admin/orders"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Xem tất cả đơn hàng
          </Link>
        </div>

        {ordersQuery.isError ? (
          <ErrorState
            message={getErrorMessage(
              ordersQuery.error,
              "Không thể tải danh sách đơn hàng gần đây.",
            )}
            onRetry={() => ordersQuery.refetch()}
          />
        ) : (
          <DataTable
            columns={recentOrderColumns}
            data={recentOrders}
            rowKey={(order) => order.id}
            isLoading={ordersQuery.isLoading}
            emptyTitle="Chưa có đơn hàng nào"
            emptyDescription="Hệ thống chưa ghi nhận đơn hàng nào."
          />
        )}
      </section>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  isLoading: boolean;
  icon: typeof Users;
  to: string;
}

function StatCard({
  label,
  value,
  isLoading,
  icon: Icon,
  to,
}: StatCardProps) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-slate-100 bg-surface p-3 sm:p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-secondary">
          {label}
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-white">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3">
        {isLoading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <p className="text-2xl font-extrabold tracking-tight text-ink">{value}</p>
        )}
      </div>
    </Link>
  );
}
