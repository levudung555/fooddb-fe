import { describe, expect, it, vi } from "vitest";
import axiosClient from "@/services/axiosClient";
import { recommendationApi } from "@/features/menu/api/recommendationApi";
import { reviewApi } from "@/features/menu/api/reviewApi";
import { menuApi } from "@/features/menu/api/menuApi";

describe("API món gợi ý và đánh giá", () => {
  it("gửi đúng body xin gợi ý, gồm lựa chọn chia sẻ", async () => {
    const post = vi.spyOn(axiosClient, "post").mockResolvedValue({
      data: { statusCode: 200, message: "OK", data: [] },
    });
    await recommendationApi.recommend({
      prompt: "Món ít cay",
      sharePrompt: false,
    });
    expect(post).toHaveBeenCalledWith("/menu/recommendations", {
      prompt: "Món ít cay",
      sharePrompt: false,
    });
    post.mockRestore();
  });

  it("đọc danh sách, điểm trung bình và gửi đúng trường của ReviewDTO", async () => {
    const get = vi.spyOn(axiosClient, "get").mockImplementation(async (url) => ({
      data: {
        statusCode: 200,
        message: "OK",
        data: url.endsWith("/rating/9") ? 8.5 : [],
      },
    }) as never);
    const post = vi.spyOn(axiosClient, "post").mockResolvedValue({
      data: { statusCode: 201, message: "Đã gửi" },
    });

    await reviewApi.getForMenu(9);
    await reviewApi.getAverageRating(9);
    await reviewApi.create({
      orderId: 21,
      menuId: 9,
      rating: 8,
      comment: "Rất ngon",
    });

    expect(get).toHaveBeenNthCalledWith(1, "/reviews/menu-item/9", {
      skipErrorToast: true,
    });
    expect(get).toHaveBeenNthCalledWith(2, "/reviews/menu-item/rating/9", {
      skipErrorToast: true,
    });
    expect(post).toHaveBeenCalledWith("/reviews", {
      orderId: 21,
      menuId: 9,
      rating: 8,
      comment: "Rất ngon",
    });
    get.mockRestore();
    post.mockRestore();
  });

  it("tải tệp ảnh món bằng multipart đúng tên trường của backend", async () => {
    const post = vi.spyOn(axiosClient, "post").mockResolvedValue({
      data: { statusCode: 200, message: "Tải ảnh món ăn thành công", data: "https://res.cloudinary.com/demo/image/upload/khaddo/menus/item.webp" },
    });
    const imageFile = new File([new Uint8Array([1, 2, 3])], "mon.webp", { type: "image/webp" });

    const response = await menuApi.uploadMenuImage(imageFile);

    expect(post).toHaveBeenCalledOnce();
    expect(post.mock.calls[0]?.[0]).toBe("/menu/image");
    const formData = post.mock.calls[0]?.[1] as FormData;
    expect(formData.get("imageFile")).toBe(imageFile);
    expect(response.data).toContain("res.cloudinary.com");
    post.mockRestore();
  });
});
