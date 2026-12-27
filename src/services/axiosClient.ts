import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";
import { APP_CONFIG } from "@/config/constants";
import type { ApiResponse } from "@/types/api.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipErrorToast?: boolean;
  }
}

interface AuthInterceptorHandlers {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

let authHandlers: AuthInterceptorHandlers = {
  getToken: () => null,
  onUnauthorized: () => {},
};

/**
 * Đăng ký callback lấy JWT và xử lý hết phiên từ AuthStore để tránh vòng lặp import.
 */
export function registerAuthHandlers(handlers: AuthInterceptorHandlers): void {
  authHandlers = handlers;
}

/**
 * Kiểm tra request có thuộc API nội bộ hay không để tránh rò rỉ JWT ra tên miền ngoài.
 */
function isInternalApiRequest(config: InternalAxiosRequestConfig): boolean {
  const requestUrl = config.url ?? "";

  if (requestUrl.startsWith("http://") || requestUrl.startsWith("https://")) {
    return requestUrl.startsWith(APP_CONFIG.apiBaseUrl);
  }

  return true;
}

function isPublicAuthEndpoint(config: InternalAxiosRequestConfig): boolean {
  const requestUrl = config.url ?? "";
  return (
    requestUrl.includes("/auth/login") ||
    requestUrl.includes("/auth/register") ||
    requestUrl.includes("/auth/google/exchange")
  );
}

const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

const axiosClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: APP_CONFIG.requestTimeoutMs,
  headers: {
    Accept: "application/json",
  },
  ...(isDemoMode
    ? {
        adapter: async (config) => {
          const { handleDemoRequest } = await import("@/demo/demoAdapter");
          return handleDemoRequest(config);
        },
      }
    : {}),
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = authHandlers.getToken();

    if (token && isInternalApiRequest(config) && !isPublicAuthEndpoint(config)) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Không ép Content-Type application/json khi gửi multipart/form-data.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const config = error.config;
    const skipToast = Boolean(config?.skipErrorToast);

    if (!error.response) {
      if (!skipToast) {
        toast.error(
          "Không kết nối được tới máy chủ. Vui lòng kiểm tra lại kết nối.",
        );
      }
      return Promise.reject(error);
    }

    const status = error.response.status;
    const requestUrl = config?.url ?? "";
    const isAuthLoginEndpoint = requestUrl.includes("/auth/login");
    const hadAuthorizationHeader = Boolean(config?.headers?.Authorization);

    if (status === 401 && hadAuthorizationHeader && !isAuthLoginEndpoint) {
      // Token hết hạn hoặc tài khoản bị vô hiệu hóa: xóa phiên đăng nhập hiện tại.
      authHandlers.onUnauthorized();
      if (!skipToast) {
        toast.error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
      }
      return Promise.reject(error);
    }

    if (!skipToast) {
      const message = getErrorMessage(error);

      if (status === 400 || status === 403 || status === 404 || status === 409) {
        toast.error(message);
      } else if (status >= 500) {
        toast.error(message);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosClient;
