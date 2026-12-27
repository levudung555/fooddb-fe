import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  ReceiptText,
  Trash2,
} from "lucide-react";
import { FoodImage } from "@/components/common/FoodImage";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { formatCurrency } from "@/utils/formatCurrency";
import { getErrorMessage } from "@/utils/getErrorMessage";
import {
  useCartQuery,
  useClearCartMutation,
  useDecrementCartItemMutation,
  useIncrementCartItemMutation,
  useRemoveCartItemMutation,
} from "../hooks/useCart";

export function CartPage() {
  const navigate = useNavigate();
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  const cartQuery = useCartQuery();
  const incrementMutation = useIncrementCartItemMutation();
  const decrementMutation = useDecrementCartItemMutation();
  const removeMutation = useRemoveCartItemMutation();
  const clearCartMutation = useClearCartMutation();

  const isMutating =
    incrementMutation.isPending ||
    decrementMutation.isPending ||
    removeMutation.isPending ||
    clearCartMutation.isPending;

  if (cartQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingSpinner label="Đang tải giỏ hàng..." />
      </div>
    );
  }

  if (cartQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          message={getErrorMessage(
            cartQuery.error,
            "Không thể tải dữ liệu giỏ hàng.",
          )}
          onRetry={() => cartQuery.refetch()}
        />
      </div>
    );
  }

  const cart = cartQuery.data;
  const cartItems = cart?.cartItems ?? [];

  if (!cart || cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShoppingCart className="h-7 w-7" aria-hidden="true" />}
          title="Giỏ hàng của bạn đang trống"
          description="Hãy chọn những món ăn yêu thích từ thực đơn để bắt đầu đặt hàng."
          action={
            <Link to="/menu" className="action-link">
              Khám phá thực đơn <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-width pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            Giỏ hàng của bạn
          </h1>
          <p className="mt-1 text-sm text-secondary">
            {cart.quantity} phần ăn trong giỏ hàng
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<Trash2 className="h-4 w-4 text-error" />}
          disabled={isMutating}
          onClick={() => setIsClearConfirmOpen(true)}
          className="text-error hover:border-red-300 hover:bg-red-50"
        >
          Làm trống giỏ hàng
        </Button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Cột trái: danh sách món trong giỏ */}
        <div className="divide-y divide-border/70 rounded-2xl border border-border bg-white px-4 shadow-card sm:px-6 lg:col-span-8">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[72px_minmax(0,1fr)] items-start gap-3 py-5 sm:flex sm:items-center sm:gap-5"
            >
              <Link
                to={`/menu/${item.menu.id}`}
                className="aspect-square w-full shrink-0 overflow-hidden rounded-xl border border-border/60 bg-background sm:w-28"
              >
                <FoodImage src={item.menu.imageUrl} alt={item.menu.name} />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/menu/${item.menu.id}`}
                  className="text-base font-bold text-ink hover:text-primary"
                >
                  {item.menu.name}
                </Link>
                <p className="mt-1 text-sm text-secondary">
                  Đơn giá: {formatCurrency(item.pricePerUnit)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-1 sm:gap-3">
                  {/* Tăng/giảm dùng menuId theo API Backend */}
                  <div className="inline-flex items-center rounded-xl border border-border bg-background p-0.5">
                    <button
                      type="button"
                      disabled={isMutating}
                      aria-label={`Giảm số lượng ${item.menu.name}`}
                      onClick={() => decrementMutation.mutate(item.menu.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[2.25rem] text-center text-sm font-bold text-ink">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isMutating}
                      aria-label={`Tăng số lượng ${item.menu.name}`}
                      onClick={() => incrementMutation.mutate(item.menu.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Xóa dòng món dùng cartItemId theo API Backend */}
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => removeMutation.mutate(item.id)}
                    aria-label={`Xóa ${item.menu.name} khỏi giỏ hàng`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-error transition-colors hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Xóa món</span>
                  </button>
                </div>
              </div>

              <div className="col-span-2 flex items-center justify-between sm:block sm:text-right">
                <span className="text-xs text-secondary sm:block">
                  Thành tiền
                </span>
                <span className="text-base font-extrabold text-primary">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Cột phải: tóm tắt đơn hàng */}
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-2xl border border-primary/20 bg-white p-5 shadow-soft xl:p-6">
            <h2 className="flex items-center gap-2.5 text-lg font-bold">
              <ReceiptText className="text-primary" size={22} aria-hidden="true" /> Tóm tắt đơn hàng
            </h2>

            <dl className="mt-5 space-y-3 border-b border-dashed border-border pb-5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-secondary">Tổng số lượng món</dt>
                <dd className="font-semibold text-ink">{cart.quantity}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-secondary">Tổng tiền hàng</dt>
                <dd className="font-semibold text-ink">
                  {formatCurrency(cart.totalAmount)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-base font-bold text-ink">Tổng cộng</span>
              <span className="text-xl font-extrabold text-primary">
                {formatCurrency(cart.totalAmount)}
              </span>
            </div>

            <div className="mt-6 space-y-3">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={isMutating}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate("/checkout")}
              >
                Tiếp tục đặt hàng
              </Button>
              <Link to="/menu" className="block rounded-xl py-2 text-center text-sm font-semibold hover:bg-background hover:text-primary-hover">
                Chọn thêm món
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={isClearConfirmOpen}
        onClose={() => setIsClearConfirmOpen(false)}
        onConfirm={() => {
          clearCartMutation.mutate(undefined, {
            onSuccess: () => setIsClearConfirmOpen(false),
          });
        }}
        isLoading={clearCartMutation.isPending}
        title="Làm trống giỏ hàng"
        message="Bạn có chắc chắn muốn xóa toàn bộ món ăn hiện có trong giỏ hàng?"
        confirmLabel="Xóa tất cả"
      />
    </div>
  );
}
