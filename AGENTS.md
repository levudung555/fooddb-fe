# Hướng dẫn dành cho AI Agent — Frontend Bếp Ngon

Trước mỗi lần chỉnh sửa hoặc bổ sung mã nguồn trong thư mục `frontend/`, AI Agent **bắt buộc** phải:

1. Đọc kỹ [CODING_CONVENTION.md](./CODING_CONVENTION.md) và tuân thủ đúng phân tầng:
   `Page → Component → Custom Hook → API Service → Axios Client`.
2. Đối chiếu với Controller/DTO thật của Backend trong `../foododer/` trước khi thêm hoặc sửa kiểu dữ liệu và endpoint.
3. Không tự ý thay đổi Backend hoặc giả lập dữ liệu thành công (không tạo mock API thay thế Backend thật, không tạo đơn hàng/thanh toán/thống kê giả).
4. Nếu một endpoint Backend chưa hoàn thành (như `/api/categories`, `/api/menu`, `/api/reviews`, VNPay), hiển thị thông báo rõ ràng bằng `EndpointNotice` hoặc `EmptyState` mà không làm hỏng phần còn lại của ứng dụng.
5. Không sử dụng `any`, không ghi JWT/mật khẩu ra console, không dùng emoji thay icon Lucide React.
6. Sau khi chỉnh sửa, bắt buộc chạy `npm test`, `npm run lint` và `npm run build` để xác nhận không có lỗi.
