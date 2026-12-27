import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { FoodImage } from "@/components/common/FoodImage";
import { Button } from "@/components/ui/Button";
import { useAddToCartMutation } from "@/features/cart/hooks/useCart";
import { useAuthStore } from "@/stores/authStore";
import { formatCurrency } from "@/utils/formatCurrency";
import type { Menu } from "../types/menu.types";

export interface MenuCardProps {
  item: Menu;
  categoryName?: string;
}

export function MenuCard({ item, categoryName }: MenuCardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const addToCartMutation = useAddToCartMutation();

  function handleAddToCart() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    addToCartMutation.mutate({
      menuId: item.id,
      quantity: 1,
    });
  }

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-black/[.07] bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/25 hover:shadow-soft">
      <Link to={`/menu/${item.id}`} className="flex flex-1 flex-col">
        <div className="aspect-[4/3] w-full overflow-hidden bg-background">
          <FoodImage
            src={item.imageUrl}
            alt=""
            className="transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </div>
        <div className="px-3 pt-3 sm:px-5 sm:pt-4">
          {categoryName && <p className="mb-1 text-xs font-medium text-secondary">{categoryName}</p>}
          <h3 className="text-sm font-bold leading-snug transition-colors duration-200 group-hover:text-primary-hover sm:text-lg">{item.name}</h3>
          {item.description && <p className="mt-1.5 hidden text-sm leading-relaxed text-secondary sm:line-clamp-2">{item.description}</p>}
        </div>
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-1 px-3 pb-3 pt-2 sm:px-5 sm:pb-5 sm:pt-3">
        <span className="text-sm font-extrabold tracking-tight sm:text-lg">{formatCurrency(item.price)}</span>
        <Button
          variant="primary"
          size="sm"
          aria-label={`Thêm ${item.name} vào giỏ hàng`}
          isLoading={addToCartMutation.isPending}
          onClick={handleAddToCart}
          className="!h-10 !w-10 !rounded-xl !px-0 transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          {!addToCartMutation.isPending && <Plus size={20} className="transition-transform duration-200 group-hover:rotate-90" aria-hidden="true" />}
        </Button>
      </div>
    </article>
  );
}
