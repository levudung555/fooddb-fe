import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OrderStatusBadge } from "@/components/common/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/common/PaymentStatusBadge";

describe("OrderStatusBadge", () => {
  it("hiển thị đầy đủ 6 trạng thái đơn hàng bằng tiếng Việt", () => {
    render(
      <div>
        <OrderStatusBadge status="INITIALIZED" />
        <OrderStatusBadge status="CONFIRMED" />
        <OrderStatusBadge status="ON_THE_WAY" />
        <OrderStatusBadge status="DELIVERED" />
        <OrderStatusBadge status="CANCELLED" />
        <OrderStatusBadge status="FAILED" />
      </div>,
    );

    expect(screen.getByText("Chờ xác nhận")).toBeInTheDocument();
    expect(screen.getByText("Đã xác nhận")).toBeInTheDocument();
    expect(screen.getByText("Đang giao hàng")).toBeInTheDocument();
    expect(screen.getByText("Đã giao hàng")).toBeInTheDocument();
    expect(screen.getByText("Đã hủy")).toBeInTheDocument();
    expect(screen.getByText("Thất bại")).toBeInTheDocument();
  });
});

describe("PaymentStatusBadge", () => {
  it("hiển thị đầy đủ 5 trạng thái thanh toán bằng tiếng Việt", () => {
    render(
      <div>
        <PaymentStatusBadge status="PENDING" />
        <PaymentStatusBadge status="PROCESSING" />
        <PaymentStatusBadge status="COMPLETED" />
        <PaymentStatusBadge status="FAILED" />
        <PaymentStatusBadge status="REFUNDED" />
      </div>,
    );

    expect(screen.getByText("Chờ thanh toán")).toBeInTheDocument();
    expect(screen.getByText("Đang xử lý")).toBeInTheDocument();
    expect(screen.getByText("Đã thanh toán")).toBeInTheDocument();
    expect(screen.getByText("Thanh toán thất bại")).toBeInTheDocument();
    expect(screen.getByText("Đã hoàn tiền")).toBeInTheDocument();
  });
});
