import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import type { User } from "@/features/auth/types/auth.types";
import type { Cart } from "@/features/cart/types/cart.types";
import type { Category } from "@/features/categories/types/category.types";
import type { Menu } from "@/features/menu/types/menu.types";
import { getAllowedNextOrderStatuses } from "@/features/orders/hooks/useOrders";
import type { Order } from "@/features/orders/types/order.types";
import type { Role } from "@/features/roles/types/role.types";
import type { OrderStatus } from "@/types/api.types";
import {
  DEMO_ACCOUNTS,
  DEMO_CATEGORIES,
  DEMO_INITIAL_CART,
  DEMO_INITIAL_ORDERS,
  DEMO_MENUS,
  DEMO_ROLES,
  type DemoAccountRecord,
} from "./demoData";

const accounts: DemoAccountRecord[] = DEMO_ACCOUNTS.map((entry) => ({
  ...entry,
  user: { ...entry.user, roles: [...entry.user.roles] },
}));

let roles: Role[] = DEMO_ROLES.map((role) => ({ ...role }));
let categories: Category[] = DEMO_CATEGORIES.map((cat) => ({ ...cat }));
let menus: Menu[] = DEMO_MENUS.map((item) => ({ ...item }));
let orders: Order[] = DEMO_INITIAL_ORDERS.map((order) => ({
  ...order,
  orderItems: order.orderItems.map((line) => ({ ...line })),
}));

const cartsByUserId = new Map<number, Cart>([
  [
    1,
    {
      ...DEMO_INITIAL_CART,
      cartItems: DEMO_INITIAL_CART.cartItems.map((line) => ({ ...line })),
    },
  ],
]);

let nextIdCounter = 5000;

function createSuccessResponse<T>(
  config: InternalAxiosRequestConfig,
  status: number,
  message: string,
  data?: T,
): AxiosResponse {
  return {
    data: {
      statusCode: status,
      message,
      ...(data !== undefined ? { data } : {}),
    },
    status,
    statusText: String(status),
    headers: new AxiosHeaders(),
    config,
  };
}

function createErrorRejection(
  config: InternalAxiosRequestConfig,
  status: number,
  message: string,
): Promise<never> {
  const headers = new AxiosHeaders();
  const response: AxiosResponse = {
    data: { statusCode: status, message },
    status,
    statusText: String(status),
    headers,
    config,
  };

  return Promise.reject(
    new AxiosError(message, "ERR_BAD_REQUEST", config, undefined, response),
  );
}

