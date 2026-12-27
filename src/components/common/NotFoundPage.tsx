import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-soft">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-primary">
          404 • Không tìm thấy
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">
          Trang không tồn tại
        </h1>
        <p className="mt-2 text-sm text-secondary">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/">
            <Button variant="primary">Về trang chủ</Button>
          </Link>
          <Link to="/menu">
            <Button variant="outline">Khám phá thực đơn</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
