import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ForbiddenPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-soft">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-error">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-error">
          403 • Không đủ quyền
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">
          Không có quyền truy cập
        </h1>
        <p className="mt-2 text-sm text-secondary">
          Tài khoản của bạn không có quyền truy cập khu vực này. Vui lòng quay
          lại trang phù hợp.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/">
            <Button variant="primary">Về trang chủ</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
