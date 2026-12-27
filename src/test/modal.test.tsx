import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "@/components/ui/Modal";

describe("Modal", () => {
  it("render qua portal vào document.body để không bị kẹt trong container space-y-6 / transform", () => {
    const onClose = vi.fn();
    const { container } = render(
      <div className="animate-scene-enter">
        <div data-testid="page-wrapper" className="space-y-6">
          <div>Nội dung trang</div>
          <Modal isOpen={true} onClose={onClose} title="Thêm danh mục mới">
            <p>Biểu mẫu danh mục</p>
          </Modal>
        </div>
      </div>,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog.parentElement).toBe(document.body);
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(dialog).toHaveClass("fixed", "inset-0");
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("khôi phục overflow của body khi đóng và gọi onClose khi nhấn Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { rerender } = render(
      <Modal isOpen={true} onClose={onClose} title="Chi tiết">
        <p>Nội dung</p>
      </Modal>,
    );

    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <Modal isOpen={false} onClose={onClose} title="Chi tiết">
        <p>Nội dung</p>
      </Modal>,
    );
    expect(document.body.style.overflow).toBe("");
  });
});
