# Quy chuẩn lập trình Frontend — Bếp Ngon (FoodApp)

Tài liệu này quy định kiến trúc, cấu trúc mã nguồn, quy tắc TypeScript, quản lý state, UI/UX và kiểm thử cho dự án Frontend React của Bếp Ngon (FoodApp).

## 1. Kiến trúc

- Sử dụng **Feature-Based Architecture** kết hợp phân tầng rõ ràng.
- Luồng xử lý bắt buộc:

```text
Page
  ↓
Component
  ↓
Custom Hook (TanStack Query / nghiệp vụ)
  ↓
API Service (feature/api/*Api.ts)
  ↓
Axios Client (services/axiosClient.ts)
  ↓
Spring Boot Backend (/api/*)
```

- Không gọi `axiosClient` trực tiếp trong Page hoặc UI Component.
- Không viết toàn bộ website trong `App.tsx` hoặc dồn một trang phức tạp vào một Component duy nhất.

## 2. Cấu trúc thư mục

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/          # Component dùng chung gắn nghiệp vụ (Header, Footer, StatusBadge, ErrorBoundary)
│   │   └── ui/              # UI Kit dùng chung (Button, Input, Modal, DataTable, ...)
│   ├── config/              # Hằng số cấu hình ứng dụng
│   ├── features/            # Tách theo miền nghiệp vụ: auth, users, roles, categories, menu, cart, orders, admin
│   ├── hooks/               # Hook dùng chung (useDebounce)
│   ├── layouts/             # CustomerLayout, AdminLayout, AuthLayout
│   ├── routes/              # AppRoutes, ProtectedRoute, AdminRoute
│   ├── services/            # axiosClient duy nhất
│   ├── stores/              # Zustand store (authStore)
│   ├── styles/              # CSS toàn cục & Tailwind
│   ├── test/                # Cấu hình và bộ kiểm thử Vitest + React Testing Library
│   ├── types/               # Kiểu dữ liệu API dùng chung (ApiResponse, PageResponse, Enum)
│   ├── utils/               # Hàm tiện ích thuần (formatCurrency, formatDate, getErrorMessage)
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── CODING_CONVENTION.md
├── AGENTS.md
├── package.json
└── README.md
```

Mỗi feature tổ chức tối đa 5 thư mục con khi cần: `api/`, `components/`, `hooks/`, `pages/`, `types/`. Không tạo các tầng trung gian dư thừa.

## 3. Quy tắc đặt tên

- **File Component / Page / Layout**: PascalCase (`MenuCard.tsx`, `OrderDetailPage.tsx`).
- **File API / Hook / Store / Util / Type**: camelCase (`menuApi.ts`, `useMenus.ts`, `authStore.ts`, `formatCurrency.ts`, `menu.types.ts`).
- **Tên biến và hàm**: Tiếng Anh có nghĩa rõ ràng; tuyệt đối không dùng `a`, `b`, `tmp`, `obj`, `data1`.
- **Nội dung hiển thị và comment nghiệp vụ**: Tiếng Việt rõ ràng, chính xác.
- **Định dạng**: Mỗi câu lệnh viết trên một dòng.

## 4. Quy tắc TypeScript

- Bật `strict: true` trong TypeScript; không dùng `any`.
- Khai báo Interface phản ánh chính xác DTO Backend và `Response<T>` (`ApiResponse<T>`).
- Không tự suy diễn trường dữ liệu chưa có trong Backend/PostgreSQL.
- Không khai báo `password` trong Interface dữ liệu người dùng trả về.

## 5. Quy tắc viết API Service

- Tập trung toàn bộ endpoint theo từng feature trong `features/<name>/api/<name>Api.ts`.
- Không hardcode URL Backend ở nhiều nơi; dùng `axiosClient` với `VITE_API_BASE_URL`.
- Với `multipart/form-data` (cập nhật hồ sơ/ảnh đại diện, thêm/sửa món ăn), truyền `FormData` và để trình duyệt tự đặt boundary (không ép `Content-Type: application/json`).
- Không tự động retry các request `POST` tạo đơn hàng.

## 6. Quy tắc viết Custom Hook & Quản lý State

- Dùng **TanStack Query** cho server state (caching, loading, error, refetch, invalidateQueries sau mutation).
- Không sao chép toàn bộ dữ liệu từ TanStack Query vào Zustand.
- Dùng **Zustand** (`authStore.ts`) cho trạng thái phiên xác thực (`token`, `user`, `isAuthenticated`, `login`, `logout`, `loadCurrentUser`).
- Phân biệt rõ `menuId` (tăng/giảm số lượng món trong giỏ) với `cartItemId` (xóa một dòng trong giỏ).

## 7. Quy tắc UI/UX

- Màu chủ đạo: Primary `#FF6B35`, Primary Hover `#E85A28`, Background `#FFF8F2`, Surface `#FFFFFF`, Text `#1E293B`, Secondary `#64748B`, Border `#E2E8F0`.
- Font chữ: `Be Vietnam Pro`.
- Bo góc `8px–16px`, đổ bóng nhẹ, dùng icon từ **Lucide React**, không dùng emoji thay icon.
- Tái sử dụng Component trong `components/ui/` và `OrderStatusBadge`, `PaymentStatusBadge`, `MenuCard`.
- Mọi Component tương tác phải hỗ trợ focus ring, label và `aria-label` phù hợp.

## 8. Error Handling & Logging

- Sử dụng `getErrorMessage()` để chuẩn hóa thông báo lỗi tiếng Việt từ `Response<T>`.
- Mọi trang gọi API phải có đầy đủ Loading State, Error State (có nút thử lại), Empty State và Success State.
- Phân biệt lỗi `404` khi người dùng chưa có giỏ hàng (`GET /api/cart`) với lỗi `404` của các tài nguyên khác hoặc endpoint chưa được Backend triển khai.
- Không ghi JWT, mật khẩu hoặc bí mật cấu hình ra `console`.

## 9. Kiểm thử

- Viết unit test và component test bằng **Vitest** và **React Testing Library**.
- Kiểm thử không phụ thuộc Backend thật khi chạy `npm test`; giữ dữ liệu kiểm thử tách biệt khỏi mã nguồn tích hợp.
- Trước khi bàn giao phải chạy thành công `npm test`, `npm run lint` và `npm run build`.
