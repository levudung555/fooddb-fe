import { describe, expect, it } from "vitest";
import { AxiosError, AxiosHeaders } from "axios";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDate";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { getAllowedNextOrderStatuses } from "@/features/orders/hooks/useOrders";

describe("formatCurrency", () => {
  it("định dạng số tiền sang VNĐ", () => {
    const formatted = formatCurrency(45000);
    expect(formatted).toContain("45.000");
  });

  it("trả về 0 ₫ khi giá trị rỗng hoặc không hợp lệ", () => {
    expect(formatCurrency(null)).toBe("0 ₫");
    expect(formatCurrency(undefined)).toBe("0 ₫");
    expect(formatCurrency("invalid")).toBe("0 ₫");
  });
});

describe("formatDateTime", () => {
  it("định dạng chuỗi ISO từ Backend", () => {
    const formatted = formatDateTime("2026-12-20T14:30:00");
    expect(formatted).toContain("20/12/2026");
  });

  it("xử lý chuỗi rỗng an toàn", () => {
    expect(formatDateTime(null)).toBe("Chưa có thông tin");
    expect(formatDateTime("not-a-date")).toBe("Chưa có thông tin");
  });
});

describe("getErrorMessage", () => {
  it("ưu tiên message trả về từ Response<T> của Backend", () => {
    const headers = new AxiosHeaders();
    const error = new AxiosError(
      "Conflict",
      "ERR_BAD_REQUEST",
      undefined,
      undefined,
      {
        status: 409,
        statusText: "Conflict",
        headers,
        config: { headers },
        data: { statusCode: 409, message: "Email đã tồn tại" },
      },
    );

    expect(getErrorMessage(error)).toBe("Email đã tồn tại");
  });

  it("hiển thị thông báo mất kết nối khi không có response", () => {
    const error = new AxiosError("Network Error", "ERR_NETWORK");
    expect(getErrorMessage(error)).toContain("Không kết nối được tới máy chủ");
  });
});

describe("getAllowedNextOrderStatuses", () => {
  it("trả về đúng trạng thái chuyển tiếp hợp lệ theo Backend", () => {
    expect(getAllowedNextOrderStatuses("INITIALIZED")).toEqual([
      "CONFIRMED",
      "CANCELLED",
    ]);
    expect(getAllowedNextOrderStatuses("CONFIRMED")).toEqual([
      "ON_THE_WAY",
      "CANCELLED",
    ]);
    expect(getAllowedNextOrderStatuses("ON_THE_WAY")).toEqual(["DELIVERED"]);
    expect(getAllowedNextOrderStatuses("DELIVERED")).toEqual([]);
    expect(getAllowedNextOrderStatuses("CANCELLED")).toEqual([]);
    expect(getAllowedNextOrderStatuses("FAILED")).toEqual([]);
  });
});
