/**
 * Định dạng chuỗi ngày giờ ISO từ Spring Boot sang định dạng dd/MM/yyyy HH:mm.
 */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return "Chưa có thông tin";
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Chưa có thông tin";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
}

/**
 * Định dạng ngắn gọn chỉ ngày tháng năm (dd/MM/yyyy).
 */
export function formatDateOnly(value: string | null | undefined): string {
  if (!value) {
    return "Chưa có thông tin";
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Chưa có thông tin";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}
