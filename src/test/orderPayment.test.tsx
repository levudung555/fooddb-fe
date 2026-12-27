import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { orderApi } from "@/features/orders/api/orderApi";
import { paymentApi } from "@/features/orders/api/paymentApi";
import { OrderDetailPage } from "@/features/orders/pages/OrderDetailPage";
import { useAuthStore } from "@/stores/authStore";

describe("Thanh toán tại trang chi tiết đơn hàng", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.getState().setSession("token-customer", {
      id: 5,
      name: "Khách hàng",
      email: "customer@example.com",
      isActive: true,
      roles: ["USER"],
    });
  });

  it("gọi API thanh toán mô phỏng cho đơn đang chờ thanh toán", async () => {
    const user = userEvent.setup();
    vi.spyOn(orderApi, "getOrderById").mockResolvedValue({
      statusCode: 200,
      message: "OK",
      data: {
        id: 37,
        orderDate: "2026-12-27T10:00:00",
        totalAmount: 85000,
        orderStatus: "INITIALIZED",
        paymentStatus: "PENDING",
        orderItems: [],
      },
    });
    const simulatePayment = vi.spyOn(paymentApi, "simulate").mockResolvedValue({
      statusCode: 200,
      message: "Đã ghi nhận kết quả thanh toán giả lập",
      data: {
        orderId: 37,
        transactionId: "MOCK-37",
        amount: 85000,
        paymentStatus: "COMPLETED",
        paymentId: 9,
      },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/orders/37"]}>
          <Routes>
            <Route path="/orders/:id" element={<OrderDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await user.click(
      await screen.findByRole("button", {
        name: "Mô phỏng thanh toán thành công",
      }),
    );

    await waitFor(() => {
      expect(simulatePayment).toHaveBeenCalledWith({ orderId: 37, success: true });
    });
  });
});
