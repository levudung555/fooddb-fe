import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { FoodImage } from "@/components/common/FoodImage";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useAddToCartMutation } from "@/features/cart/hooks/useCart";
import { useCategoriesQuery } from "@/features/categories/hooks/useCategories";
import { useAuthStore } from "@/stores/authStore";
import { formatCurrency } from "@/utils/formatCurrency";
import { getHttpStatus } from "@/utils/getErrorMessage";
import { MenuCard } from "../components/MenuCard";
import { MenuReviewSection } from "../components/MenuReviewSection";
import { useMenuDetailQuery, useMenusQuery } from "../hooks/useMenus";

export function MenuDetailPage() {
  const { id } = useParams();
  const menuId = Number(id);
  const navigate = useNavigate();
  const location = useLocation();
  const [quantity, setQuantity] = useState(1);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const menuQuery = useMenuDetailQuery(menuId);
  const categoriesQuery = useCategoriesQuery();
  const addToCartMutation = useAddToCartMutation();

  const menu = menuQuery.data;
  const relatedMenusQuery = useMenusQuery(
    menu?.categoryId ? { categoryId: menu.categoryId } : undefined,
  );

  if (menuQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingSpinner label="Đang tải chi tiết món ăn..." />
      </div>
    );
  }

  if (menuQuery.isError || !menu) {
    const isNotFound = getHttpStatus(menuQuery.error) === 404;

    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/menu"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại thực đơn
        </Link>

        <EndpointNotice
          title={
            isNotFound
              ? "Món ăn này hiện chưa khả dụng"
              : "Không thể tải thông tin món ăn"
          }
          description="Bạn có thể thử lại hoặc quay về thực đơn để chọn món khác."
          onRetry={() => menuQuery.refetch()}
        />
      </div>
    );
  }

  const categories = categoriesQuery.data ?? [];
  const categoryName = categories.find(
    (category) => category.id === menu.categoryId,
  )?.name;
  const relatedItems = (relatedMenusQuery.data ?? [])
    .filter((candidate) => candidate.id !== menu.id)
    .slice(0, 4);
  const estimatedSubtotal = Number(menu.price) * quantity;

  function handleAddToCart() {
    if (!menu) {
      return;
    }

    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    addToCartMutation.mutate({
      menuId: menu.id,
      quantity,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/menu"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại thực đơn
      </Link>

      {/* Chi tiết món ăn */}
      <div className="grid gap-8 rounded-2xl border border-border bg-surface p-6 shadow-card lg:grid-cols-12 lg:p-8">
        <div className="lg:col-span-6">
          <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-background">
            <FoodImage src={menu.imageUrl} alt={menu.name} />
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-6">
          <div className="space-y-4">
            {categoryName ? (
              <Badge color="orange">{categoryName}</Badge>
            ) : null}

            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
              {menu.name}
            </h1>

            <p className="text-2xl font-extrabold text-primary">
              {formatCurrency(menu.price)}
            </p>

            <p className="text-sm leading-relaxed text-secondary sm:text-base">
              {menu.description || "Chưa có mô tả chi tiết cho món ăn này."}
            </p>
          </div>

          <div className="mt-8 space-y-5 border-t border-border pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                  Số lượng
                </p>
                <div className="mt-2 inline-flex items-center rounded-xl border border-border bg-background p-1">
                  <button
                    type="button"
                    aria-label="Giảm số lượng"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[2.5rem] text-center text-sm font-bold text-ink">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Tăng số lượng"
                    onClick={() => setQuantity((prev) => prev + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                  Thành tiền tạm tính
                </p>
                <p className="mt-1 text-xl font-extrabold text-ink">
                  {formatCurrency(estimatedSubtotal)}
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<ShoppingBag className="h-5 w-5" />}
              isLoading={addToCartMutation.isPending}
              onClick={handleAddToCart}
            >
              Thêm vào giỏ hàng
            </Button>
          </div>
        </div>
      </div>

      <ScrollReveal>
        <MenuReviewSection menuId={menu.id} />
      </ScrollReveal>

      {/* Món cùng danh mục */}
      {relatedItems.length > 0 ? (
        <ScrollReveal delayMs={80}>
          <section className="mt-12">
            <h2 className="mb-5 text-xl font-extrabold text-ink">
              Món cùng danh mục
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {relatedItems.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  categoryName={categoryName}
                />
              ))}
            </div>
          </section>
        </ScrollReveal>
      ) : null}
    </div>
  );
}
