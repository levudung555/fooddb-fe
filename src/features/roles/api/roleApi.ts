import axiosClient from "@/services/axiosClient";
import type { ApiResponse } from "@/types/api.types";
import type {
  CreateRolePayload,
  Role,
  UpdateRolePayload,
} from "../types/role.types";

export const roleApi = {
  async getAllRoles() {
    const response = await axiosClient.get<ApiResponse<Role[]>>("/roles");
    return response.data;
  },

  async createRole(payload: CreateRolePayload) {
    const response = await axiosClient.post<ApiResponse<Role>>(
      "/roles",
      payload,
    );
    return response.data;
  },

  async updateRole(payload: UpdateRolePayload) {
    const response = await axiosClient.put<ApiResponse<Role>>(
      "/roles",
      payload,
    );
    return response.data;
  },

  async deleteRole(id: number) {
    const response = await axiosClient.delete<ApiResponse<void>>(
      `/roles/${id}`,
    );
    return response.data;
  },
};
