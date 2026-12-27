import axios from "axios";
import type { ApiResponse } from "@/types/api.types";

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: "Dữ liệu đầu vào không hợp lệ.",
  401: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu yêu cầu.",
  409: "Xung đột dữ liệu nghiệp vụ.",
  413: "Tệp tải lên vượt quá dung lượng cho phép (tối đa 5 MB).",
  415: "Định dạng dữ liệu hoặc hình ảnh không được hỗ trợ.",
  500: "Hệ thống đang gặp sự cố, vui lòng thử lại sau.",
  503: "Dịch vụ lưu trữ hoặc phụ thuộc hiện chưa sẵn sàng.",
};

/**
 * Lấy thông báo lỗi tiếng Việt an toàn từ lỗi Axios hoặc Error thông thường.
 */
export function getErrorMessage(
  error: unknown,
  fallbackMessage = "Đã xảy ra lỗi không mong muốn.",
): string {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    if (!error.response) {
      return "Không kết nối được tới máy chủ. Vui lòng kiểm tra Backend hoặc mạng.";
    }

    const serverMessage = error.response.data?.message;

    if (typeof serverMessage === "string" && serverMessage.trim().length > 0) {
      return serverMessage;
    }

    const status = error.response.status;

    if (STATUS_FALLBACK_MESSAGES[status]) {
      return STATUS_FALLBACK_MESSAGES[status];
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallbackMessage;
}

/**
 * Kiểm tra mã trạng thái HTTP từ lỗi Axios.
 */
export function getHttpStatus(error: unknown): number | null {
  if (axios.isAxiosError(error)) {
    return error.response?.status ?? null;
  }

  return null;
}

/**
 * Kiểm tra lỗi mất kết nối tới máy chủ Backend.
 */
export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}
