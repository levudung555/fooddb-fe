export interface Role {
  id: number;
  role: string;
}

export interface CreateRolePayload {
  role: string;
}

export interface UpdateRolePayload {
  id: number;
  role: string;
}
