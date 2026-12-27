import { create } from "zustand";
import { registerAuthHandlers } from "@/services/axiosClient";
import { authApi } from "@/features/auth/api/authApi";
import type { LoginRequest, User } from "@/features/auth/types/auth.types";

const TOKEN_STORAGE_KEY = "bepngon_auth_token";
const USER_STORAGE_KEY = "bepngon_auth_user";

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function readStoredUser(): User | null {
  try {
    const rawUser = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!rawUser) {
      return null;
    }
    return JSON.parse(rawUser) as User;
  } catch {
    return null;
  }
}

function writeStoredSession(token: string, user: User): void {
  try {
    // Chỉ lưu phiên trong tab hiện tại; sessionStorage không phải cơ chế chống XSS.
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Bỏ qua khi trình duyệt chặn storage.
  }
}

function clearStoredSession(): void {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Bỏ qua khi trình duyệt chặn storage.
  }
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  login: (credentials: LoginRequest) => Promise<User>;
  logout: () => void;
  loadCurrentUser: () => Promise<User | null>;
}

const initialToken = readStoredToken();
const initialUser = readStoredUser();

export const useAuthStore = create<AuthState>((set, get) => ({
  token: initialToken,
  user: initialUser,
  isAuthenticated: Boolean(initialToken && initialUser),
  isInitializing: Boolean(initialToken),

  setSession: (token, user) => {
    writeStoredSession(token, user);
    set({
      token,
      user,
      isAuthenticated: true,
      isInitializing: false,
    });
  },

  setUser: (user) => {
    const currentToken = get().token;
    if (currentToken) {
      writeStoredSession(currentToken, user);
    }
    set({ user });
  },

  login: async (credentials) => {
    const result = await authApi.login(credentials);
    const loginData = result.data;

    if (!loginData || !loginData.token || !loginData.user) {
      throw new Error("Phản hồi đăng nhập không hợp lệ.");
    }

    get().setSession(loginData.token, loginData.user);
    return loginData.user;
  },

  logout: () => {
    clearStoredSession();
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      isInitializing: false,
    });
  },

  loadCurrentUser: async () => {
    const currentToken = get().token ?? readStoredToken();

    if (!currentToken) {
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        isInitializing: false,
      });
      return null;
    }

    set({ isInitializing: true });

    try {
      // Gọi /users/account để xác minh JWT và đồng bộ quyền mới nhất từ PostgreSQL.
      const result = await authApi.getAccount();
      const accountUser = result.data;

      if (!accountUser) {
        get().logout();
        return null;
      }

      writeStoredSession(currentToken, accountUser);
      set({
        token: currentToken,
        user: accountUser,
        isAuthenticated: true,
        isInitializing: false,
      });
      return accountUser;
    } catch {
      get().logout();
      return null;
    }
  },
}));

registerAuthHandlers({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => {
    useAuthStore.getState().logout();
  },
});

/**
 * Kiểm tra người dùng hiện tại có vai trò ADMIN hay không (chỉ dùng cho điều hướng UI).
 */
export function hasAdminRole(user: User | null): boolean {
  return Boolean(user?.roles?.includes("ADMIN"));
}

/**
 * Kiểm tra người dùng hiện tại có vai trò USER hay không.
 */
export function hasUserRole(user: User | null): boolean {
  return Boolean(user?.roles?.includes("USER"));
}
