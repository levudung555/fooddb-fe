import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User,
} from "../types/auth.types";

export const authApi = {
  async login(payload: LoginRequest) {
    const response = await axiosClient.post<ApiResponse<LoginResponse>>(
      "/auth/login",
      payload,
    );
    return response.data;
  },

  async exchangeGoogleLogin() {
    const response = await axiosClient.post<ApiResponse<LoginResponse>>(
      "/auth/google/exchange",
      {},
      { withCredentials: true, skipErrorToast: true },
    );
    return response.data;
  },

  async register(payload: RegisterRequest) {
    const response = await axiosClient.post<ApiResponse<User>>(
      "/auth/register",
      payload,
    );
    return response.data;
  },

  async getAccount() {
    const response = await axiosClient.get<ApiResponse<User>>(
      "/users/account",
      { skipErrorToast: true },
    );
    return response.data;
  },
};
