import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authApi } from "@/features/auth/api/authApi";
import { GoogleLoginCallbackPage } from "@/features/auth/pages/GoogleLoginCallbackPage";
import axiosClient from "@/services/axiosClient";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { AdminRoute } from "@/routes/AdminRoute";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { useAuthStore } from "@/stores/authStore";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

describe("Phân quyền Route & Đăng nhập", () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
    vi.restoreAllMocks();
  });

  it("đổi cookie Google lấy đúng response JWT với credentials", async () => {
    const post = vi.spyOn(axiosClient, "post").mockResolvedValue({
      data: {
        statusCode: 200,
        message: "Đăng nhập Google thành công",
        data: {
          token: "jwt-token",
          tokenType: "Bearer",
          expiresIn: 86400,
          user: {
            id: 7,
            name: "Người dùng Google",
            email: "google@example.com",
            isActive: true,
            roles: ["USER"],
          },
        },
      },
    });

    const response = await authApi.exchangeGoogleLogin();

    expect(post).toHaveBeenCalledWith(
      "/auth/google/exchange",
      {},
      { withCredentials: true, skipErrorToast: true },
    );
    expect(response.data?.token).toBe("jwt-token");
    post.mockRestore();
  });

  it("quay lại trang đơn đã mở trước khi đăng nhập Google", async () => {
    sessionStorage.setItem("bepngon_google_login_redirect", "/orders/37");
    vi.spyOn(authApi, "exchangeGoogleLogin").mockResolvedValue({
      statusCode: 200,
      message: "Đăng nhập Google thành công",
      data: {
        token: "google-jwt-token",
        tokenType: "Bearer",
        expiresIn: 86400,
        user: {
          id: 7,
          name: "Người dùng Google",
          email: "google@example.com",
          isActive: true,
          roles: ["USER"],
        },
      },
    });

    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <MemoryRouter initialEntries={["/auth/google/callback"]}>
          <Routes>
            <Route
              path="/auth/google/callback"
              element={<GoogleLoginCallbackPage />}
            />
            <Route path="/orders/:id" element={<div>Đơn hàng đã mở từ email</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Đơn hàng đã mở từ email")).toBeInTheDocument();
    expect(sessionStorage.getItem("bepngon_google_login_redirect")).toBeNull();
  });

  it("chuyển hướng người dùng chưa đăng nhập khỏi ProtectedRoute sang /login", () => {
    render(
      <MemoryRouter initialEntries={["/cart"]}>
        <Routes>
          <Route path="/login" element={<div>Trang đăng nhập</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<div>Trang giỏ hàng</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Trang đăng nhập")).toBeInTheDocument();
  });

  it("từ chối USER thường truy cập AdminRoute với thông báo 403", () => {
    useAuthStore.getState().setSession("token-user", {
      id: 1,
      name: "Khách hàng",
      email: "user@example.com",
      isActive: true,
      roles: ["USER"],
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<div>Bảng điều khiển Admin</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Không có quyền truy cập")).toBeInTheDocument();
    expect(
      screen.queryByText("Bảng điều khiển Admin"),
    ).not.toBeInTheDocument();
  });

  it("cho phép ADMIN truy cập AdminRoute", () => {
    useAuthStore.getState().setSession("token-admin", {
      id: 2,
      name: "Quản trị viên",
      email: "admin@example.com",
      isActive: true,
      roles: ["USER", "ADMIN"],
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<div>Bảng điều khiển Admin</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Bảng điều khiển Admin")).toBeInTheDocument();
  });

  it("kiểm tra validation và gọi authApi.login trên LoginPage", async () => {
    const user = userEvent.setup();
    const loginSpy = vi.spyOn(authApi, "login").mockResolvedValue({
      statusCode: 200,
      message: "Đăng nhập thành công",
      data: {
        token: "jwt-token-test",
        tokenType: "Bearer",
        expiresIn: 86400,
        user: {
          id: 10,
          name: "Nguyễn Văn A",
          email: "user@example.com",
          isActive: true,
          roles: ["USER"],
        },
      },
    });

    const queryClient = createTestQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/login"]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div>Trang chủ Bếp Ngon</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));
    expect(
      await screen.findByText("Email không được để trống"),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Email/i), "user@example.com");
    await user.type(
      screen.getByPlaceholderText("Nhập mật khẩu của bạn"),
      "DemoPass123!",
    );
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "DemoPass123!",
      });
    });

    expect(await screen.findByText("Trang chủ Bếp Ngon")).toBeInTheDocument();
  });
});
