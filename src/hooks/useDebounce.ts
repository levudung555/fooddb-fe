import { useEffect, useState } from "react";
import { APP_CONFIG } from "@/config/constants";

/**
 * Trì hoãn cập nhật giá trị tìm kiếm để giảm số lần gọi API.
 */
export function useDebounce<T>(
  value: T,
  delayMs = APP_CONFIG.searchDebounceMs,
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
