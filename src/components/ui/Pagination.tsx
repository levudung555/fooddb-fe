import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalElements?: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  totalElements,
  onPageChange,
  isLoading = false,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers: number[] = [];
  const startPage = Math.max(0, currentPage - 2);
  const endPage = Math.min(totalPages - 1, currentPage + 2);

  for (let index = startPage; index <= endPage; index += 1) {
    pageNumbers.push(index);
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 pt-2 xl:flex-row">
      <p className="text-sm text-secondary">
        Trang <span className="font-semibold text-ink">{currentPage + 1}</span> /{" "}
        <span className="font-semibold text-ink">{totalPages}</span>
        {typeof totalElements === "number" ? (
          <span> ({totalElements} mục)</span>
        ) : null}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 0 || isLoading}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Trang trước"
          leftIcon={<ChevronLeft className="h-4 w-4" />}
        >
          Trước
        </Button>

        {pageNumbers.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            disabled={isLoading}
            onClick={() => onPageChange(pageNumber)}
            aria-current={pageNumber === currentPage ? "page" : undefined}
            className={`h-9 min-w-[2.25rem] rounded-lg px-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              pageNumber === currentPage
                ? "bg-primary text-white"
                : "border border-border bg-surface text-ink hover:bg-background"
            }`}
          >
            {pageNumber + 1}
          </button>
        ))}

        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages - 1 || isLoading}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Trang sau"
          rightIcon={<ChevronRight className="h-4 w-4" />}
        >
          Sau
        </Button>
      </div>
    </div>
  );
}
