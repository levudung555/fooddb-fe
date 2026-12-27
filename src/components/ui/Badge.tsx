import type { ReactNode } from "react";

export type BadgeColor =
  | "neutral"
  | "orange"
  | "blue"
  | "purple"
  | "green"
  | "red"
  | "amber";

export interface BadgeProps {
  color?: BadgeColor;
  children: ReactNode;
  className?: string;
}

const COLOR_CLASSES: Record<BadgeColor, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  orange: "bg-orange-50 text-orange-700 border-orange-200",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
  green: "bg-green-50 text-success border-green-200",
  red: "bg-red-50 text-error border-red-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
};

export function Badge({
  color = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        COLOR_CLASSES[color],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
