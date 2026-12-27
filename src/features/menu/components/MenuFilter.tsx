import { Select } from "@/components/ui/Select";
import { SearchInput } from "@/components/ui/SearchInput";
import type { Category } from "@/features/categories/types/category.types";

export interface MenuFilterProps {
  sort: string;
  onSortChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  selectedCategoryId?: number;
  onCategoryChange: (categoryId?: number) => void;
  onClear: () => void;
  categories: Category[];
  isCategoriesLoading?: boolean;
}

export function MenuFilter({
  sort,
  onSortChange,
  search,
  onSearchChange,
  selectedCategoryId,
  onCategoryChange,
  onClear,
  categories,
  isCategoriesLoading = false,
}: MenuFilterProps) {
  const hasFilters = Boolean(selectedCategoryId || search || sort);
  const showCategories = categories.length > 0 || isCategoriesLoading;

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-3 shadow-card sm:space-y-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
        <SearchInput
          aria-label="Tìm theo tên món ăn"
          value={search}
          onChange={onSearchChange}
          placeholder="Tìm theo tên món ăn..."
          className="w-full min-w-0 sm:max-w-md"
        />
        {showCategories && (
          <div className="w-full min-w-0 sm:hidden">
            <Select
              aria-label="Danh mục món ăn"
              value={selectedCategoryId ?? ""}
              disabled={isCategoriesLoading}
              onChange={(event) => onCategoryChange(Number(event.target.value) || undefined)}
              options={[
                { value: "", label: isCategoriesLoading ? "Đang tải..." : "Tất cả món" },
                ...categories.map((category) => ({ value: category.id, label: category.name })),
              ]}
            />
          </div>
        )}
        <div className="min-w-[145px] flex-1 sm:ml-auto sm:w-44 sm:flex-none">
          <Select
            aria-label="Sắp xếp thực đơn"
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
            options={[
              { value: "", label: "Mặc định" },
              { value: "asc", label: "Giá tăng dần" },
              { value: "desc", label: "Giá giảm dần" },
            ]}
          />
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 py-2 text-left text-sm font-semibold text-primary-hover hover:underline"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>
      {showCategories && (
        <div className="hidden flex-wrap items-center gap-2 sm:flex" role="group" aria-label="Lọc theo danh mục món ăn">
          {isCategoriesLoading ? (
            <span className="text-sm text-secondary">Đang tải danh mục...</span>
          ) : (
            [{ id: undefined, name: "Tất cả" }, ...categories].map(({ id, name }) => (
              <button
                key={id ?? "all"}
                type="button"
                aria-pressed={selectedCategoryId === id}
                onClick={() => onCategoryChange(id)}
                className="rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:text-primary-hover aria-pressed:bg-primary aria-pressed:text-white lg:px-4"
              >
                {name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