function parseJsonBody(data: unknown): Record<string, unknown> {
  if (typeof data === "string") {
    try {
      return JSON.parse(data) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (data && typeof data === "object" && !(data instanceof FormData)) {
    return data as Record<string, unknown>;
  }
  return {};
}

function getAuthenticatedAccount(
  config: InternalAxiosRequestConfig,
): DemoAccountRecord | null {
  const authHeader = config.headers?.Authorization;
  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7);
  return (
    accounts.find((entry) => entry.token === token && entry.user.isActive) ??
    null
  );
}

function recalculateCart(cart: Cart): Cart {
  let totalAmount = 0;
  let totalQuantity = 0;
  for (const line of cart.cartItems) {
    line.pricePerUnit = line.menu.price;
    line.subtotal = line.pricePerUnit * line.quantity;
    totalAmount += line.subtotal;
    totalQuantity += line.quantity;
  }
  cart.totalAmount = totalAmount;
  cart.quantity = totalQuantity;
  return { ...cart, cartItems: [...cart.cartItems] };
}

function isAdminAccount(user: User): boolean {
  return user.roles.includes("ADMIN");
}

function normalizePath(url: string | undefined): string {
  const raw = url ?? "/";
  const withoutBase = raw.replace(/^https?:\/\/[^/]+\/api/, "");
  const withoutQuery = withoutBase.split("?")[0] ?? "/";
  return withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`;
}

export async function handleDemoRequest(
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 160));

  const method = (config.method ?? "GET").toUpperCase();
  const path = normalizePath(config.url);
  const queryParams = (config.params ?? {}) as Record<string, unknown>;

  // Auth
  if (method === "POST" && path === "/auth/login") {
    const body = parseJsonBody(config.data);
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const found = accounts.find(
      (entry) =>
        entry.user.email === email &&
        entry.password === password &&
        entry.user.isActive,
    );
    if (!found) {
      return createErrorRejection(
        config,
        401,
        "Email hoặc mật khẩu không chính xác",
      );
    }
    return createSuccessResponse(config, 200, "Đăng nhập thành công", {
      token: found.token,
      tokenType: "Bearer",
      expiresIn: 86400,
      user: { ...found.user },
    });
  }

  if (method === "POST" && path === "/auth/register") {
    const body = parseJsonBody(config.data);
    const email = String(body.email ?? "").trim().toLowerCase();
    if (accounts.some((entry) => entry.user.email === email)) {
      return createErrorRejection(config, 409, "Email đã tồn tại");
    }
    const newId = ++nextIdCounter;
    const newUser: User = {
      id: newId,
      name: String(body.name ?? "").trim(),
      email,
      phoneNumber: String(body.phoneNumber ?? "").trim(),
      address: String(body.address ?? "").trim(),
      isActive: true,
      roles: ["USER"],
    };
    accounts.push({
      user: newUser,
      password: String(body.password ?? ""),
      token: `demo-jwt-user-${newId}`,
    });
    return createSuccessResponse(
      config,
      201,
      "Đăng ký tài khoản thành công",
      newUser,
    );
  }

  // Public Categories & Menu
  if (method === "GET" && path === "/categories") {
    return createSuccessResponse(
      config,
      200,
      "Lấy danh sách danh mục thành công",
      [...categories],
    );
  }

  if (method === "GET" && /^\/categories\/\d+$/.test(path)) {
    const categoryId = Number(path.split("/")[2]);
    const found = categories.find((cat) => cat.id === categoryId);
    if (!found) {
      return createErrorRejection(config, 404, "Không tìm thấy danh mục");
    }
    return createSuccessResponse(config, 200, "OK", { ...found });
  }

  if (method === "GET" && path === "/menu") {
    const categoryIdParam = queryParams.categoryId
      ? Number(queryParams.categoryId)
      : undefined;
    const searchParam =
      typeof queryParams.search === "string"
        ? queryParams.search.trim().toLowerCase()
        : "";
    const filtered = menus.filter((item) => {
      const matchCategory =
        !categoryIdParam || item.categoryId === categoryIdParam;
      const matchSearch =
        !searchParam || item.name.toLowerCase().includes(searchParam);
      return matchCategory && matchSearch;
    });
    return createSuccessResponse(
      config,
      200,
      "Lấy thực đơn thành công",
      filtered,
    );
  }

  if (method === "GET" && /^\/menu\/\d+$/.test(path)) {
    const menuId = Number(path.split("/")[2]);
    const found = menus.find((item) => item.id === menuId);
    if (!found) {
      return createErrorRejection(config, 404, "Không tìm thấy món ăn");
    }
    return createSuccessResponse(config, 200, "OK", { ...found });
  }

  // Authenticated endpoints
  const currentAccount = getAuthenticatedAccount(config);
  if (!currentAccount) {
    return createErrorRejection(
      config,
      401,
      "Cần đăng nhập hoặc token không hợp lệ",
    );
  }

  // Users
  if (method === "GET" && path === "/users/account") {
    return createSuccessResponse(config, 200, "Thông tin tài khoản", {
      ...currentAccount.user,
    });
  }

  if (method === "PUT" && path === "/users/update") {
    if (config.data instanceof FormData) {
      const form = config.data;
      const name = form.get("name");
      const phone = form.get("phoneNumber");
      const address = form.get("address");
      const email = form.get("email");
      const password = form.get("password");
      const currentPassword = form.get("currentPassword");

      if ((email || password) && currentPassword !== currentAccount.password) {
        return createErrorRejection(
          config,
          403,
          "Mật khẩu hiện tại không chính xác",
        );
      }
      if (typeof name === "string" && name.trim()) {
        currentAccount.user.name = name.trim();
      }
      if (typeof phone === "string" && phone.trim()) {
        currentAccount.user.phoneNumber = phone.trim();
      }
      if (typeof address === "string" && address.trim()) {
        currentAccount.user.address = address.trim();
      }
      if (typeof email === "string" && email.trim()) {
        currentAccount.user.email = email.trim().toLowerCase();
      }
      if (typeof password === "string" && password.length >= 8) {
        currentAccount.password = password;
      }
    }
    return createSuccessResponse(config, 200, "Cập nhật tài khoản thành công", {
      ...currentAccount.user,
    });
  }

  if (method === "DELETE" && path === "/users/deactivate") {
    currentAccount.user.isActive = false;
    return createSuccessResponse(config, 200, "Vô hiệu hóa tài khoản thành công");
  }

  if (method === "GET" && path === "/users/all") {
    if (!isAdminAccount(currentAccount.user)) {
      return createErrorRejection(config, 403, "Không đủ quyền truy cập");
    }
    return createSuccessResponse(
      config,
      200,
      "Lấy danh sách người dùng thành công",
      accounts.map((entry) => ({ ...entry.user })),
    );
  }

  // Cart
  if (method === "GET" && path === "/cart") {
    const cart = cartsByUserId.get(currentAccount.user.id);
    if (!cart) {
      return createErrorRejection(config, 404, "Không tìm thấy tài nguyên");
    }
    return createSuccessResponse(
      config,
      200,
      "Lấy giỏ hàng thành công",
      recalculateCart(cart),
    );
  }

  if (method === "POST" && path === "/cart/items") {
    const body = parseJsonBody(config.data);
    const menuId = Number(body.menuId);
    const quantity = Number(body.quantity ?? 1) || 1;
    const menu = menus.find((item) => item.id === menuId);
    if (!menu) {
      return createErrorRejection(config, 404, "Không tìm thấy món ăn");
    }

    let cart = cartsByUserId.get(currentAccount.user.id);
    if (!cart) {
      cart = {
        id: ++nextIdCounter,
        cartItems: [],
        quantity: 0,
        totalAmount: 0,
      };
      cartsByUserId.set(currentAccount.user.id, cart);
    }

    const existing = cart.cartItems.find((line) => line.menu.id === menuId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.cartItems.push({
        id: ++nextIdCounter,
        menu,
        quantity,
        pricePerUnit: menu.price,
        subtotal: menu.price * quantity,
      });
    }
    recalculateCart(cart);
    return createSuccessResponse(config, 200, "Thêm món vào giỏ hàng thành công");
  }

  if (method === "PUT" && /^\/cart\/items\/increment\/\d+$/.test(path)) {
    const menuId = Number(path.split("/")[4]);
    const cart = cartsByUserId.get(currentAccount.user.id);
    const line = cart?.cartItems.find((item) => item.menu.id === menuId);
    if (!cart || !line) {
      return createErrorRejection(config, 404, "Không tìm thấy món trong giỏ");
    }
    line.quantity += 1;
    recalculateCart(cart);
    return createSuccessResponse(config, 200, "Tăng số lượng món thành công");
  }

  if (method === "PUT" && /^\/cart\/items\/decrement\/\d+$/.test(path)) {
    const menuId = Number(path.split("/")[4]);
    const cart = cartsByUserId.get(currentAccount.user.id);
    const lineIndex =
      cart?.cartItems.findIndex((item) => item.menu.id === menuId) ?? -1;
    if (!cart || lineIndex === -1) {
      return createErrorRejection(config, 404, "Không tìm thấy món trong giỏ");
    }
    if (cart.cartItems[lineIndex].quantity <= 1) {
      cart.cartItems.splice(lineIndex, 1);
    } else {
      cart.cartItems[lineIndex].quantity -= 1;
    }
    recalculateCart(cart);
    return createSuccessResponse(config, 200, "Giảm số lượng món thành công");
  }

  if (method === "DELETE" && /^\/cart\/items\/\d+$/.test(path)) {
    const cartItemId = Number(path.split("/")[3]);
    const cart = cartsByUserId.get(currentAccount.user.id);
    const lineIndex =
      cart?.cartItems.findIndex((item) => item.id === cartItemId) ?? -1;
    if (!cart || lineIndex === -1) {
      return createErrorRejection(config, 404, "Không tìm thấy món trong giỏ");
    }
    cart.cartItems.splice(lineIndex, 1);
    recalculateCart(cart);
    return createSuccessResponse(config, 200, "Xóa món khỏi giỏ hàng thành công");
  }

  if (method === "DELETE" && path === "/cart") {
    const cart = cartsByUserId.get(currentAccount.user.id);
    if (cart) {
      cart.cartItems = [];
      recalculateCart(cart);
    }
    return createSuccessResponse(config, 200, "Làm trống giỏ hàng thành công");
  }

  // Orders
  if (method === "POST" && path === "/orders/checkout") {
    if (!currentAccount.user.roles.includes("USER")) {
      return createErrorRejection(config, 403, "Không đủ quyền truy cập");
    }
    if (!currentAccount.user.address) {
      return createErrorRejection(config, 404, "Không tìm thấy địa chỉ giao hàng");
    }
    const cart = cartsByUserId.get(currentAccount.user.id);
    if (!cart || cart.cartItems.length === 0) {
      return createErrorRejection(config, 400, "Giỏ hàng trống");
    }

    recalculateCart(cart);
    const newOrder: Order = {
      id: ++nextIdCounter,
      orderDate: new Date().toISOString(),
      totalAmount: cart.totalAmount,
      orderStatus: "INITIALIZED",
      paymentStatus: "PENDING",
      user: { ...currentAccount.user },
      orderItems: cart.cartItems.map((line) => ({
        id: ++nextIdCounter,
        menuId: line.menu.id,
        quantity: line.quantity,
        pricePerUnit: line.pricePerUnit,
        subtotal: line.subtotal,
        menu: { ...line.menu },
      })),
    };
    orders = [newOrder, ...orders];
    cart.cartItems = [];
    recalculateCart(cart);

    return createSuccessResponse(
      config,
      200,
      "Đặt hàng thành công, vui lòng thanh toán",
      newOrder,
    );
  }

  if (method === "GET" && path === "/orders/my-orders") {
    const myOrders = orders.filter(
      (order) => order.user?.id === currentAccount.user.id,
    );
    return createSuccessResponse(
      config,
      200,
      "Lấy lịch sử đơn hàng thành công",
      myOrders,
    );
  }

  if (method === "GET" && path === "/orders/all") {
    if (!isAdminAccount(currentAccount.user)) {
      return createErrorRejection(config, 403, "Không đủ quyền truy cập");
    }
    const page = Number(queryParams.page ?? 0);
    const size = Number(queryParams.size ?? 10);
    const status = queryParams.orderStatus as OrderStatus | undefined;

    const filtered = status
      ? orders.filter((order) => order.orderStatus === status)
      : orders;
    const totalElements = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const slice = filtered.slice(page * size, page * size + size);

    return createSuccessResponse(config, 200, "Lấy tất cả đơn hàng thành công", {
      content: slice,
      totalElements,
      totalPages,
      number: page,
      size,
      first: page === 0,
      last: page >= totalPages - 1,
      numberOfElements: slice.length,
      empty: slice.length === 0,
    });
  }

  if (method === "GET" && path === "/orders/unique-customers") {
    if (!isAdminAccount(currentAccount.user)) {
      return createErrorRejection(config, 403, "Không đủ quyền truy cập");
    }
    const uniqueIds = new Set(orders.map((order) => order.user?.id));
    return createSuccessResponse(
      config,
      200,
      "Thống kê khách hàng thành công",
      uniqueIds.size,
    );
  }

  if (method === "PUT" && path === "/orders/update") {
    if (!isAdminAccount(currentAccount.user)) {
      return createErrorRejection(config, 403, "Không đủ quyền truy cập");
    }
    const body = parseJsonBody(config.data);
    const orderId = Number(body.id);
    const nextStatus = body.orderStatus as OrderStatus;
    const found = orders.find((order) => order.id === orderId);
    if (!found) {
      return createErrorRejection(config, 404, "Không tìm thấy đơn hàng");
    }
    const allowed = getAllowedNextOrderStatuses(found.orderStatus);
    if (found.orderStatus !== nextStatus && !allowed.includes(nextStatus)) {
      return createErrorRejection(
        config,
        409,
        `Không thể chuyển trạng thái đơn hàng từ ${found.orderStatus} sang ${nextStatus}`,
      );
    }
    found.orderStatus = nextStatus;
    return createSuccessResponse(
      config,
      200,
      "Cập nhật trạng thái đơn hàng thành công",
      { ...found },
    );
  }

  if (method === "GET" && /^\/orders\/\d+$/.test(path)) {
    const orderId = Number(path.split("/")[2]);
    const found = orders.find(
      (order) =>
        order.id === orderId &&
        (isAdminAccount(currentAccount.user) ||
          order.user?.id === currentAccount.user.id),
    );
    if (!found) {
      return createErrorRejection(config, 404, "Không tìm thấy đơn hàng");
    }
    return createSuccessResponse(config, 200, "Lấy đơn hàng thành công", {
      ...found,
    });
  }

  if (method === "GET" && /^\/orders\/order-item\/\d+$/.test(path)) {
    const itemId = Number(path.split("/")[3]);
    for (const order of orders) {
      const canView =
        isAdminAccount(currentAccount.user) ||
        order.user?.id === currentAccount.user.id;
      if (!canView) {
        continue;
      }
      const line = order.orderItems.find((entry) => entry.id === itemId);
      if (line) {
        return createSuccessResponse(
          config,
          200,
          "Lấy chi tiết đơn hàng thành công",
          { ...line },
        );
      }
    }
    return createErrorRejection(config, 404, "Không tìm thấy chi tiết đơn hàng");
  }

  // Admin Roles, Categories & Menu CRUD
  if (!isAdminAccount(currentAccount.user)) {
    return createErrorRejection(config, 403, "Không đủ quyền truy cập");
  }

  if (method === "GET" && path === "/roles") {
    return createSuccessResponse(config, 200, "Lấy danh sách vai trò thành công", [
      ...roles,
    ]);
  }

  if (method === "POST" && path === "/roles") {
    const body = parseJsonBody(config.data);
    const roleName = String(body.role ?? "").trim().toUpperCase();
    if (roles.some((item) => item.role === roleName)) {
      return createErrorRejection(config, 409, "Vai trò đã tồn tại");
    }
    const created: Role = { id: ++nextIdCounter, role: roleName };
    roles.push(created);
    return createSuccessResponse(config, 201, "Thêm vai trò thành công", created);
  }

  if (method === "PUT" && path === "/roles") {
    const body = parseJsonBody(config.data);
    const id = Number(body.id);
    const roleName = String(body.role ?? "").trim().toUpperCase();
    const target = roles.find((item) => item.id === id);
    if (!target) {
      return createErrorRejection(config, 404, "Không tìm thấy vai trò");
    }
    if (target.role === "USER" || target.role === "ADMIN") {
      return createErrorRejection(
        config,
        409,
        "Không được sửa hoặc xóa vai trò mặc định",
      );
    }
    target.role = roleName;
    return createSuccessResponse(
      config,
      200,
      "Cập nhật vai trò thành công",
      { ...target },
    );
  }

  if (method === "DELETE" && /^\/roles\/\d+$/.test(path)) {
    const id = Number(path.split("/")[2]);
    const target = roles.find((item) => item.id === id);
    if (!target) {
      return createErrorRejection(config, 404, "Không tìm thấy vai trò");
    }
    if (target.role === "USER" || target.role === "ADMIN") {
      return createErrorRejection(
        config,
        409,
        "Không được sửa hoặc xóa vai trò mặc định",
      );
    }
    roles = roles.filter((item) => item.id !== id);
    return createSuccessResponse(config, 200, "Xóa vai trò thành công");
  }

  if (method === "POST" && path === "/categories") {
    const body = parseJsonBody(config.data);
    const created: Category = {
      id: ++nextIdCounter,
      name: String(body.name ?? "").trim(),
      description:
        typeof body.description === "string" ? body.description : undefined,
    };
    categories.push(created);
    return createSuccessResponse(config, 201, "Thêm danh mục thành công", created);
  }

  if (method === "PUT" && path === "/categories") {
    const body = parseJsonBody(config.data);
    const id = Number(body.id);
    const target = categories.find((cat) => cat.id === id);
    if (!target) {
      return createErrorRejection(config, 404, "Không tìm thấy danh mục");
    }
    target.name = String(body.name ?? target.name).trim();
    target.description =
      typeof body.description === "string" ? body.description : undefined;
    return createSuccessResponse(
      config,
      200,
      "Cập nhật danh mục thành công",
      { ...target },
    );
  }

  if (method === "DELETE" && /^\/categories\/\d+$/.test(path)) {
    const id = Number(path.split("/")[2]);
    if (menus.some((item) => item.categoryId === id)) {
      return createErrorRejection(
        config,
        409,
        "Danh mục đang có món ăn, không thể xóa",
      );
    }
    categories = categories.filter((cat) => cat.id !== id);
    return createSuccessResponse(config, 200, "Xóa danh mục thành công");
  }

  if (method === "POST" && path === "/menu") {
    const form = config.data instanceof FormData ? config.data : new FormData();
    const created: Menu = {
      id: ++nextIdCounter,
      name: String(form.get("name") ?? "").trim(),
      description:
        typeof form.get("description") === "string"
          ? String(form.get("description"))
          : undefined,
      price: Number(form.get("price") ?? 0),
      categoryId: Number(form.get("categoryId") ?? 1),
    };
    menus.unshift(created);
    return createSuccessResponse(config, 201, "Thêm món ăn thành công", created);
  }

  if (method === "PUT" && /^\/menu\/\d+$/.test(path)) {
    const id = Number(path.split("/")[2]);
    const target = menus.find((item) => item.id === id);
    if (!target) {
      return createErrorRejection(config, 404, "Không tìm thấy món ăn");
    }
    const form = config.data instanceof FormData ? config.data : new FormData();
    target.name = String(form.get("name") ?? target.name).trim();
    target.description =
      typeof form.get("description") === "string"
        ? String(form.get("description"))
        : target.description;
    target.price = Number(form.get("price") ?? target.price);
    target.categoryId = Number(form.get("categoryId") ?? target.categoryId);
    return createSuccessResponse(
      config,
      200,
      "Cập nhật món ăn thành công",
      { ...target },
    );
  }

  if (method === "DELETE" && /^\/menu\/\d+$/.test(path)) {
    const id = Number(path.split("/")[2]);
    menus = menus.filter((item) => item.id !== id);
    return createSuccessResponse(config, 200, "Xóa món ăn thành công");
  }

  return createErrorRejection(config, 404, "Không tìm thấy tài nguyên");
}
