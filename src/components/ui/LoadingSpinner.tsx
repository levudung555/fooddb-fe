import { Loader2 } from "lucide-react";

export interface LoadingSpinnerProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-4 w-4",
  md: "h-7 w-7",
  lg: "h-10 w-10",
};

export function LoadingSpinner({
  label = "Đang tải dữ liệu...",
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-2.5 py-8 text-secondary ${className}`}
    >
      <Loader2
        className={`animate-spin text-primary ${SIZE_MAP[size]}`}
        aria-hidden="true"
      />
      {label ? <span className="text-sm font-medium">{label}</span> : null}
    </div>
  );
}
