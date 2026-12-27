import type { User } from "@/features/auth/types/auth.types";

export type { User };

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  password?: string;
  currentPassword?: string;
  imageFile?: File | null;
}
