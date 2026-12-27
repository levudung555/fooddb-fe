import { useState } from "react";
import { Utensils } from "lucide-react";

export interface FoodImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

/**
 * Hiển thị hình ảnh món ăn theo tỷ lệ đồng nhất, có fallback khi món chưa có ảnh.
 */
export function FoodImage({ src, alt, className = "" }: FoodImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-primary-soft/60 text-primary ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="h-9 w-9 opacity-80" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
