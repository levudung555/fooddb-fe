import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type { UpdateProfilePayload, User } from "../types/user.types";

export const userApi = {
  async getAccount() {
    const response = await axiosClient.get<ApiResponse<User>>("/users/account");
    return response.data;
  },

  async updateProfile(payload: UpdateProfilePayload) {
    const formData = new FormData();

    if (payload.name !== undefined && payload.name.trim().length > 0) {
      formData.append("name", payload.name.trim());
    }
    if (payload.email !== undefined && payload.email.trim().length > 0) {
      formData.append("email", payload.email.trim());
    }
    if (
      payload.phoneNumber !== undefined &&
      payload.phoneNumber.trim().length > 0
    ) {
      formData.append("phoneNumber", payload.phoneNumber.trim());
    }
    if (payload.address !== undefined && payload.address.trim().length > 0) {
      formData.append("address", payload.address.trim());
    }
    if (payload.password !== undefined && payload.password.length > 0) {
      formData.append("password", payload.password);
    }
    if (
      payload.currentPassword !== undefined &&
      payload.currentPassword.length > 0
    ) {
      formData.append("currentPassword", payload.currentPassword);
    }
    if (payload.imageFile) {
      formData.append("imageFile", payload.imageFile);
    }

    const response = await axiosClient.put<ApiResponse<User>>(
      "/users/update",
      formData,
    );
    return response.data;
  },

  async deactivateAccount() {
    const response = await axiosClient.delete<ApiResponse<void>>(
      "/users/deactivate",
    );
    return response.data;
  },

  async getAllUsers() {
    const response = await axiosClient.get<ApiResponse<User[]>>("/users/all");
    return response.data;
  },
};
