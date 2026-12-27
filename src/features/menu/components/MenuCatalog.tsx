import { ArrowRight } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { EmptyState } from "@/components/ui/EmptyState";
import { MenuCardSkeleton } from "@/components/ui/Skeleton";
import { useCategoriesQuery } from "@/features/categories/hooks/useCategories";
import { useDebounce } from "@/hooks/useDebounce";
import { useMenusQuery } from "../hooks/useMenus";
import { MenuCard } from "./MenuCard";
import { MenuFilter } from "./MenuFilter";

export function MenuCatalog({ preview = false }: { preview?: boolean }) {
  const [params, setParams] = useSearchParams();
  const search = preview ? "" : params.get("search") ?? "";
  const categoryId = Number(params.get("categoryId"));
  const selectedCategoryId = !preview && Number.isSafeInteger(categoryId) && categoryId > 0
    ? categoryId
    : undefined;
  const keyword = useDebounce(search.trim());
  const categories = useCategoriesQuery();
  const menus = useMenusQuery({ categoryId: selectedCategoryId, search: keyword || undefined });
  const sort = preview ? "" : params.get("sort") ?? "";
  const items = preview ? menus.data?.slice(0, 8) : menus.data?.slice();
  if (sort === "asc" || sort === "desc") {
    const direction = sort === "asc" ? 1 : -1;
    items?.sort((first, second) => direction * (first.price - second.price));
  }
  const names = new Map(categories.data?.map((category) => [category.id, category.name]));
  const bothUnavailable = categories.isError && menus.isError;
  const grid = "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4";

  function changeFilter(key: string, value?: string) {
    const next = new URLSearchParams(params);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }

  function retryUnavailable() {
    if (categories.isError) void categories.refetch();
    if (menus.isError) void menus.refetch();
  }

  return (
    <section className="page-width space-y-6 pt-9 sm:pt-11">
      {preview ? (
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[22px] font-extrabold sm:text-3xl">Thực đơn của bếp</h2>
          <Link to="/menu" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-hover hover:underline">
            Xem tất cả <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <h1 className="text-3xl font-extrabold sm:text-4xl">Khám phá thực đơn</h1>
      )}

      {preview ? (
        categories.isLoading ? (
          <p role="status" className="text-sm text-secondary">Đang tải danh mục...</p>
        ) : names.size > 0 && (
          <nav aria-label="Danh mục món ăn" className="flex flex-wrap gap-2">
            {categories.data?.map((category) => (
              <Link
                key={category.id}
                to={`/menu?categoryId=${category.id}`}
                className="rounded-xl bg-background px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-soft hover:text-primary-hover hover:shadow-sm"
              >
                {category.name}
              </Link>
            ))}
          </nav>
        )
      ) : (
        <MenuFilter
          sort={sort}
          onSortChange={(value) => changeFilter("sort", value)}
          search={search}
          onSearchChange={(value) => changeFilter("search", value)}
          selectedCategoryId={selectedCategoryId}
          onCategoryChange={(id) => changeFilter("categoryId", id?.toString())}
          onClear={() => setParams({}, { replace: true })}
          categories={categories.data ?? []}
          isCategoriesLoading={categories.isLoading}
        />
      )}

      {categories.isSuccess && names.size === 0 && (
        <p className="text-sm text-secondary">Chưa có danh mục món ăn.</p>
      )}

      {(categories.isError || menus.isError) && (
        <EndpointNotice
          title={bothUnavailable ? "Thực đơn và danh mục tạm thời chưa khả dụng"
            : menus.isError ? "Chưa thể tải thực đơn" : "Chưa thể tải danh mục"}
          description={menus.isError
            ? "Bếp Ngon chưa tải được danh sách món. Bạn vui lòng thử lại sau ít phút."
            : "Bạn vẫn có thể tìm món theo tên trong thực đơn."}
          onRetry={retryUnavailable}
        />
      )}

      {menus.isLoading ? (
        <div className={grid} role="status" aria-label="Đang tải thực đơn">
          {Array.from({ length: preview ? 4 : 8 }, (_, index) => <MenuCardSkeleton key={index} />)}
        </div>
      ) : items?.length ? (
        <div className={grid}>
          {items.map((item, index) => (
            <div
              key={item.id}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
            >
              <MenuCard item={item} categoryName={names.get(item.categoryId)} />
            </div>
          ))}
        </div>
      ) : !menus.isError && (
        <EmptyState
          title={keyword || selectedCategoryId ? "Không tìm thấy món ăn phù hợp" : "Thực đơn đang trống"}
          description={keyword || selectedCategoryId ? "Thử một từ khóa khác hoặc xóa bộ lọc." : "Bạn vui lòng quay lại sau."}
        />
      )}
    </section>
  );
}
