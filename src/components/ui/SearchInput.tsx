import { Search, X } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
}

export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Tìm kiếm...",
  className = "",
  "aria-label": ariaLabel = "Tìm kiếm",
  ...rest
}: SearchInputProps) {
  function handleClear() {
    onChange("");
    onClear?.();
  }

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-secondary"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-9 text-sm text-ink transition-colors placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        {...rest}
      />
      {value.length > 0 ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa từ khóa tìm kiếm"
          className="absolute right-2.5 rounded-md p-1 text-secondary transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
