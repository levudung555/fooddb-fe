import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  ShoppingCart,
  User as UserIcon,
} from "lucide-react";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { FoodImage } from "@/components/common/FoodImage";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useCartQuery } from "@/features/cart/hooks/useCart";
import { useAccountQuery } from "@/features/users/hooks/useUsers";
import { hasUserRole } from "@/stores/authStore";
import { formatCurrency } from "@/utils/formatCurrency";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { useCheckoutMutation } from "../hooks/useOrders";

export function CheckoutPage() {
  const accountQuery = useAccountQuery();
  const cartQuery = useCartQuery();
  const checkoutMutation = useCheckoutMutation();

  if (accountQuery.isLoading || cartQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingSpinner label="Đang tải thông tin đặt hàng..." />
      </div>
    );
  }

  if (accountQuery.isError || cartQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          message={getErrorMessage(
            accountQuery.error ?? cartQuery.error,
            "Không thể tải thông tin đặt hàng.",
          )}
          onRetry={() => {
            accountQuery.refetch();
            cartQuery.refetch();
          }}
        />
      </div>
    );
  }

  const account = accountQuery.data;
  const cart = cartQuery.data;
  const cartItems = cart?.cartItems ?? [];

  if (!cart || cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShoppingCart className="h-7 w-7" aria-hidden="true" />}
          title="Chưa có món ăn nào để đặt hàng"
          description="Giỏ hàng của bạn đang trống. Hãy chọn món ăn trước khi thanh toán."
          action={
            <Link to="/menu">
              <Button variant="primary">Khám phá thực đơn</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const hasAddress = Boolean(account?.address && account.address.trim().length > 0);
  const canCheckoutAsUser = hasUserRole(account ?? null);
  const canSubmitOrder = hasAddress && canCheckoutAsUser;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại giỏ hàng
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Xác nhận đặt hàng
        </h1>
        <p className="mt-1 text-sm text-secondary">
          Kiểm tra thông tin giao hàng và danh sách món ăn trước khi tạo đơn.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Thông tin nhận hàng từ hồ sơ tài khoản */}
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-ink">
                Thông tin người nhận
              </h2>
              <Link
                to="/profile"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Cập nhật hồ sơ
              </Link>
            </div>

            {!hasAddress ? (
              <div
                role="alert"
                className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <div>
                  <p className="font-bold">Chưa có địa chỉ giao hàng</p>
                  <p className="mt-1">
                    Vui lòng cập nhật địa chỉ trong trang hồ sơ cá nhân trước
                    khi xác nhận đặt đơn.
                  </p>
                </div>
              </div>
            ) : null}

            {!canCheckoutAsUser ? (
              <div
                role="alert"
                className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-error"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    Tài khoản này chưa có quyền đặt hàng
                  </p>
                  <p className="mt-1">
                    Vui lòng đăng nhập bằng tài khoản khách hàng.
                  </p>
                </div>
              </div>
            ) : null}

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <UserIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-secondary">Khách hàng</dt>
                  <dd className="font-semibold text-ink">
                    {account?.name || "Chưa có thông tin"}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-secondary">Số điện thoại</dt>
                  <dd className="font-semibold text-ink">
                    {account?.phoneNumber || "Chưa cập nhật"}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-secondary">Địa chỉ giao hàng</dt>
                  <dd className="font-semibold text-ink">
                    {account?.address || "Chưa cập nhật địa chỉ"}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          <EndpointNotice
            title="Thanh toán qua VNPay chưa khả dụng"
            description="Bạn vẫn có thể đặt món. Đơn hàng mới sẽ ở trạng thái chờ thanh toán."
          />
        </div>

        {/* Cột phải: chi tiết món & nút xác nhận */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <h2 className="text-lg font-bold text-ink">
              Danh sách món ({cart.quantity})
            </h2>

            <div className="mt-4 max-h-80 divide-y divide-border overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                    <FoodImage src={item.menu.imageUrl} alt={item.menu.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">
                      {item.menu.name}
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

            <div className="mt-5 space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between text-base">
                <span className="font-bold text-ink">Tổng thanh toán</span>
                <span className="text-xl font-extrabold text-primary">
                  {formatCurrency(cart.totalAmount)}
                </span>
              </div>
            </div>

            {checkoutMutation.isError ? (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-error"
              >
                {getErrorMessage(
                  checkoutMutation.error,
                  "Đặt hàng không thành công.",
                )}
              </div>
            ) : null}

            <div className="mt-6">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!canSubmitOrder}
                isLoading={checkoutMutation.isPending}
                leftIcon={<CheckCircle2 className="h-5 w-5" />}
                onClick={() => checkoutMutation.mutate()}
              >
                Xác nhận đặt hàng
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
