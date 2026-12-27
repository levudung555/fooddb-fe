import { Info, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface EndpointNoticeProps {
  title: string;
  description: string;
  onRetry?: () => void;
}

/**
 * Thông báo rõ ràng khi một endpoint Backend chưa được triển khai hoặc tạm thời không khả dụng.
 */
export function EndpointNotice({
  title,
  description,
  onRetry,
}: EndpointNoticeProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-white p-5 shadow-card sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-hover">
          <Info className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-ink">{title}</h3>
          <p className="mt-1 text-sm text-secondary">{description}</p>
        </div>
      </div>

      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={onRetry}
          className="shrink-0"
        >
          Thử lại
        </Button>
      ) : null}
    </div>
  );
}
