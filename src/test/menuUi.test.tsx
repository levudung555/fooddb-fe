import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FoodImage } from "@/components/common/FoodImage";
import { categoryApi } from "@/features/categories/api/categoryApi";
import { menuApi } from "@/features/menu/api/menuApi";
import { DishSuggestions } from "@/features/menu/components/DishSuggestions";
import { MenuPage } from "@/features/menu/pages/MenuPage";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Tìm món và hiển thị thực đơn", () => {
  it("chuyển từ gợi ý sang tìm kiếm theo tên tiếng Việt", () => {
    render(<MemoryRouter><DishSuggestions /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Tìm món Cơm tấm" })).toHaveAttribute(
      "href",
      `/menu?search=${encodeURIComponent("Cơm tấm")}`,
    );
  });

  it("giữ bộ lọc, cho phép tải lại cả hai dịch vụ và xóa bộ lọc khi mất kết nối", async () => {
    const user = userEvent.setup();
    const categories = vi.spyOn(categoryApi, "getAllCategories").mockRejectedValue(new Error("Mất kết nối"));
    const menus = vi.spyOn(menuApi, "getMenus").mockRejectedValue(new Error("Mất kết nối"));
    const client = new QueryClient();
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={["/menu?categoryId=1&search=Phở&sort=desc"]}>
          <MenuPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Thực đơn và danh mục tạm thời chưa khả dụng")).toBeInTheDocument();
    expect(menus).toHaveBeenCalledWith({ categoryId: 1, search: "Phở" });
    expect(screen.getByLabelText("Sắp xếp thực đơn")).toHaveValue("desc");
    await user.click(screen.getByRole("button", { name: "Thử lại" }));
    await waitFor(() => {
      expect(categories).toHaveBeenCalledTimes(2);
      expect(menus).toHaveBeenCalledTimes(2);
    });
    await user.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    expect(screen.getByLabelText("Tìm theo tên món ăn")).toHaveValue("");
    expect(screen.getByLabelText("Sắp xếp thực đơn")).toHaveValue("");
    await waitFor(() => expect(menus).toHaveBeenLastCalledWith({ categoryId: undefined, search: undefined }));
  });

  it("hiện biểu tượng khi ảnh lỗi và thử lại với ảnh mới", () => {
    const { rerender } = render(<FoodImage alt="Phở bò" src="/unavailable.webp" />);
    fireEvent.error(screen.getByRole("img", { name: "Phở bò" }));
    expect(screen.getByRole("img", { name: "Phở bò" })).not.toHaveAttribute("src");
    rerender(<FoodImage alt="Phở bò" src="/pho.webp" />);
    expect(screen.getByRole("img", { name: "Phở bò" })).toHaveAttribute("src", "/pho.webp");
  });
});
