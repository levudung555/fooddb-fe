import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, AxiosHeaders } from "axios";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cartApi } from "@/features/cart/api/cartApi";
import { CartPage } from "@/features/cart/pages/CartPage";
import { CheckoutPage } from "@/features/orders/pages/CheckoutPage";
import { userApi } from "@/features/users/api/userApi";
import axiosClient from "@/services/axiosClient";
import { useAuthStore } from "@/stores/authStore";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

describe("Giỏ hàng và Checkout", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.getState().setSession("token-user", {
      id: 5,
      name: "Khách hàng",
      email: "customer@example.com",
      phoneNumber: "0912345678",
      address: "Hà Nội",
      isActive: true,
      roles: ["USER"],
    });
  });

  it("trả về giỏ hàng trống khi GET /api/cart trả HTTP 404", async () => {
    const headers = new AxiosHeaders();
    vi.spyOn(axiosClient, "get").mockRejectedValue(
      new AxiosError("Not Found", "ERR_BAD_REQUEST", undefined, undefined, {
        status: 404,
        statusText: "Not Found",
        headers,
        config: { headers },
        data: { statusCode: 404, message: "Không tìm thấy tài nguyên" },
      }),
    );

    const result = await cartApi.getCart();
    expect(result.data?.cartItems).toEqual([]);
    expect(result.data?.quantity).toBe(0);
    expect(result.data?.totalAmount).toBe(0);
  });

  it("phân biệt đúng menuId khi tăng/giảm và cartItemId khi xóa món", async () => {
    const user = userEvent.setup();

    vi.spyOn(cartApi, "getCart").mockResolvedValue({
      statusCode: 200,
      message: "Lấy giỏ hàng thành công",
      data: {
        id: 100,
        quantity: 2,
        totalAmount: 90000,
        cartItems: [
          {
            id: 555,
            quantity: 2,
            pricePerUnit: 45000,
            subtotal: 90000,
            menu: {
              id: 22,
              name: "Bún bò Huế",
              price: 45000,
              categoryId: 1,
            },
          },
        ],
      },
    });

    const incrementSpy = vi
      .spyOn(cartApi, "incrementItemQuantity")
      .mockResolvedValue({ statusCode: 200, message: "OK" });
    const removeSpy = vi
      .spyOn(cartApi, "removeItem")
      .mockResolvedValue({ statusCode: 200, message: "OK" });

    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <CartPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Bún bò Huế")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Tăng số lượng Bún bò Huế" }),
    );
    await waitFor(() => {
      expect(incrementSpy).toHaveBeenCalledWith(22);
    });

    await user.click(
      screen.getByRole("button", { name: "Xóa Bún bò Huế khỏi giỏ hàng" }),
    );
    await waitFor(() => {
      expect(removeSpy).toHaveBeenCalledWith(555);
    });
  });

  it("khóa nút xác nhận đặt hàng khi người dùng chưa có địa chỉ", async () => {
    vi.spyOn(userApi, "getAccount").mockResolvedValue({
      statusCode: 200,
      message: "OK",
      data: {
        id: 5,
        name: "Khách hàng",
        email: "customer@example.com",
        phoneNumber: "0912345678",
        address: "",
        isActive: true,
        roles: ["USER"],
      },
    });

    vi.spyOn(cartApi, "getCart").mockResolvedValue({
      statusCode: 200,
      message: "OK",
      data: {
        id: 100,
        quantity: 1,
        totalAmount: 50000,
        cartItems: [
          {
            id: 555,
            quantity: 1,
            pricePerUnit: 50000,
            subtotal: 50000,
            menu: {
              id: 22,
              name: "Phở bò",
              price: 50000,
              categoryId: 1,
            },
          },
        ],
      },
    });

    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <CheckoutPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText("Chưa có địa chỉ giao hàng"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Xác nhận đặt hàng/i }),
    ).toBeDisabled();
  });
});
